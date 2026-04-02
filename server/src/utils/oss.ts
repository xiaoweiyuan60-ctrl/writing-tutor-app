type OssClient = {
  put: (
    objectKey: string,
    buffer: Buffer,
    options: { headers: { 'Content-Type': string } }
  ) => Promise<{ url: string }>;
};

let cachedClient: OssClient | null = null;

const buildClient = (): OssClient | null => {
  const region = process.env.ALIYUN_OSS_REGION;
  const bucket = process.env.ALIYUN_OSS_BUCKET;
  const accessKeyId = process.env.ALIYUN_OSS_ACCESS_KEY_ID;
  const accessKeySecret = process.env.ALIYUN_OSS_ACCESS_KEY_SECRET;

  if (!region || !bucket || !accessKeyId || !accessKeySecret) {
    return null;
  }

  try {
    // Lazy load to avoid runtime crash in restricted environments.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const OSS = require('ali-oss');
    return new OSS({
      region,
      bucket,
      accessKeyId,
      accessKeySecret,
    });
  } catch {
    return null;
  }
};

export const getOssClient = (): OssClient | null => {
  if (!cachedClient) {
    cachedClient = buildClient();
  }
  return cachedClient;
};

export const uploadToOss = async (
  objectKey: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> => {
  const client = getOssClient();
  if (!client) {
    throw new Error('OSS配置缺失');
  }

  const result = await client.put(objectKey, buffer, {
    headers: {
      'Content-Type': mimeType,
    },
  });

  return result.url;
};
