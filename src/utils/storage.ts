import type { DailyData } from '../types';
import { generateDummyData } from './dummyData';

const STORAGE_KEY = 'commodity_dashboard_data';

export const getStoredData = (): DailyData[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (!stored) {
    const dummy = generateDummyData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dummy));
    return dummy;
  }
  return JSON.parse(stored);
};

export const saveStoredData = (data: DailyData[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const addDailyData = (newData: DailyData) => {
  const currentData = getStoredData();
  // check if date exists, if so replace it
  const index = currentData.findIndex(d => d.date === newData.date);
  if (index !== -1) {
    currentData[index] = newData;
  } else {
    currentData.unshift(newData); // add to beginning since it's sorted desc
    // Keep it sorted desc
    currentData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
  saveStoredData(currentData);
  return currentData;
};
