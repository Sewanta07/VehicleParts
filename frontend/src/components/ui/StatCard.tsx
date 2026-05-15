import React from 'react';
import { motion, animate } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  prefix?: string;
  suffix?: string;
  trend?: {
    value: number | string;
    isUp?: boolean;
    isPositive?: boolean;
  };
  color?: 'primary' | 'destructive' | 'success' | 'info';
  description?: string;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  prefix = '', 
  suffix = '', 
  trend,
  color = 'primary',
  description
}) => {
  const [displayValue, setDisplayValue] = React.useState(0);

  React.useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1], // custom easeOutExpo
      onUpdate(value) {
        setDisplayValue(Math.round(value));
      }
    });
    return () => controls.stop();
  }, [value]);

  const colorConfig = {
    primary: {
      border: 'border-primary/20',
      bg: 'bg-primary/5',
      icon: 'text-primary bg-primary/10',
      glow: 'shadow-primary/5'
    },
    destructive: {
      border: 'border-destructive/20',
      bg: 'bg-destructive/5',
      icon: 'text-destructive bg-destructive/10',
      glow: 'shadow-destructive/5'
    },
    success: {
      border: 'border-success/20',
      bg: 'bg-success/5',
      icon: 'text-success bg-success/10',
      glow: 'shadow-success/5'
    },
    info: {
      border: 'border-info/20',
      bg: 'bg-info/5',
      icon: 'text-info bg-info/10',
      glow: 'shadow-info/5'
    }
  };

  const config = colorConfig[color];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`vps-card relative overflow-hidden group border border-border bg-card/50 backdrop-blur-sm p-6 flex flex-col justify-between h-full ${config.glow}`}
    >
      {/* Background Pattern */}
      <div className={`absolute top-0 right-0 w-32 h-32 ${config.bg} rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700`} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{title}</p>
          <div className={`p-2.5 rounded-radius-md ${config.icon} transition-transform duration-300 group-hover:scale-110`}>
            <Icon size={20} strokeWidth={2.5} />
          </div>
        </div>
        
        <div className="flex items-end gap-2">
          <h3 className="text-3xl font-bold tracking-tight">
            <span className="text-muted-foreground text-xl font-medium mr-0.5">{prefix}</span>
            {displayValue.toLocaleString()}
            <span className="text-muted-foreground text-sm font-medium ml-1">{suffix}</span>
          </h3>
          
          {trend && (
            <div className={`flex items-center gap-1 mb-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              (trend.isUp !== undefined ? trend.isUp : trend.isPositive) 
              ? 'text-success bg-success/10' 
              : 'text-destructive bg-destructive/10'
            }`}>
              {(trend.isUp !== undefined ? trend.isUp : trend.isPositive) ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {trend.value}{typeof trend.value === 'number' ? '%' : ''}
            </div>
          )}
        </div>
      </div>

      {description && (
        <p className="text-xs text-muted-foreground mt-4 font-medium leading-relaxed relative z-10 border-t border-border/50 pt-3">
          {description}
        </p>
      )}

      {/* Subtle Bottom Accent */}
      <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-${color === 'primary' ? 'primary' : color}/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
    </motion.div>
  );
};

export default StatCard;

