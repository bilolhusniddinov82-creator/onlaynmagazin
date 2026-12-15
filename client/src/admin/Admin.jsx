
import React, { useState } from "react";

import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UploadOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";

import { Button, Layout, Menu, theme } from "antd";

import {
  Link,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import AdminCategory from "./AdminCategory";
import AdminProduct from "./AdminProduct";

import { useCookies } from "react-cookie";
import AdminUsers from "./AdminUsers";

const { Header, Sider, Content } = Layout;

const Admin = () => {
  const [collapsed, setCollapsed] = useState(false);

  const [cookies, setCookie, removeCookie] = useCookies(["token"]);

  const navigate = useNavigate();

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // LOGOUT FUNCTION
  const logOut = () => {
    removeCookie("token", { path: "/" });
    navigate("/login", { replace: true });
  };

  return (
    <Layout className="h-screen">

      {/* SIDEBAR */}
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="demo-logo-vertical" />

        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={["1"]}
          items={[
            {
              key: "1",
              icon: <UserOutlined />,
              label: <Link to="/">Category</Link>,
            },
            {
              key: "2",
              icon: <VideoCameraOutlined />,
              label: <Link to="/product">Product</Link>,
            },
            {
              key: "3",
              icon: <VideoCameraOutlined />,
              label: <Link to="/users">User </Link>,
            },
            {
              key: "4",
              icon: <UploadOutlined />,
              label: "Logout",
              onClick: logOut,
            },
          ]}
        />
      </Sider>

      {/* MAIN LAYOUT */}
      <Layout>

        {/* HEADER */}
        <Header
          style={{
            padding: 0,
            background: colorBgContainer,
          }}
        >
          <Button
            type="text"
            icon={
              collapsed
                ? <MenuUnfoldOutlined />
                : <MenuFoldOutlined />
            }
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: "16px",
              width: 64,
              height: 64,
            }}
          />
        </Header>

        {/* CONTENT */}
        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Routes>
            <Route path="/" element={<AdminCategory />} />
            <Route path="/product" element={<AdminProduct />} />
            <Route path="/users" element={<AdminUsers />} />
          </Routes>
        </Content>

      </Layout>
    </Layout>
  );
};

export default Admin;
