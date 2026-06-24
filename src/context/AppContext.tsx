import React, { createContext, useContext, useState, useEffect } from 'react';
import type { DailyData } from '../types';
import { getStoredData, addDailyData, saveStoredData } from '../utils/storage';

interface AppContextType {
  data: DailyData[];
  addData: (newData: DailyData) => void;
  importBulkData: (newData: DailyData[]) => void;
  isDarkMode: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<DailyData[]>([]);

  useEffect(() => {
    setData(getStoredData());
    document.documentElement.classList.add('dark');
  }, []);

  const addData = (newData: DailyData) => {
    const updated = addDailyData(newData);
    setData([...updated]);
  };

  const importBulkData = (newData: DailyData[]) => {
    const currentData = [...newData];
    currentData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    saveStoredData(currentData);
    setData(currentData);
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const validData = data.filter(d => d.date <= todayStr);

  return (
    <AppContext.Provider value={{ data: validData, addData, importBulkData, isDarkMode: true }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
