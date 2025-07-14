// Mood configuration without JSX elements
export const MOOD_CONFIG = [
  {
    iconName: "CrownOutlined",
    label: "Ecstatic",
    color: "#52c41a",
    value: 10,
    description: "On top of the world!",
  },
  {
    iconName: "StarOutlined",
    label: "Great",
    color: "#73d13d",
    value: 8,
    description: "Feeling amazing",
  },
  {
    iconName: "SmileOutlined",
    label: "Good",
    color: "#95de64",
    value: 7,
    description: "Pretty good day",
  },
  {
    iconName: "HeartOutlined",
    label: "Content",
    color: "#faad14",
    value: 6,
    description: "Feeling balanced",
  },
  {
    iconName: "MehOutlined",
    label: "Okay",
    color: "#fa8c16",
    value: 5,
    description: "Just average",
  },
  {
    iconName: "CloudOutlined",
    label: "Meh",
    color: "#ffa940",
    value: 4,
    description: "Not great, not terrible",
  },
  {
    iconName: "FrownOutlined",
    label: "Down",
    color: "#ff7a45",
    value: 3,
    description: "Feeling low",
  },
  {
    iconName: "FireOutlined",
    label: "Angry",
    color: "#ff4d4f",
    value: 2,
    description: "Really frustrated",
  },
  {
    iconName: "ThunderboltOutlined",
    label: "Anxious",
    color: "#f759ab",
    value: 1,
    description: "Feeling worried",
  },
] as const;

export const MAX_RECORDING_TIME = 60; // seconds
