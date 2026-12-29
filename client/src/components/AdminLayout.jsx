import { Layout, Menu, Button, Tag, Space, Typography } from 'antd';
import {
  DashboardOutlined,
  PlaySquareOutlined,
  GiftOutlined,
  FileTextOutlined,
  TeamOutlined,
  HomeOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

const { Sider, Header, Content } = Layout;

const menuItems = [
  { key: '/admin', icon: <DashboardOutlined />, label: '数据概览' },
  { key: '/admin/discs', icon: <PlaySquareOutlined />, label: '光盘维护' },
  { key: '/admin/pointcards', icon: <GiftOutlined />, label: '点卡管理' },
  { key: '/admin/orders', icon: <FileTextOutlined />, label: '订单管理' },
  { key: '/admin/users', icon: <TeamOutlined />, label: '用户管理' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const selectedKey =
    menuItems
      .map((m) => m.key)
      .filter((k) => location.pathname === k || location.pathname.startsWith(k + '/'))
      .sort((a, b) => b.length - a.length)[0] || '/admin';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={210} breakpoint="lg" collapsedWidth={64}>
        <div className="sider-title">PS 光盘管理后台</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header
          className="admin-header"
          style={{
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}
        >
          <Typography.Text strong className="admin-header-title">
            PlayStation 光盘交易 · 管理端
          </Typography.Text>
          <Space>
            <Tag color="gold">点卡余额 {user?.points ?? 0}</Tag>
            <Button icon={<HomeOutlined />} onClick={() => navigate('/')}>
              <span className="nav-label">返回商城</span>
            </Button>
            <Button
              danger
              icon={<LogoutOutlined />}
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <span className="nav-label">退出登录</span>
            </Button>
          </Space>
        </Header>
        <Content className="admin-content" style={{ margin: 16 }}>
          <div
            className="admin-content-card"
            style={{ background: '#fff', borderRadius: 12, padding: 20, minHeight: '80vh' }}
          >
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
