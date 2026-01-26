#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/index.ts
var import_node_fs2 = __toESM(require("fs"), 1);
var import_secret_manager = require("@google-cloud/secret-manager");
var import_inquirer = __toESM(require("inquirer"), 1);

// src/lib/checkGcloud.ts
var import_node_child_process = require("child_process");
var import_node_fs = require("fs");
var import_node_os = require("os");
var import_node_path = require("path");
var credentialsPath = (0, import_node_path.join)(
  (0, import_node_os.homedir)(),
  ".config",
  "gcloud",
  "application_default_credentials.json"
);
function checkGcloud(options) {
  const { gcpProjectName: gcpProjectName2 } = options;
  try {
    (0, import_node_child_process.execSync)("which gcloud", { stdio: "ignore" });
  } catch {
    return { error: "NotInstalled" /* NotInstalled */ };
  }
  const project = (0, import_node_child_process.execSync)("gcloud config get project").toString().trim();
  if (project !== gcpProjectName2) {
    return { error: "ProjectNotSet" /* ProjectNotSet */ };
  }
  if (!(0, import_node_fs.existsSync)(credentialsPath)) {
    return { error: "NotLoggedIn" /* NotLoggedIn */ };
  }
  return {};
}

// src/lib/retrieveSecret.ts
var retrieveSecret = async (options) => {
  const { client, gcpProjectName: gcpProjectName2, secretName, version = "latest" } = options;
  try {
    const [accessResponse] = await client.accessSecretVersion({
      name: `projects/${gcpProjectName2}/secrets/${secretName}/versions/${version}`
    });
    const payload = accessResponse.payload?.data?.toString("utf8");
    if (!payload) {
      return { result: null, error: "SecretNotFound" /* SecretNotFound */ };
    }
    return { result: payload, error: null };
  } catch (error) {
    if (error instanceof Error && error.message.includes("NOT_FOUND")) {
      return { result: null, error: "SecretNotFound" /* SecretNotFound */ };
    }
    return { result: null, error: "Unknown" /* Unknown */ };
  }
};

// src/lib/showInstructions.ts
var import_boxen = __toESM(require("boxen"), 1);
var import_chalk = __toESM(require("chalk"), 1);
var showInstructions = (options) => {
  const { gcpProjectName: gcpProjectName2, region = "europe-west1-b" } = options;
  console.log("");
  console.log(
    (0, import_boxen.default)(import_chalk.default.bold.white("gcloud Setup Instructions"), {
      borderColor: "cyan",
      borderStyle: "double",
      padding: { left: 1, right: 1 },
      margin: { top: 0, bottom: 1 }
    })
  );
  const section0Content = [
    `First, make sure you have gcloud installed.`,
    "",
    "If you don't have it installed, follow the official installation guide:",
    import_chalk.default.blue("https://cloud.google.com/sdk/docs/install"),
    "",
    "Or use a package manager:",
    ` \u2022 ${import_chalk.default.bold("macOS (Homebrew):")} ${import_chalk.default.blue("brew install --cask google-cloud-sdk")}`,
    ` \u2022 ${import_chalk.default.bold("Linux:")} Follow the official guide`,
    ` \u2022 ${import_chalk.default.bold("Windows:")} Download the installer from the official guide`,
    "",
    "After installation, verify it works:",
    import_chalk.default.blue("$ which gcloud")
  ].join("\n");
  console.log(
    (0, import_boxen.default)(section0Content, {
      title: import_chalk.default.bold("0. Install gcloud"),
      titleAlignment: "left",
      borderColor: "cyan",
      borderStyle: "round",
      padding: { top: 1, bottom: 1, left: 1, right: 1 },
      margin: { bottom: 1 }
    })
  );
  const section1Content = [
    `First, init gcloud if you haven't already:`,
    "",
    import_chalk.default.blue("$ gcloud init"),
    "",
    "When prompted, use these settings:",
    ` \u2022 ${import_chalk.default.bold("Project:")} ${import_chalk.default.blue(gcpProjectName2)}`,
    ` \u2022 ${import_chalk.default.bold("Default Compute Region and Zone:")} ${import_chalk.default.blue(region)}`
  ].join("\n");
  console.log(
    (0, import_boxen.default)(section1Content, {
      title: import_chalk.default.bold("1. Create gcloud settings"),
      titleAlignment: "left",
      borderColor: "cyan",
      borderStyle: "round",
      padding: { top: 1, bottom: 1, left: 1, right: 1 },
      margin: { bottom: 1 }
    })
  );
  const section2Content = [
    `Run the following command:`,
    "",
    import_chalk.default.blue("$ gcloud auth application-default login"),
    "",
    "You will be redirected to login with the browser and asked about some settings after that.",
    "",
    import_chalk.default.bold.red("IMPORTANT:") + ' Mark all checkboxes or click on "Select all"'
  ].join("\n");
  console.log(
    (0, import_boxen.default)(section2Content, {
      title: import_chalk.default.bold("2. Auth application in gcloud"),
      titleAlignment: "left",
      borderColor: "cyan",
      borderStyle: "round",
      padding: { top: 1, bottom: 1, left: 1, right: 1 },
      margin: { bottom: 0 }
    })
  );
  console.log("");
};

