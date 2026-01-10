import boxen from 'boxen';
import chalk from 'chalk';

export const showInstructions = (options: {
  gcpProjectName: string;
  region?: string;
}) => {
  const { gcpProjectName, region = 'europe-west1-b' } = options;

  // Header box
  console.log('');
  console.log(
    boxen(chalk.bold.white('gcloud Setup Instructions'), {
      borderColor: 'cyan',
      borderStyle: 'double',
      padding: { left: 1, right: 1 },
      margin: { top: 0, bottom: 1 },
    }),
  );

  // Section 0: Install gcloud
  const section0Content = [
    `First, make sure you have gcloud installed.`,
    '',
    "If you don't have it installed, follow the official installation guide:",
    chalk.blue('https://cloud.google.com/sdk/docs/install'),
    '',
    'Or use a package manager:',
    ` • ${chalk.bold('macOS (Homebrew):')} ${chalk.blue('brew install --cask google-cloud-sdk')}`,
    ` • ${chalk.bold('Linux:')} Follow the official guide`,
    ` • ${chalk.bold('Windows:')} Download the installer from the official guide`,
    '',
    'After installation, verify it works:',
    chalk.blue('$ which gcloud'),
  ].join('\n');

  console.log(
    boxen(section0Content, {
      title: chalk.bold('0. Install gcloud'),
      titleAlignment: 'left',
      borderColor: 'cyan',
      borderStyle: 'round',
      padding: { top: 1, bottom: 1, left: 1, right: 1 },
      margin: { bottom: 1 },
    }),
  );

  // Section 1: Create gcloud settings
  const section1Content = [
    `First, init gcloud if you haven't already:`,
    '',
    chalk.blue('$ gcloud init'),
    '',
    'When prompted, use these settings:',
    ` • ${chalk.bold('Project:')} ${chalk.blue(gcpProjectName)}`,
    ` • ${chalk.bold('Default Compute Region and Zone:')} ${chalk.blue(region)}`,
  ].join('\n');

  console.log(
    boxen(section1Content, {
      title: chalk.bold('1. Create gcloud settings'),
      titleAlignment: 'left',
      borderColor: 'cyan',
      borderStyle: 'round',
      padding: { top: 1, bottom: 1, left: 1, right: 1 },
      margin: { bottom: 1 },
    }),
  );

  // Section 2: Auth application in gcloud
  const section2Content = [
    `Run the following command:`,
    '',
    chalk.blue('$ gcloud auth application-default login'),
    '',
    'You will be redirected to login with the browser and asked about some settings after that.',
    '',
    chalk.bold.red('IMPORTANT:') +
      ' Mark all checkboxes or click on "Select all"',
  ].join('\n');

  console.log(
    boxen(section2Content, {
      title: chalk.bold('2. Auth application in gcloud'),
      titleAlignment: 'left',
      borderColor: 'cyan',
      borderStyle: 'round',
      padding: { top: 1, bottom: 1, left: 1, right: 1 },
      margin: { bottom: 0 },
    }),
  );
  console.log('');
};
