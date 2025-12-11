import { API_URL } from '@/const/settings';
import ConnectorView from './views/view';

export default async function Connector() {
  const response = await fetch(`${API_URL}/api/settings`);
  const settings = await response.json();
  
  return (
    <>
      <h1>Connectors</h1>
      <br />
      <ConnectorView settings={settings} />
    </>
  );
}