// src/index.ts
var gcpProjectName = process.argv[2];
var envFileTemplatePath = process.argv[3];
var envFileOutputPath = process.argv[4];
if (!gcpProjectName || !envFileTemplatePath || !envFileOutputPath) {
  console.error(
    "Error: gcpProjectName, envFileTemplatePath and envFileOutputPath are required"
  );
  console.error(
    "Usage: yarn start <gcpProjectName> <envFileTemplatePath> <envFileOutputPath>"
  );
  process.exit(1);
}
if (!import_node_fs2.default.existsSync(envFileTemplatePath)) {
  console.error(
    `Error: envFileTemplatePath does not exist: ${envFileTemplatePath}`
  );
  process.exit(1);
}
var outputExists = import_node_fs2.default.existsSync(envFileOutputPath);
async function main() {
  const gcloudCheck = checkGcloud({ gcpProjectName });
  if (gcloudCheck.error) {
    showInstructions({ gcpProjectName });
    process.exit(1);
  }
  console.log(`Starting to generate env file ${envFileOutputPath}...`);
  if (outputExists) {
    console.log(`Output file ${envFileOutputPath} already exists`);
    const confirm = await import_inquirer.default.prompt([
      {
        type: "confirm",
        name: "overwrite",
        message: "Do you want to overwrite the file?"
      }
    ]);
    if (!confirm.overwrite) {
      console.log("Exiting...");
      process.exit(0);
    }
  }
  const client = new import_secret_manager.SecretManagerServiceClient();
  let envFileTemplateContent = import_node_fs2.default.readFileSync(envFileTemplatePath, "utf8");
  const secretMatches = envFileTemplateContent.match(/\$\$SECRET\{([^}]+)\}/g);
  if (!secretMatches) {
    console.error("Error: no secrets found in the env file template");
    process.exit(1);
  }
  const secretNames = secretMatches.map(
    (match) => match.replace("$$SECRET{", "").replace("}", "")
  );
  for (const secretName of secretNames) {
    console.log(`Retrieving secret ${secretName}...`);
    const secretResult = await retrieveSecret({
      client,
      gcpProjectName,
      secretName
    });
    if (secretResult.error) {
      if (secretResult.error === "SecretNotFound" /* SecretNotFound */) {
        console.error(`Error: Secret ${secretName} not found`);
      } else {
        console.error(
          `Error retrieving secret ${secretName}: ${secretResult.error}`
        );
      }
      process.exit(1);
    }
    envFileTemplateContent = envFileTemplateContent.replace(
      `$$SECRET{${secretName}}`,
      secretResult.result
    );
  }
  console.log(`Secrets retrieved successfully`);
  console.log(`Writing to file ${envFileOutputPath}...`);
  import_node_fs2.default.writeFileSync(envFileOutputPath, envFileTemplateContent, "utf8");
  console.log(`File written successfully`);
}
main();
