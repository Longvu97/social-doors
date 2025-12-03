import { ConnectorCredentials } from "@/actions/connectors";
import { FACEBOOK_API_VERSION, FACEBOOK_URL, SUPPORT_CONNECTOR } from "@/const/settings";


async function getFbAvatar(credentials: ConnectorCredentials[]) {
  for (const credential of credentials) {
    const { id, access_token } = credential;
    const response = await fetch(
      `${FACEBOOK_URL}/${FACEBOOK_API_VERSION}/${id}/picture?access_token=${access_token}&redirect=0`
    );

    const { data } = await response.json();

    credential.avatar = data.url;
  }

  return credentials;
}

const getAvatarBySubtype: Record<SUPPORT_CONNECTOR, (credentials: ConnectorCredentials[]) => Promise<ConnectorCredentials[] | ConnectorCredentials>> = {
  facebook: getFbAvatar,
  threads: async (credentials) => credentials,
};

export async function getAvatar(
  subtype: SUPPORT_CONNECTOR,
  credentials: ConnectorCredentials[] | ConnectorCredentials,
): Promise<ConnectorCredentials[] | ConnectorCredentials> {
  const avatarFn = getAvatarBySubtype[subtype];
  if (!avatarFn) {
    throw new Error(`Unsupported subtype: ${subtype}`);
  }

  const credentialsArray = Array.isArray(credentials) ? credentials : [credentials];
  const result = await avatarFn(credentialsArray);
  
  return Array.isArray(credentials) ? result : (Array.isArray(result) ? result[0] : result);
}
