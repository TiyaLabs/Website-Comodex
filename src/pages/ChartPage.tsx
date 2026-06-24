import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Line } from 'react-chartjs-2';
import type { CommodityType } from '../types';

const ChartPage: React.FC = () => {
  const { data, isDarkMode } = useAppContext();
  const [commodity, setCommodity] = useState<CommodityType>('batubara');
  const [days, setDays] = useState<number>(30);

  const chartData = useMemo(() => {
    // Data is sorted descending (newest first). We need ascending for charts (oldest first).
    const sliced = data.slice(0, days).reverse();
    const labels = sliced.map(d => d.date);

    let datasets: any[] = [];
    const colorMap: Record<CommodityType, string[]> = {
      batubara: ['#f59e0b', '#fbbf24', '#d97706'],
      emas: ['#fbbf24', '#f59e0b'],
      nikel: ['#3b82f6', '#60a5fa'],
      tembaga: ['#d946ef', '#e879f9'],
      aluminium: ['#8b5cf6', '#a78bfa']
    };

    if (commodity === 'batubara') {
      datasets = [
        { label: 'HBA', data: sliced.map(d => d.batubara.hba), borderColor: colorMap.batubara[0], backgroundColor: colorMap.batubara[0] },
        { label: 'ICI', data: sliced.map(d => d.batubara.ici), borderColor: colorMap.batubara[1], backgroundColor: colorMap.batubara[1] },
        { label: 'ICI1', data: sliced.map(d => d.batubara.ici1), borderColor: colorMap.batubara[2], backgroundColor: colorMap.batubara[2] }
      ];
    } else if (commodity === 'emas') {
      datasets = [
        { label: 'HMA', data: sliced.map(d => d.emas.hma), borderColor: colorMap.emas[0], backgroundColor: colorMap.emas[0] },
        { label: 'LBMA', data: sliced.map(d => d.emas.lbma), borderColor: colorMap.emas[1], backgroundColor: colorMap.emas[1] }
      ];
    } else if (commodity === 'nikel') {
      datasets = [
        { label: 'HMA', data: sliced.map(d => d.nikel.hma), borderColor: colorMap.nikel[0], backgroundColor: colorMap.nikel[0] },
        { label: 'LME', data: sliced.map(d => d.nikel.lme), borderColor: colorMap.nikel[1], backgroundColor: colorMap.nikel[1] }
      ];
    } else if (commodity === 'tembaga') {
      datasets = [
        { label: 'HMA', data: sliced.map(d => d.tembaga.hma), borderColor: colorMap.tembaga[0], backgroundColor: colorMap.tembaga[0] },
        { label: 'LME', data: sliced.map(d => d.tembaga.lme), borderColor: colorMap.tembaga[1], backgroundColor: colorMap.tembaga[1] }
      ];
    } else if (commodity === 'aluminium') {
      datasets = [
        { label: 'HMA', data: sliced.map(d => d.aluminium.hma), borderColor: colorMap.aluminium[0], backgroundColor: colorMap.aluminium[0] },
        { label: 'LME', data: sliced.map(d => d.aluminium.lme), borderColor: colorMap.aluminium[1], backgroundColor: colorMap.aluminium[1] }
      ];
    }

    return { labels, datasets };
  }, [data, commodity, days]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    color: isDarkMode ? '#cbd5e1' : '#475569',
    plugins: {
      legend: {
        position: 'top' as const,
        labels: { color: isDarkMode ? '#cbd5e1' : '#475569' }
      },
      title: {
        display: true,
        text: `Grafik Harga ${commodity.charAt(0).toUpperCase() + commodity.slice(1)}`,
        color: isDarkMode ? '#f8fafc' : '#0f172a'
      },
      zoom: {
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: 'x' as const,
        },
        pan: {
          enabled: true,
          mode: 'x' as const,
        }
      }
    },
    scales: {
      x: {
        ticks: { color: isDarkMode ? '#94a3b8' : '#64748b' },
        grid: { color: isDarkMode ? '#334155' : '#e2e8f0' }
      },
      y: {
        ticks: { color: isDarkMode ? '#94a3b8' : '#64748b' },
        grid: { color: isDarkMode ? '#334155' : '#e2e8f0' }
      }
    }
  };

  return (
    <div className="card" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <select
          className="input-field"
          style={{ width: '200px' }}
          value={commodity}
          onChange={(e) => setCommodity(e.target.value as CommodityType)}
        >
          <option value="batubara">Batubara</option>
          <option value="emas">Emas</option>
          <option value="nikel">Nikel</option>
          <option value="tembaga">Tembaga</option>
          <option value="aluminium">Aluminium</option>
        </select>

        <select
          className="input-field"
          style={{ width: '200px' }}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          <option value={7}>7 Hari Terakhir</option>
          <option value={14}>14 Hari Terakhir</option>
          <option value={30}>30 Hari Terakhir</option>
          <option value={90}>3 Bulan Terakhir</option>
          <option value={10000}>Semua Riwayat (Sampai Sekarang)</option>
        </select>
      </div>

      <div style={{ flex: 1, minHeight: '400px' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default ChartPage;
