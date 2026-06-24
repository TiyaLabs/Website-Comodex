import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentColor: string;
  data: {
    label: string;
    value: number;
    prevValue: number;
    updateDate: string;
    history: number[];
  }[];
}

export const StatCard: React.FC<StatCardProps> = ({ title, subtitle, icon, accentColor, data }) => {
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      className="card stat-card"
      variants={itemVariants}
      whileHover={{ y: -4, boxShadow: '0 15px 40px -5px rgba(0,0,0,0.5)', transition: { duration: 0.2 } }}
    >
      <div className="stat-card-accent" style={{ backgroundColor: accentColor }}></div>
      
      {data.map((item, idx) => {
        const diff = item.value - item.prevValue;
        const pct = item.prevValue !== 0 ? (diff / item.prevValue) * 100 : 0;
        const isUp = diff > 0;
        const isDown = diff < 0;
        const trendClass = isUp ? 'trend-up' : isDown ? 'trend-down' : '';
        const trendColor = isUp ? '#34d399' : isDown ? '#f87171' : '#94a3b8';
        
        // Reverse history back to ascending order for the chart (left to right = old to new)
        const sparklineData = [...item.history].reverse();
        
        const chartData = {
          labels: sparklineData.map((_, i) => i),
          datasets: [
            {
              data: sparklineData,
              borderColor: trendColor,
              borderWidth: 2,
              backgroundColor: isUp ? 'rgba(52, 211, 153, 0.2)' : isDown ? 'rgba(248, 113, 113, 0.2)' : 'rgba(148, 163, 184, 0.2)',
              fill: true,
              pointRadius: 0,
              pointHoverRadius: 0,
              tension: 0.4
            }
          ]
        };

        const chartOptions = {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: { x: { display: false }, y: { display: false } },
          interaction: { mode: 'index' as const, intersect: false }
        };

        return (
          <div key={idx} className="stat-row">
            <div className="stat-icon-wrapper" style={{ backgroundColor: `${accentColor}20`, color: accentColor }}>
              {icon}
            </div>
            
            <div className="stat-info">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                {title} <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginLeft: '4px' }}>{item.label}</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px', whiteSpace: 'normal' }}>{subtitle}</p>
              {item.updateDate && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '6px', fontWeight: 500 }}>
                  Update: {item.updateDate}
                </p>
              )}
            </div>
            
            <div className="stat-price-container">
              <div style={{ fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.2 }}>
                {item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={trendClass} style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: '4px' }}>
                {isUp ? <ArrowUpRight size={16} /> : isDown ? <ArrowDownRight size={16} /> : <Minus size={16} />}
                {isUp ? '+' : isDown ? '' : ''}{diff.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
                ({isUp ? '+' : isDown ? '' : ''}{pct.toFixed(2)}%)
              </div>
            </div>

            <div className="stat-sparkline">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
        );
      })}
    </motion.div>
  );
};
