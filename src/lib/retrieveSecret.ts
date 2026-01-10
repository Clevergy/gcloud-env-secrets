import type { SecretManagerServiceClient } from '@google-cloud/secret-manager';

export enum RetrieveSecretError {
  SecretNotFound = 'SecretNotFound',
  Unknown = 'Unknown',
}

export type RetrieveSecretResult =
  | {
      result: string;
      error: null;
    }
  | {
      result: null;
      error: RetrieveSecretError;
    };

/**
 * Retrieve a secret from the Secret Manager.
 *
 * @param options - The options for the retrieveSecret function.
 * @param options.client - The Secret Manager client.
 * @param options.gcpProjectName - The GCP project name.
 * @param options.secretName - The secret name.
 * @param options.version - The version of the secret.
 * @returns The result with the payload of the secret or an error.
 *
 */
export const retrieveSecret = async (options: {
  client: SecretManagerServiceClient;
  gcpProjectName: string;
  secretName: string;
  version?: string;
}): Promise<RetrieveSecretResult> => {
  const { client, gcpProjectName, secretName, version = 'latest' } = options;

  // retrieve the secret
  try {
    const [accessResponse] = await client.accessSecretVersion({
      name: `projects/${gcpProjectName}/secrets/${secretName}/versions/${version}`,
    });
    const payload = accessResponse.payload?.data?.toString('utf8');
    if (!payload) {
      return { result: null, error: RetrieveSecretError.SecretNotFound };
    }
    return { result: payload, error: null };
  } catch (error) {
    // check if the error contains NOT_FOUND
    if (error instanceof Error && error.message.includes('NOT_FOUND')) {
      return { result: null, error: RetrieveSecretError.SecretNotFound };
    }
    return { result: null, error: RetrieveSecretError.Unknown };
  }
};
