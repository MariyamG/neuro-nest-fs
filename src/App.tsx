import React from "react";
import { HeartOutlined, BarChartOutlined, BookOutlined, SettingOutlined } from "@ant-design/icons";
import { Tabs } from "antd";
import MoodCheckIn from "./modules/moodCheckIn";
import Dashboard from "./modules/dashboard";
import Journal from "./modules/journal";

const tabsConfig = [
  {
    icon: <HeartOutlined />,
    label: "Mood Check-In",
    component: <MoodCheckIn />,
  },
  {
    icon: <BarChartOutlined />,
    label: "Dashboard",
    component: <Dashboard />,
  },
  {
    icon: <BookOutlined />,
    label: "Journal",
    component: <Journal />,
  },
  {
    icon: <SettingOutlined />,
    label: "Settings",
    component: (
      <div style={{ padding: "48px", textAlign: "center" }}>
        <h2>Settings</h2>
        <p>Coming soon! Configure your mood tracking preferences here.</p>
      </div>
    ),
  },
];

const App: React.FC = () => (
  <div
    style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    }}
  >
    <Tabs
      defaultActiveKey="1"
      centered
      size="large"
      style={{
        padding: "0",
        background: "transparent",
      }}
      tabBarStyle={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderRadius: "16px 16px 0 0",
        margin: "0",
        padding: "16px 24px 0 24px",
        border: "none",
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
      }}
      items={tabsConfig.map((tab, i) => {
        const id = String(i + 1);
        const { component, icon, label } = tab;

        return {
          key: id,
          label: (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "16px",
                fontWeight: "500",
              }}
            >
              {icon}
              {label}
            </div>
          ),
          children: component,
        };
      })}
    />
  </div>
);

export default App;
