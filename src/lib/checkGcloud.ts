import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export enum GcloudError {
  NotInstalled = 'NotInstalled',
  NotLoggedIn = 'NotLoggedIn',
  ProjectNotSet = 'ProjectNotSet',
}

export type CheckGcloudResult = { error?: GcloudError };

const credentialsPath = join(
  homedir(),
  '.config',
  'gcloud',
  'application_default_credentials.json',
);

export function checkGcloud(options: {
  gcpProjectName: string;
}): CheckGcloudResult {
  const { gcpProjectName } = options;

  // Check if gcloud is installed
  try {
    execSync('which gcloud', { stdio: 'ignore' });
  } catch {
    return { error: GcloudError.NotInstalled };
  }

  // check with if the project is set to the correct project
  const project = execSync('gcloud config get project').toString().trim();
  if (project !== gcpProjectName) {
    return { error: GcloudError.ProjectNotSet };
  }

  // Check if application default credentials file exists
  if (!existsSync(credentialsPath)) {
    return { error: GcloudError.NotLoggedIn };
  }

  return {};
}
