import React from "react";
import {
  CrownOutlined,
  StarOutlined,
  SmileOutlined,
  HeartOutlined,
  MehOutlined,
  CloudOutlined,
  FrownOutlined,
  FireOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { MOOD_CONFIG } from "../constants/moodOptions";
import type { MoodOption } from "../hooks/useMoodEntries";

const iconMap = {
  CrownOutlined,
  StarOutlined,
  SmileOutlined,
  HeartOutlined,
  MehOutlined,
  CloudOutlined,
  FrownOutlined,
  FireOutlined,
  ThunderboltOutlined,
};

export const createMoodOptions = (iconSize: number = 24): MoodOption[] => {
  return MOOD_CONFIG.map((config) => ({
    ...config,
    icon: React.createElement(iconMap[config.iconName], { style: { fontSize: iconSize } }),
  }));
};

// Default mood options with 24px icons
export const MOOD_OPTIONS = createMoodOptions(24);
