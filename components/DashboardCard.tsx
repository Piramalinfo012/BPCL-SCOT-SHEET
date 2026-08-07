
import React from 'react';

interface DashboardCardProps {
  title: string;
  value: number;
  icon: string;
  color: string;
  description: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, color, description }) => {
  return (
    <div className="bg-[#141414] rounded-xl shadow-lg border border-amber-400/10 p-6 flex items-start space-x-4 transition-transform hover:scale-[1.02] hover:border-amber-400/30">
      <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
        <i className={`fa-solid ${icon} text-xl ${color.replace('bg-', 'text-')}`}></i>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">{title}</p>
        <h3 className="text-3xl font-bold text-amber-50 mt-1">{value}</h3>
        <p className="text-xs text-slate-500 mt-2">{description}</p>
      </div>
    </div>
  );
};

export default DashboardCard;
