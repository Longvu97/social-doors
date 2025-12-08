import { ConnectorCredentials } from "@/actions/connectors";

export type UploadParamsType = {
  credentials: ConnectorCredentials;
  description: string;
  files: string[];
  scheduleTime?: string | undefined;
  isSchedule: boolean;
  base64Files: string[];
};

export async function upload({ credentials, description, files, scheduleTime  }: UploadParamsType) {
  return {};
}
