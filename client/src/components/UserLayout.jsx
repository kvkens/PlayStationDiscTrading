import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { Badge, Button, Dropdown, Space, Tag, Divider } from 'antd';
import {
  ShoppingCartOutlined,
  UserOutlined,
  HomeOutlined,
  ProfileOutlined,
  GiftOutlined,
  FireOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import api from '../api';

function Header() {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;
    if (token) {
      api
        .getCart()
        .then((data) => {
          if (active) setCartCount(data?.totalQuantity || 0);
        })
        .catch(() => {});
    } else {
      setCartCount(0);
    }
    return () => {
      active = false;
    };
  }, [token, location.pathname]);

  const navItems = [
    { key: '/', label: '光盘商城', icon: <HomeOutlined /> },
    { key: '/psstore/deals', label: '最新打折', icon: <FireOutlined /> },
    { key: '/psstore/new', label: '最新游戏', icon: <ThunderboltOutlined /> },
    { key: '/psstore/preorder', label: '预购', icon: <ClockCircleOutlined /> },
    { key: '/psstore/all', label: '全部游戏', icon: <AppstoreOutlined /> },
    { key: '/orders', label: '我的订单', icon: <ProfileOutlined /> },
    { key: '/recharge', label: '点卡充值', icon: <GiftOutlined /> },
  ];

  const menuItems = [
    ...(user?.role === 'admin'
      ? [{ key: 'admin', label: '进入管理后台' }]
      : []),
    { key: 'logout', label: '退出登录', danger: true },
  ];

  const onMenuClick = ({ key }) => {
    if (key === 'logout') {
      logout();
      navigate('/');
    } else if (key === 'admin') {
      navigate('/admin');
    }
  };

  return (
    <div className="app-header">
      <div className="app-header-inner">
        <Link to="/" className="brand-logo">
          PS 光盘
        </Link>

        <nav className="app-nav">
          {navItems.map((item) => {
            const active = location.pathname === item.key;
            return (
              <Link key={item.key} to={item.key}>
                <Button
                  type="text"
                  icon={item.icon}
                  style={{
                    color: active ? '#fff' : 'rgba(255,255,255,0.75)',
                    fontWeight: active ? 700 : 400,
                  }}
                >
                  <span className="nav-label">{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>

        <Link to="/cart">
          <Badge count={cartCount} size="small">
            <Button type="text" icon={<ShoppingCartOutlined />} style={{ color: '#fff' }}>
              <span className="nav-label">购物车</span>
            </Button>
          </Badge>
        </Link>

        {user ? (
          <Dropdown menu={{ items: menuItems, onClick: onMenuClick }}>
            <Space className="header-user" size={6}>
              <Tag color="gold" style={{ marginInlineEnd: 0 }}>
                {user.points ?? 0} 点
              </Tag>
              <UserOutlined />
              <span className="nav-label">{user.nickname || user.username}</span>
            </Space>
          </Dropdown>
        ) : (
          <Space size={6}>
            <Button type="primary" ghost onClick={() => navigate('/login')}>
              登录
            </Button>
            <Button onClick={() => navigate('/register')}>注册</Button>
          </Space>
        )}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <div style={{ textAlign: 'center', color: '#999', padding: '24px 0', fontSize: 12 }}>
      <Divider style={{ margin: '0 0 16px' }} />
      PS 光盘交易系统 · 演示项目 · React + Koa + MongoDB
    </div>
  );
}

export default function UserLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ flex: 1 }}>
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}
