export type CommodityType = 'batubara' | 'emas' | 'nikel' | 'tembaga' | 'aluminium';

export interface BatubaraData { hba: number; ici: number; ici1: number; }
export interface EmasData { hma: number; lbma: number; }
export interface NikelData { hma: number; lme: number; }
export interface TembagaData { hma: number; lme: number; }
export interface AluminiumData { hma: number; lme: number; }

export interface DailyData {
  id: string;
  date: string; // YYYY-MM-DD
  batubara: BatubaraData;
  emas: EmasData;
  nikel: NikelData;
  tembaga: TembagaData;
  aluminium: AluminiumData;
}
