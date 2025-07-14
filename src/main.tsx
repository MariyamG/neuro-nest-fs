import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ConfigProvider } from "antd";
import "./global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: {
          fontFamily: "Inter, sans-serif",
          colorPrimary: "#667eea",
          borderRadius: 8,
          colorBgContainer: "rgba(255, 255, 255, 0.95)",
          colorText: "#374151",
          colorTextSecondary: "#6b7280",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
          fontSize: 14,
        },
        components: {
          Card: {
            borderRadiusLG: 16,
            paddingLG: 24,
          },
          Button: {
            borderRadius: 8,
            controlHeight: 40,
            fontWeight: 500,
          },
          Input: {
            borderRadius: 8,
            controlHeight: 40,
          },
          Tabs: {
            cardBg: "rgba(255, 255, 255, 0.95)",
            itemColor: "#6b7280",
            itemSelectedColor: "#667eea",
            itemHoverColor: "#667eea",
            inkBarColor: "#667eea",
            cardHeight: 48,
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>
);
