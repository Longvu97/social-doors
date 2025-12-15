'use client'

import { LogoutOutlined } from "@ant-design/icons";
import { Dropdown, Typography } from "antd"
import { useSession, signOut } from "next-auth/react";

const { Text } = Typography;

export default function ProfileItem() {
  const { data: session } = useSession();
  return (
    <Dropdown
      placement="bottom"
      menu={{
        items: [{
          danger: true,
          key: 'logout',
          label: 'Logout',
          icon: <LogoutOutlined />,
          onClick: (() => {
            signOut({ callbackUrl: '/sign-in' })
          }),
        }]
      }}
    >
      <Text
        className="name"
        ellipsis
        data-test-name="user-name"
        style={{ verticalAlign: 'middle' }}
      >
        {session && session.user && `${session.user.name}`}
      </Text>
    </Dropdown>
  )
}
