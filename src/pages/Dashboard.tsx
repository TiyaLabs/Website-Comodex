import React from 'react';
import { useAppContext } from '../context/AppContext';
import { StatCard } from '../components/StatCard';
import { Flame, Coins, Factory, Magnet, Box } from 'lucide-react';
import type { DailyData } from '../types';
import { motion } from 'framer-motion';

const Dashboard: React.FC = () => {
  const { data } = useAppContext();

  if (!data || data.length === 0) {
    return <div>Loading...</div>;
  }

  const latest = data[0];

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Helper to find the last meaningful price movement for commodities that don't update daily
  const getPrevValue = (currentVal: number, accessor: (d: DailyData) => number) => {
    for (let i = 1; i < data.length; i++) {
      const histVal = accessor(data[i]);
      // Return the first historical value that differs from the current one
      if (histVal !== currentVal && histVal !== 0 && !isNaN(histVal)) {
        return histVal;
      }
    }
    // If no movement found in history, just return current value (0% change)
    return currentVal;
  };

  // Helper to find the exact date this price was updated (when it stopped changing)
  const getUpdateDate = (currentVal: number, accessor: (d: DailyData) => number) => {
    let lastIdenticalDate = data[0].date;
    for (let i = 1; i < data.length; i++) {
      const histVal = accessor(data[i]);
      if (histVal !== currentVal && histVal !== 0 && !isNaN(histVal)) {
        break; // We found the exact point it changed, so the date before this was the update date
      }
      lastIdenticalDate = data[i].date;
    }
    return formatDate(lastIdenticalDate);
  };

  // Get up to 365 days of history for sparkline to show full trend
  const historyData = data.slice(0, 365).reverse();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div>
      <motion.div 
        className="dashboard-grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
      <StatCard 
        title="Batubara" 
        subtitle="Crude Coal USD/t" 
        icon={<Flame size={24} />} 
        accentColor="var(--c-batubara)"
        data={[
          { label: 'HBA', value: latest.batubara.hba, prevValue: getPrevValue(latest.batubara.hba, d => d.batubara.hba), updateDate: getUpdateDate(latest.batubara.hba, d => d.batubara.hba), history: historyData.map(d => d.batubara.hba) },
          { label: 'ICI', value: latest.batubara.ici, prevValue: getPrevValue(latest.batubara.ici, d => d.batubara.ici), updateDate: getUpdateDate(latest.batubara.ici, d => d.batubara.ici), history: historyData.map(d => d.batubara.ici) },
          { label: 'ICI1', value: latest.batubara.ici1, prevValue: getPrevValue(latest.batubara.ici1, d => d.batubara.ici1), updateDate: getUpdateDate(latest.batubara.ici1, d => d.batubara.ici1), history: historyData.map(d => d.batubara.ici1) }
        ]}
      />
      <StatCard 
        title="Emas" 
        subtitle="Gold USD/oz" 
        icon={<Coins size={24} />} 
        accentColor="var(--c-emas)"
        data={[
          { label: 'HMA', value: latest.emas.hma, prevValue: getPrevValue(latest.emas.hma, d => d.emas.hma), updateDate: getUpdateDate(latest.emas.hma, d => d.emas.hma), history: historyData.map(d => d.emas.hma) },
          { label: 'LBMA', value: latest.emas.lbma, prevValue: getPrevValue(latest.emas.lbma, d => d.emas.lbma), updateDate: getUpdateDate(latest.emas.lbma, d => d.emas.lbma), history: historyData.map(d => d.emas.lbma) }
        ]}
      />
      <StatCard 
        title="Nikel" 
        subtitle="Nickel USD/t" 
        icon={<Factory size={24} />} 
        accentColor="var(--c-nikel)"
        data={[
          { label: 'HMA', value: latest.nikel.hma, prevValue: getPrevValue(latest.nikel.hma, d => d.nikel.hma), updateDate: getUpdateDate(latest.nikel.hma, d => d.nikel.hma), history: historyData.map(d => d.nikel.hma) },
          { label: 'LME', value: latest.nikel.lme, prevValue: getPrevValue(latest.nikel.lme, d => d.nikel.lme), updateDate: getUpdateDate(latest.nikel.lme, d => d.nikel.lme), history: historyData.map(d => d.nikel.lme) }
        ]}
      />
      <StatCard 
        title="Tembaga" 
        subtitle="Copper USD/t" 
        icon={<Magnet size={24} />} 
        accentColor="var(--c-tembaga)"
        data={[
          { label: 'HMA', value: latest.tembaga.hma, prevValue: getPrevValue(latest.tembaga.hma, d => d.tembaga.hma), updateDate: getUpdateDate(latest.tembaga.hma, d => d.tembaga.hma), history: historyData.map(d => d.tembaga.hma) },
          { label: 'LME', value: latest.tembaga.lme, prevValue: getPrevValue(latest.tembaga.lme, d => d.tembaga.lme), updateDate: getUpdateDate(latest.tembaga.lme, d => d.tembaga.lme), history: historyData.map(d => d.tembaga.lme) }
        ]}
      />
      <StatCard 
        title="Aluminium" 
        subtitle="Aluminum USD/t" 
        icon={<Box size={24} />} 
        accentColor="var(--c-aluminium)"
        data={[
          { label: 'HMA', value: latest.aluminium.hma, prevValue: getPrevValue(latest.aluminium.hma, d => d.aluminium.hma), updateDate: getUpdateDate(latest.aluminium.hma, d => d.aluminium.hma), history: historyData.map(d => d.aluminium.hma) },
          { label: 'LME', value: latest.aluminium.lme, prevValue: getPrevValue(latest.aluminium.lme, d => d.aluminium.lme), updateDate: getUpdateDate(latest.aluminium.lme, d => d.aluminium.lme), history: historyData.map(d => d.aluminium.lme) }
        ]}
      />
      </motion.div>
    </div>
  );
};

export default Dashboard;
