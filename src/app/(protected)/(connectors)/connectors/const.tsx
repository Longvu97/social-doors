import { FacebookFilled } from "@ant-design/icons";

import { SubtypeType } from "@/const/types/connector.type";

type ConnectorsType = Record<
  SubtypeType,
  {
    name: string,
    icon?: React.ReactNode | string,
    iconImage: string,
    key: SubtypeType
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
