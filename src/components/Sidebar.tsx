'use client'

import { ReactNode, useState } from 'react';
import { Button, ConfigProvider, Layout, Menu } from 'antd';
import { usePathname } from 'next/navigation';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';

import { SIDEBAR } from '@/const/settings';
import Image from 'next/image';
import { Header } from 'antd/es/layout/layout';
import { SessionProvider, useSession } from 'next-auth/react';
import { useRequireAuth } from '@/app/hooks/useRequireAuth';
import ProfileItem from './ProfileItem';

const { Sider, Content } = Layout;

type SideBarProps = {
  children: ReactNode;
};

function SiderBar({ children }: SideBarProps) {
  useRequireAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { data: session } = useSession();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {session
        ?
          <Sider
            collapsed={collapsed}
            width={220} 
            style={{ minHeight: '100vh', background: '#fff' }}
          >
            <div
              className="logo-container"
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 24,
              }}
            >
              <Image src='/logos/logo.png' alt='social-doors-logo' width={150} height={150}/>
            </div>
            <Menu
              mode="inline"
              items={SIDEBAR}
              style={{ borderRight: 0, background: '#fff' }}
              selectedKeys={[pathname]}
              defaultOpenKeys={['/posts/create']}
            />
          </Sider>
        : ''
      }
      <Layout>
      {session && (
        <Header style={{ padding: 0, background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
              }}
            />
          </div>
          <div style={{ marginRight: 30 }}>
            <ProfileItem />
          </div>
        </Header>
      )}
        <Content>{children}</Content>
      </Layout>
    </Layout>
  )
}

export default function MainLayout({ children }: SideBarProps) {
  return (
    <SessionProvider>
      <ConfigProvider
        theme={{
          components: {
            Button: {
              defaultHoverColor: '#ffff',
              defaultHoverBorderColor: '#ffff'
            },
            Menu: {
              itemSelectedBg: '#fb8159',
              itemSelectedColor: '#f2e8df'
            }
          }
        }}
      >
        <SiderBar>
          {children}
        </SiderBar>
      </ConfigProvider>
    </SessionProvider>
  );
}