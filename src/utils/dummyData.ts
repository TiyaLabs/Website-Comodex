import type { DailyData } from '../types';

export const generateDummyData = (): DailyData[] => {
  const data: DailyData[] = [];
  const today = new Date();
  
  let currentBatubara = { hba: 110, ici: 105, ici1: 100 };
  let currentEmas = { hma: 2300, lbma: 2310 };
  let currentNikel = { hma: 18000, lme: 18100 };
  let currentTembaga = { hma: 9500, lme: 9550 };
  let currentAluminium = { hma: 2400, lme: 2420 };

  for (let i = 30; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Add some random walk variation
    const vary = (val: number, pct: number) => val * (1 + (Math.random() * pct * 2 - pct));

    currentBatubara = {
      hba: vary(currentBatubara.hba, 0.02),
      ici: vary(currentBatubara.ici, 0.02),
      ici1: vary(currentBatubara.ici1, 0.02)
    };
    currentEmas = { hma: vary(currentEmas.hma, 0.01), lbma: vary(currentEmas.lbma, 0.01) };
    currentNikel = { hma: vary(currentNikel.hma, 0.03), lme: vary(currentNikel.lme, 0.03) };
    currentTembaga = { hma: vary(currentTembaga.hma, 0.02), lme: vary(currentTembaga.lme, 0.02) };
    currentAluminium = { hma: vary(currentAluminium.hma, 0.015), lme: vary(currentAluminium.lme, 0.015) };

    data.push({
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(),
      date: dateStr,
      batubara: { ...currentBatubara },
      emas: { ...currentEmas },
      nikel: { ...currentNikel },
      tembaga: { ...currentTembaga },
      aluminium: { ...currentAluminium }
    });
  }

  return data.reverse(); // Most recent first
};
