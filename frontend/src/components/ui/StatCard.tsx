import React from 'react';
import { motion, useSpring, useTransform, animate } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  prefix?: string;
  suffix?: string;
  trend?: {
    value: number;
    isUp: boolean;
  };
  color?: 'brand' | 'danger' | 'success' | 'info';
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  prefix = '', 
  suffix = '', 
  trend,
  color = 'brand' 
}) => {
  const [displayValue, setDisplayValue] = React.useState(0);

  React.useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate(value) {
        setDisplayValue(Math.round(value));
      }
    });
    return () => controls.stop();
  }, [value]);

  const borderColors = {
    brand: 'border-brand',
    danger: 'border-danger',
    success: 'border-success',
    info: 'border-info'
  };

  const iconColors = {
    brand: 'bg-brand/10 text-brand',
    danger: 'bg-danger/10 text-danger',
    success: 'bg-success/10 text-success',
    info: 'bg-info/10 text-info'
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`vps-card border-l-4 ${borderColors[color]} flex justify-between items-start`}
    >
      <div>
        <p className="text-text-muted text-sm font-medium uppercase tracking-wider mb-1">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-display font-bold text-text">
            {prefix}{displayValue.toLocaleString()}{suffix}
          </span>
        </div>
        {trend && (
          <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${trend.isUp ? 'text-success' : 'text-danger'}`}>
            <span>{trend.isUp ? '↑' : '↓'}</span>
            <span>{trend.value}% vs last month</span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-xl ${iconColors[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
    </motion.div>
  );
};

export default StatCard;
