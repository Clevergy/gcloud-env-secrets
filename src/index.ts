#!/usr/bin/env node

import fs from 'node:fs';
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import inquirer from 'inquirer';
import { checkGcloud } from './lib/checkGcloud';
import { RetrieveSecretError, retrieveSecret } from './lib/retrieveSecret';
import { showInstructions } from './lib/showInstructions';

// Get the arguments from the command line arguments
const gcpProjectName = process.argv[2];
const envFileTemplatePath = process.argv[3];
const envFileOutputPath = process.argv[4];

// check if the arguments are provided
if (!gcpProjectName || !envFileTemplatePath || !envFileOutputPath) {
  console.error(
    'Error: gcpProjectName, envFileTemplatePath and envFileOutputPath are required',
  );
  console.error(
    'Usage: gcloud-env-secrets <gcpProjectName> <envFileTemplatePath> <envFileOutputPath>',
  );
  process.exit(1);
}

// check if the env file template path exists
if (!fs.existsSync(envFileTemplatePath)) {
  console.error(
    `Error: envFileTemplatePath does not exist: ${envFileTemplatePath}`,
  );
  process.exit(1);
}

// Check if the output file exists for overwriting advice
const outputExists = fs.existsSync(envFileOutputPath);

async function main() {
  // check if the project is set to the correct project
  const gcloudCheck = checkGcloud({ gcpProjectName });
  if (gcloudCheck.error) {
    showInstructions({ gcpProjectName });
    process.exit(1);
  }

  console.log(`Starting to generate env file ${envFileOutputPath}...`);

  // If the output file exists, ask for confirmation to overwrite
  if (outputExists) {
    console.log(`Output file ${envFileOutputPath} already exists`);
    const confirm = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: 'Do you want to overwrite the file?',
      },
    ]);
    if (!confirm.overwrite) {
      console.log('Exiting...');
      process.exit(0);
    }
  }

  // Initialize the Secret Manager client
  const client = new SecretManagerServiceClient();

  // open the env file template and search for all concurrencies of the string $$SECRET(SECRET_ID) and retrieve the secret from the secret manager
  let envFileTemplateContent = fs.readFileSync(envFileTemplatePath, 'utf8');
  const secretMatches = envFileTemplateContent.match(/\$\$SECRET\{([^}]+)\}/g);
  if (!secretMatches) {
    console.error('Error: no secrets found in the env file template');
    process.exit(1);
  }
  const secretNames = secretMatches.map((match) =>
    match.replace('$$SECRET{', '').replace('}', ''),
  );

  for (const secretName of secretNames) {
    console.log(`Retrieving secret ${secretName}...`);
    const secretResult = await retrieveSecret({
      client,
      gcpProjectName,
      secretName,
    });

    if (secretResult.error) {
      if (secretResult.error === RetrieveSecretError.SecretNotFound) {
        console.error(`Error: Secret ${secretName} not found`);
      } else {
        console.error(
          `Error retrieving secret ${secretName}: ${secretResult.error}`,
        );
      }
      process.exit(1);
    }

    envFileTemplateContent = envFileTemplateContent.replace(
      `$$SECRET{${secretName}}`,
      secretResult.result,
    );
  }

  console.log(`Secrets retrieved successfully`);
  console.log(`Writing to file ${envFileOutputPath}...`);
  fs.writeFileSync(envFileOutputPath, envFileTemplateContent, 'utf8');
  console.log(`File written successfully`);
}

main();
