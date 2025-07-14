import { useState, useCallback } from "react";

export type MoodOption = {
  icon: React.ReactNode;
  label: string;
  color: string;
  value: number;
  description: string;
};

export type MoodEntry = {
  id: string;
  mood: MoodOption;
  thoughts: string;
  aiAnalysis: string;
  timestamp: string;
  date: string; // YYYY-MM-DD format for grouping
};

// Mock data generator function
const generateMockEntries = (moodOptions: MoodOption[]): MoodEntry[] => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  return [
    {
      id: "1",
      mood: moodOptions[2], // Good
      thoughts: "Had a productive day at work. Feeling accomplished and ready for tomorrow.",
      aiAnalysis:
        "Your positive mood reflects your sense of achievement. Keep building on this momentum!",
      timestamp: new Date(yesterday.setHours(14, 30)).toISOString(),
      date: yesterday.toISOString().split("T")[0],
    },
    {
      id: "2",
      mood: moodOptions[4], // Okay
      thoughts: "Average day, nothing special happened. Just going through the motions.",
      aiAnalysis:
        "It's normal to have neutral days. Consider finding small moments of joy to lift your spirits.",
      timestamp: new Date(twoDaysAgo.setHours(16, 45)).toISOString(),
      date: twoDaysAgo.toISOString().split("T")[0],
    },
    {
      id: "3",
      mood: moodOptions[1], // Great
      thoughts: "Amazing morning! Got promoted and celebrated with friends. Life is good!",
      aiAnalysis:
        "Congratulations on your achievement! Your joy is well-deserved. Remember to savor these moments.",
      timestamp: new Date(threeDaysAgo.setHours(9, 15)).toISOString(),
      date: threeDaysAgo.toISOString().split("T")[0],
    },
  ];
};

interface UseMoodEntriesReturn {
  entries: MoodEntry[];
  addEntry: (entry: Omit<MoodEntry, "id" | "timestamp" | "date">) => void;
  updateEntry: (id: string, updates: Partial<MoodEntry>) => void;
  getEntryByDate: (date: string) => MoodEntry | undefined;
  getTodaysEntry: () => MoodEntry | undefined;
  getEntriesInDateRange: (startDate: string, endDate: string) => MoodEntry[];
  clearEntries: () => void;
}

export const useMoodEntries = (moodOptions: MoodOption[]): UseMoodEntriesReturn => {
  const [entries, setEntries] = useState<MoodEntry[]>(() => generateMockEntries(moodOptions));

  const addEntry = useCallback((entryData: Omit<MoodEntry, "id" | "timestamp" | "date">) => {
    const today = new Date();
    const todayDateString = today.toISOString().split("T")[0];

    const newEntry: MoodEntry = {
      ...entryData,
      id: Date.now().toString(),
      timestamp: today.toISOString(),
      date: todayDateString,
    };

    setEntries((prevEntries) => {
      // Replace existing entry for today or add new one
      const filteredEntries = prevEntries.filter((entry) => entry.date !== todayDateString);
      return [newEntry, ...filteredEntries].slice(0, 20); // Keep only last 20 entries
    });

    return newEntry;
  }, []);

  const updateEntry = useCallback((id: string, updates: Partial<MoodEntry>) => {
    setEntries((prevEntries) =>
      prevEntries.map((entry) => (entry.id === id ? { ...entry, ...updates } : entry))
    );
  }, []);

  const getEntryByDate = useCallback(
    (date: string) => {
      return entries.find((entry) => entry.date === date);
    },
    [entries]
  );

  const getTodaysEntry = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    return getEntryByDate(today);
  }, [getEntryByDate]);

  const getEntriesInDateRange = useCallback(
    (startDate: string, endDate: string) => {
      return entries.filter((entry) => entry.date >= startDate && entry.date <= endDate);
    },
    [entries]
  );

  const clearEntries = useCallback(() => {
    setEntries([]);
  }, []);

  return {
    entries,
    addEntry,
    updateEntry,
    getEntryByDate,
    getTodaysEntry,
    getEntriesInDateRange,
    clearEntries,
  };
};
