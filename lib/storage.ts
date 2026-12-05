import "server-only";
import {
  HeadObjectCommand,
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

type StorageConfig = {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
};

let client: S3Client | undefined;

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

function getStorageConfig(): StorageConfig {
  return {
    endpoint: requiredEnv("B2_ENDPOINT"),
    region: requiredEnv("B2_REGION"),
    bucket: requiredEnv("B2_BUCKET"),
    accessKeyId: requiredEnv("B2_KEY_ID"),
    secretAccessKey: requiredEnv("B2_APP_KEY"),
  };
}

function getClient(config: StorageConfig) {
  if (!client) {
    client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }
  return client;
}

export async function signUpload(key: string, contentType: string) {
  const config = getStorageConfig();
  return getSignedUrl(
    getClient(config),
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: 300 },
  );
}

export async function headObject(key: string) {
  const config = getStorageConfig();
  const result = await getClient(config).send(
    new HeadObjectCommand({ Bucket: config.bucket, Key: key }),
  );
  return {
    size: result.ContentLength,
    contentType: result.ContentType?.split(";")[0].trim().toLowerCase(),
  };
}

export function isObjectNotFound(error: unknown) {
  if (typeof error !== "object" || error === null) return false;

  if ("$metadata" in error) {
    const metadata = error.$metadata;
    if (
      typeof metadata === "object" &&
      metadata !== null &&
      "httpStatusCode" in metadata &&
      metadata.httpStatusCode === 404
    ) {
      return true;
    }
  }
  return "name" in error && error.name === "NotFound";
}
