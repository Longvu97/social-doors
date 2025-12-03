import { SUPPORT_CONNECTOR } from "@/const/settings";
import { FacebookFilled } from "@ant-design/icons";

type ConnectorsType = Record<
  SUPPORT_CONNECTOR,
  {
    name: string,
    icon?: React.ReactNode | string,
    iconImage: string,
    key: SUPPORT_CONNECTOR
  }
>;

export const CONNECTORS: ConnectorsType = {
  facebook: {
    name: 'Facebook',
    icon: <FacebookFilled />,
    iconImage: '/logos/facebook.png',
    key: 'facebook',
  },
  // tiktok: {
  //   name: 'TikTok',
  //   icon: '/logos/tiktok.png',
  //   key: 'tiktok',
  // },
  threads: {
    name: 'Threads',
    icon: '',
    iconImage: '/logos/threads.png',
    key: 'threads',
  }
}
