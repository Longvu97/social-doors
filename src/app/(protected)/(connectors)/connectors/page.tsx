import ConnectorView from './views/view';

export default async function Connector() {
  const facebookAppId = process.env.FACEBOOK_CLIENT_ID || '';
  const facebookAppSecret = process.env.FACEBOOK_CLIENT_SECRET || '';
  const settings = {
    facebookAppId,
    facebookAppSecret
  };

  return (
    <>
      <h1>Connectors</h1>
      <br />
      <ConnectorView settings={settings} />
    </>
  );
}