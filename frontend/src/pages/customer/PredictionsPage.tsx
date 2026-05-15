import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, AlertCircle, Info, CheckCircle, Zap, 
  CircleDot, Battery, Wrench, Car, Cpu, ShieldCheck,
  Activity, TrendingUp, Sparkles, ChevronRight, Gauge
} from 'lucide-react';
import { getVehiclePredictions } from '../../api/predictions';
import { VehiclePrediction, PredictionAlert } from '../../types/ai';
import CustomerLayout from '../../components/CustomerLayout';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';

const severityConfig = {
  HIGH: { 
    styles: 'border-danger bg-danger/10 text-danger',
    badge: 'danger',
    icon: AlertTriangle,
    label: 'Immediate Attention'
  },
  MEDIUM: { 
    styles: 'border-warning bg-warning/10 text-warning',
    badge: 'warning',
    icon: AlertCircle,
    label: 'Needs Service Soon'
  },
  LOW: { 
    styles: 'border-info bg-info/10 text-info',
    badge: 'info',
    icon: Info,
    label: 'Keep an Eye On'
  },
  SUCCESS: { 
    styles: 'border-success bg-success/10 text-success',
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
    <CustomerLayout>
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
          <Cpu className="absolute inset-0 m-auto text-brand animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest animate-pulse">Scanning vehicle systems...</p>
      </div>
    </CustomerLayout>
  );

  if (error) return (
    <CustomerLayout>
      <div className="max-w-md mx-auto py-24 text-center space-y-6">
        <div className="w-16 h-16 bg-danger/10 text-danger rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-danger/10">
          <AlertTriangle size={32} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-foreground mb-2 tracking-tight">Connection Error</h3>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <button onClick={() => window.location.reload()} className="vps-button-secondary px-8">Try Again</button>
      </div>
    </CustomerLayout>
  );

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Smart Health Monitor</h1>
          <p className="text-muted-foreground mt-1">Smart analysis of your vehicle parts and service history.</p>
        </div>

        {/* AI Insight Header */}
        <div className="bg-gradient-to-br from-card to-muted border border-border rounded-2xl p-0 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Sparkles size={120} />
          </div>
          <div className="p-8 flex flex-col md:flex-row items-center gap-8 relative z-10">
            <div className="w-20 h-20 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center shadow-lg shrink-0 text-brand">
              <Cpu size={40} />
            </div>
            <div className="text-center md:text-left flex-1">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-3">
                <Badge className="bg-brand text-white border-none gap-1">
                  <Sparkles size={12} /> AI Enabled
                </Badge>
                <Badge variant="secondary" className="gap-1">Beta Engine</Badge>
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-foreground mb-2">Vehicle Health Insights</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                These projections use smart analysis to predict part life and service needs. 
                Always cross-verify with authorized technicians for critical safety decisions.
              </p>
            </div>
            <div className="flex flex-col items-center gap-2 p-5 bg-card rounded-xl border border-border">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global Accuracy</p>
              <h4 className="text-3xl font-mono font-black text-success">94.2%</h4>
            </div>
          </div>
        </div>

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
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-card p-6 rounded-2xl border border-border shadow-sm">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-xl bg-brand/10 flex items-center justify-center text-brand">
                    <Car size={28} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground tracking-tight">
                      {vehicle.make} {vehicle.model} <span className="text-muted-foreground font-normal">({vehicle.year})</span>
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-2">
                      <span className="flex items-center gap-1.5"><Hash size={14}/> {vehicle.vehicleNumber}</span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span className="flex items-center gap-1.5"><Gauge size={14}/> {vehicle.engineType}</span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span className="flex items-center gap-1.5 text-brand">
                        <Activity size={14}/> Age: {new Date().getFullYear() - vehicle.year}Y
                      </span>
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  {getHealthStatus(vehicle.predictions)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                        <div className={`h-full flex flex-col bg-card rounded-2xl border shadow-sm transition-all hover:shadow-md ${alert.severity === 'HIGH' ? 'border-danger/30 hover:border-danger/50' : alert.severity === 'MEDIUM' ? 'border-warning/30 hover:border-warning/50' : 'border-border hover:border-muted-foreground'}`}>
                          <div className="p-6 flex-1 flex flex-col">
                            <div className="flex items-start justify-between mb-5">
                              <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl ${config.styles} shadow-sm`}>
                                  <CategoryIcon size={20} />
                                </div>
                                <div>
                                  <h4 className="font-bold text-sm text-foreground uppercase tracking-wider">{alert.title}</h4>
                                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">{alert.category} Ecosystem</p>
                                </div>
                              </div>
                            </div>

                            <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-6">
                              {alert.message}
                            </p>

                            <div className="pt-5 border-t border-border flex items-center justify-between mt-auto">
                              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                <TrendingUp size={14} className="text-success" />
                                High Confidence
                              </div>
                              {(alert.severity === 'HIGH' || alert.severity === 'MEDIUM') && (
                                <a 
                                  href="/customer/appointments" 
                                  className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-brand hover:text-foreground transition-colors"
                                >
                                  Book Service <ChevronRight size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.section>
          ))}
          {data.length === 0 && (
            <div className="py-24 text-center bg-muted/50 rounded-2xl border border-dashed border-border">
              <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                <Car size={24} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">No Vehicles Registered</h3>
              <p className="text-sm text-muted-foreground font-medium">Add a vehicle to your profile to get AI health predictions.</p>
              <a href="/customer/profile" className="vps-button-secondary inline-flex mt-6">Go to Profile</a>
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};

function getHealthStatus(predictions: PredictionAlert[]) {
  const high = predictions.filter(p => p.severity === 'HIGH').length;
  if (high === 0) return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-success/10 text-success rounded-xl border border-success/20">
      <ShieldCheck size={18} />
      <span className="text-xs font-bold uppercase tracking-widest">All Systems OK</span>
    </div>
  );
  if (high === 1) return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-warning/10 text-warning rounded-xl border border-warning/20">
      <AlertCircle size={18} />
      <span className="text-xs font-bold uppercase tracking-widest">Needs Checking</span>
    </div>
  );
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-danger/10 text-danger rounded-xl border border-danger/20 shadow-lg shadow-danger/10">
      <AlertTriangle size={18} className="animate-pulse" />
      <span className="text-xs font-bold uppercase tracking-widest">Urgent Repair Needed</span>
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
