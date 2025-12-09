import axiosClient from "../axiosClient";
import FormData from 'form-data';
import { FACEBOOK_API_VERSION, FACEBOOK_URL, SUPPORT_IMAGES, SUPPORT_VIDEOS } from "@/const/settings";

type CredentialsType = {
  accessToken: string;
  userId: string;
};

export type UploadParamsType = {
  credentials: CredentialsType;
  description: string;
  files: [];
  isSchedule: boolean,
  scheduleTime?: string | undefined;
};

type FileType = { base64: string; type: string };

function decodeBase64File(base64: string) {
  const [, dataPart] = base64.split(',');
  return Buffer.from(dataPart ?? base64, 'base64');
}

function resolveContentType(base64: string, providedType: string) {
  const match = base64.match(/^data:(.+);base64,/);
  return providedType || match?.[1] || 'application/octet-stream';
}

function resolveEndpoint(type: string) {
  if (SUPPORT_IMAGES.includes(type)) return 'photos';
  if (SUPPORT_VIDEOS.includes(type)) return 'videos';
  throw new Error(`Unsupported media type: ${type}`);
}

function extractErrorPayload(error: unknown) {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: unknown } }).response;
    if (response?.data) return response.data;
  }
  return error;
}

async function uploadAssest(credentials: CredentialsType, file: FileType) {
  const { userId, accessToken } = credentials;
  const { base64, type } = file;
  const endpoint = resolveEndpoint(type);

  const bodyFormData = new FormData();
  const contentType = resolveContentType(base64, type);
  const buffer = decodeBase64File(base64);
  const extension = contentType.split('/')[1] || 'bin';

  bodyFormData.append('source', buffer, {
    filename: `upload.${extension}`,
    contentType,
  });
  bodyFormData.append('access_token', accessToken);
  bodyFormData.append('published', 'false');

  try {
    const response = await axiosClient({
      method: 'post',
      url: `${FACEBOOK_URL}/${FACEBOOK_API_VERSION}/${userId}/${endpoint}`,
      data: bodyFormData,
      headers: bodyFormData.getHeaders ? bodyFormData.getHeaders() : {},
      maxBodyLength: Infinity,
    });

    return response.data.id;
  } catch (error: unknown) {
    console.error('Facebook asset upload failed', extractErrorPayload(error));
    throw error;
  }
}

export async function upload({ credentials, description, files, isSchedule, scheduleTime }: UploadParamsType) {
  console.log('hello');
  
  const { accessToken, userId: pageId } = credentials;
  const assetIds = await Promise.all(files.map((file) => uploadAssest(credentials, file)));
  const attached_media = assetIds.filter(Boolean).map((id) => ({ media_fbid: id }));
  console.log({ assetIds });
  
  const params = {
    message: description,
    published: !isSchedule,
    scheduled_publish_time: scheduleTime,
    access_token: accessToken,
    attached_media,
  };

  console.log(JSON.stringify(params));
  
  const response = await axiosClient({
    method: 'post',
    url: `${FACEBOOK_URL}/${FACEBOOK_API_VERSION}/${pageId}/feed`,
    params,
  });

  console.log({ response });
  
  return {}
}
