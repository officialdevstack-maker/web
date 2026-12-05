import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const MB = 1024 * 1024;
export type UploadKind = "audio" | "cover";

export const UPLOAD_RULES = {
  audio: {
    prefix: "audio",
    max: 20 * MB,
    exts: ["mp3", "aac", "m4a"],
    tooBig: "That file is over 20 MB. Choose a smaller audio file.",
    badType: "Choose an MP3 or AAC file.",
    missing: "Upload the audio file again.",
  },
  cover: {
    prefix: "covers",
    max: 2 * MB,
    exts: ["jpg", "png"],
    tooBig: "That image is over 2 MB. Choose a smaller image.",
    badType: "Choose a JPG or PNG image.",
    missing: "Upload the cover again.",
  },
} as const;

export const CONTENT_TYPES: Record<string, string> = {
  mp3: "audio/mpeg",
  aac: "audio/aac",
  m4a: "audio/mp4",
  jpg: "image/jpeg",
  png: "image/png",
};

const KEY_PATTERN = /^(audio|covers)\/[\w.-]+\.(mp3|aac|m4a|jpg|png)$/;

/** Accepts a public URL or a bare key; returns a valid key or null. */
export function keyFromValue(value: string): string | null {
  const base = process.env.B2_PUBLIC_BASE_URL?.replace(/\/+$/, "") ?? "";
  const v = base && value.startsWith(`${base}/`) ? value.slice(base.length + 1) : value.replace(/^\//, "");
  return KEY_PATTERN.test(v) ? v : null;
}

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

function looksLike(ext: string, b: Uint8Array) {
  switch (ext) {
    case "png": return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    case "jpg": return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "mp3": return (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
    case "aac": return b[0] === 0xff && (b[1] & 0xf0) === 0xf0;
    case "m4a": return b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70;
    default: return false;
  }
}

/** Returns an error message, or null if the object exists, fits the limit and has the right file signature. */
export async function checkUploadedObject(key: string, kind: UploadKind): Promise<string | null> {
  const rules = UPLOAD_RULES[kind];
  const ext = key.split(".").pop() ?? "";
  const discard = () => {
    const config = getStorageConfig();
    return getClient(config).send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key })).catch(() => {});
  };
  try {
    const config = getStorageConfig();
    const head = await getClient(config).send(new HeadObjectCommand({ Bucket: config.bucket, Key: key }));
    if ((head.ContentLength ?? 0) > rules.max) {
      await discard();
      return rules.tooBig;
    }
    const obj = await getClient(config).send(new GetObjectCommand({ Bucket: config.bucket, Key: key, Range: "bytes=0-11" }));
    const bytes = (await obj.Body?.transformToByteArray()) ?? new Uint8Array();
    if (!looksLike(ext, bytes)) {
      await discard();
      return rules.badType;
    }
    return null;
  } catch (error) {
    console.error("Upload check failed.", error instanceof Error ? error.name : "Unknown error");
    return rules.missing;
  }
}
