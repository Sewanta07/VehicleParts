import React from 'react'
import { motion } from 'framer-motion'
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import Card from './Card'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color?: string
  trend?: string
  isUp?: boolean
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color = 'text-brand', trend, isUp }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Card className={`relative overflow-hidden border-l-4 ${color.replace('text-', 'border-')}`}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">{title}</p>
            <h3 className="text-2xl font-display font-black text-text tracking-tight">{value}</h3>
            
            {trend && (
              <div className={`mt-2 flex items-center gap-1 text-xs font-bold ${isUp ? 'text-success' : 'text-danger'}`}>
                {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{trend}</span>
              </div>
            )}
          </div>
          
          <div className={`p-3 rounded-xl bg-surface-2 ${color}`}>
            <Icon size={24} />
          </div>
        </div>
        
        {/* Subtle background decoration */}
        <div className={`absolute -bottom-2 -right-2 opacity-5 ${color}`}>
          <Icon size={80} strokeWidth={1} />
        </div>
      </Card>
    </motion.div>
  )
}

export default StatCard
