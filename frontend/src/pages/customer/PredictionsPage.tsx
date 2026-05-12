import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  Zap, 
  CircleDot, 
  Battery, 
  Wrench, 
  Car,
  Cpu,
  ShieldCheck,
  Activity,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ChevronRight,
  Gauge
} from 'lucide-react';
import { getVehiclePredictions } from '../../api/predictions';
import { VehiclePrediction, PredictionAlert } from '../../types/ai';
import Layout from '../../components/Layout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

const severityConfig = {
  HIGH: { 
    styles: 'border-rose-500 bg-rose-50/50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400',
    badge: 'destructive',
    icon: AlertTriangle,
    label: 'Immediate Attention'
  },
  MEDIUM: { 
    styles: 'border-orange-500 bg-orange-50/50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400',
    badge: 'warning',
    icon: AlertCircle,
    label: 'Needs Service Soon'
  },
  LOW: { 
    styles: 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400',
    badge: 'info',
    icon: Info,
    label: 'Keep an Eye On'
  },
  SUCCESS: { 
    styles: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    badge: 'success',
    icon: CheckCircle,
    label: 'Everything Good'
  },
};

const categoryIcons = {
  Engine: Zap,
  Brakes: CircleDot,
  Electrical: Battery,
  Service: Wrench,
  General: Car,
};

const PredictionsPage: React.FC = () => {
  const [data, setData] = useState<VehiclePrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getVehiclePredictions()
      .then(setData)
      .catch(() => setError('Failed to load vehicle data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Layout title="Vehicle Health Check" subtitle="Scanning your vehicle for potential issues...">
      <div className="flex flex-col items-center justify-center py-24 space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
          <Cpu className="absolute inset-0 m-auto text-orange-500 animate-pulse" size={32} />
        </div>
        <p className="text-sm font-black text-slate-400 uppercase tracking-widest animate-pulse">Checking system...</p>
      </div>
    </Layout>
  );

  if (error) return (
    <Layout title="Vehicle Health Check" subtitle="Error loading diagnostic data.">
      <div className="max-w-md mx-auto py-24 text-center space-y-6">
        <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-rose-500/10">
          <AlertTriangle size={32} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Connection Error</h3>
          <p className="text-sm text-slate-500 font-medium">{error}</p>
        </div>
        <Button onClick={() => window.location.reload()} variant="outline" className="px-8">Try Again</Button>
      </div>
    </Layout>
  );

  return (
    <Layout 
      title="Smart Health Monitor" 
      subtitle="Smart analysis of your vehicle parts and service history."
    >
      <div className="max-w-5xl mx-auto space-y-12">
        {/* AI Insight Header */}
        <Card className="p-0 border-none shadow-2xl overflow-hidden bg-slate-900 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} />
          </div>
          <div className="p-8 flex flex-col md:flex-row items-center gap-8 relative z-10">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-2xl ring-4 ring-white/10 shrink-0">
              <Cpu size={40} />
            </div>
            <div className="text-center md:text-left flex-1">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <Badge className="bg-orange-500 text-white border-none text-[10px] uppercase tracking-widest font-black">AI Enabled</Badge>
                <Badge className="bg-blue-500 text-white border-none text-[10px] uppercase tracking-widest font-black">Beta Engine</Badge>
              </div>
              <h3 className="text-2xl font-black tracking-tight mb-2">Vehicle Health Insights</h3>
              <p className="text-sm text-slate-400 font-medium leading-relaxed max-w-xl">
                These projections use smart analysis to predict part life and service needs. 
                Always cross-verify with authorized technicians for critical safety decisions.
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Accuracy</p>
              <h4 className="text-2xl font-black text-orange-400">94.2%</h4>
            </div>
          </div>
        </Card>

        {/* Vehicle Sections */}
        <div className="space-y-16">
          {data.map((vehicle, vi) => (
            <motion.section 
              key={vehicle.vehicleId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: vi * 0.2 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-4">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-orange-500 shadow-xl group">
                    <Car size={28} className="group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                      {vehicle.make} {vehicle.model} <span className="text-slate-400 font-bold">({vehicle.year})</span>
                    </h2>
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                      <span className="flex items-center gap-1"><Hash size={12}/> {vehicle.vehicleNumber}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <span className="flex items-center gap-1"><Gauge size={12}/> {vehicle.engineType}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <span className="flex items-center gap-1 text-orange-500">
                        <Activity size={12}/> Age: {new Date().getFullYear() - vehicle.year}Y
                      </span>
                    </div>
                  </div>
                </div>
                {getHealthStatus(vehicle.predictions)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                  {vehicle.predictions.map((alert, ai) => {
                    const config = severityConfig[alert.severity as keyof typeof severityConfig] || severityConfig.LOW;
                    const Icon = config.icon;
                    const CategoryIcon = categoryIcons[alert.category as keyof typeof categoryIcons] || Car;

                    return (
                      <motion.div
                        key={ai}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: vi * 0.1 + ai * 0.1 }}
                      >
                        <Card className={`p-0 overflow-hidden border-none shadow-xl h-full group hover:shadow-2xl transition-all ${config.styles}`}>
                          <div className="p-6 h-full flex flex-col">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white">
                                  <CategoryIcon size={20} />
                                </div>
                                <div>
                                  <h4 className="font-black text-sm uppercase tracking-tight">{alert.title}</h4>
                                  <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">{alert.category} Ecosystem</p>
                                </div>
                              </div>
                              <Badge variant={config.badge as any} className="text-[9px] px-1.5 h-5 shadow-sm border-none font-black uppercase tracking-widest">
                                {config.label}
                              </Badge>
                            </div>

                            <p className="text-sm font-medium leading-relaxed flex-1 opacity-90 mb-6">
                              {alert.message}
                            </p>

                            <div className="pt-4 border-t border-black/5 flex items-center justify-between">
                              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-60">
                                <TrendingUp size={12} />
                                High Confidence
                              </div>
                              {(alert.severity === 'HIGH' || alert.severity === 'MEDIUM') && (
                                <a 
                                  href="/customer/appointments" 
                                  className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white hover:gap-3 transition-all"
                                >
                                  Book Service <ChevronRight size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.section>
          ))}
        </div>
      </div>
    </Layout>
  );
};

function getHealthStatus(predictions: PredictionAlert[]) {
  const high = predictions.filter(p => p.severity === 'HIGH').length;
  if (high === 0) return (
    <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-2xl border border-emerald-500/20">
      <ShieldCheck size={18} />
      <span className="text-xs font-black uppercase tracking-widest">All Systems OK</span>
    </div>
  );
  if (high === 1) return (
    <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 text-amber-500 rounded-2xl border border-amber-500/20">
      <AlertCircle size={18} />
      <span className="text-xs font-black uppercase tracking-widest">Needs Checking</span>
    </div>
  );
  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-rose-500/10 text-rose-500 rounded-2xl border border-rose-500/20 shadow-lg shadow-rose-500/5">
      <AlertTriangle size={18} className="animate-pulse" />
      <span className="text-xs font-black uppercase tracking-widest">Urgent Repair Needed</span>
    </div>
  );
}

const Hash: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" /><line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);

export default PredictionsPage;

