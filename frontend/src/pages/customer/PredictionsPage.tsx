import React, { useEffect, useState } from 'react';
import { getVehiclePredictions } from '../../api/predictions';
import { VehiclePrediction, PredictionAlert } from '../../types/ai';
import { AlertTriangle, AlertCircle, Info, CheckCircle, Zap, CircleDot, Battery, Wrench, Car } from 'lucide-react';
import { motion } from 'framer-motion';

const severityStyles = {
  HIGH: 'border-red-500 bg-red-50 text-red-700',
  MEDIUM: 'border-amber-400 bg-amber-50 text-amber-700',
  LOW: 'border-blue-400 bg-blue-50 text-blue-700',
  SUCCESS: 'border-green-400 bg-green-50 text-green-700',
};

const severityIcons = {
  HIGH: <AlertTriangle className="inline mr-2 text-red-500" />,
  MEDIUM: <AlertCircle className="inline mr-2 text-amber-500" />,
  LOW: <Info className="inline mr-2 text-blue-500" />,
  SUCCESS: <CheckCircle className="inline mr-2 text-green-500" />,
};

const categoryIcons = {
  Engine: <Zap className="inline mr-1" />,
  Brakes: <CircleDot className="inline mr-1" />,
  Electrical: <Battery className="inline mr-1" />,
  Service: <Wrench className="inline mr-1" />,
  General: <Car className="inline mr-1" />,
};

const PredictionsPage: React.FC = () => {
  const [data, setData] = useState<VehiclePrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getVehiclePredictions()
      .then(setData)
      .catch(() => setError('Failed to load predictions. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center animate-pulse">🤖 Analyzing your vehicles...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!data.length) return <div className="p-8 text-center">No vehicles registered yet.</div>;

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-2">🤖 AI Vehicle Health Predictions</h1>
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded text-blue-700">
        ℹ️ These predictions are generated automatically based on your vehicle data and purchase history. They are advisory only — please consult our staff for professional assessment.
      </div>
      {data.map((vehicle, vi) => (
        <section key={vehicle.vehicleId} className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <Car className="w-8 h-8 text-blue-600" />
            <div>
              <div className="font-semibold text-lg">{vehicle.make} {vehicle.model} ({vehicle.year})</div>
              <div className="text-sm text-gray-600">Vehicle No: {vehicle.vehicleNumber} | Engine: {vehicle.engineType} | Age: {new Date().getFullYear() - vehicle.year} years</div>
            </div>
          </div>
          <div className="flex gap-2 mb-2">
            {getHealthBadge(vehicle.predictions)}
          </div>
          <div className="space-y-4">
            {vehicle.predictions.map((alert, ai) => (
              <motion.div
                key={ai}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: ai * 0.1 }}
                className={`border-l-4 p-4 rounded shadow-sm ${severityStyles[alert.severity as keyof typeof severityStyles]} relative`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {severityIcons[alert.severity as keyof typeof severityIcons]}
                  <span className="font-semibold">{alert.title}</span>
                  <span className="ml-2 text-xs px-2 py-1 rounded bg-gray-100 border border-gray-200">{categoryIcons[alert.category as keyof typeof categoryIcons] || <Car className="inline mr-1" />} {alert.category}</span>
                  {alert.severity === 'HIGH' && <span className="absolute top-2 right-4 bg-red-100 text-red-700 text-xs px-2 py-1 rounded">🔴 High Priority</span>}
                  {alert.severity === 'MEDIUM' && <span className="absolute top-2 right-4 bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded">🟡 Medium Priority</span>}
                  {alert.severity === 'LOW' && <span className="absolute top-2 right-4 bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">🔵 Advisory</span>}
                  {alert.severity === 'SUCCESS' && <span className="absolute top-2 right-4 bg-green-100 text-green-700 text-xs px-2 py-1 rounded">✅ All Good</span>}
                </div>
                <div className="mb-2">{alert.message}</div>
                {(alert.severity === 'HIGH' || alert.severity === 'MEDIUM') && (
                  <a href="/customer/appointments" className="inline-block mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Book Service Appointment</a>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

function getHealthBadge(predictions: PredictionAlert[]) {
  const high = predictions.filter(p => p.severity === 'HIGH').length;
  if (high === 0) return <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded text-xs">🟢 Good</span>;
  if (high === 1) return <span className="inline-flex items-center px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs">🟡 Fair</span>;
  return <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-700 rounded text-xs">🔴 Needs Attention</span>;
}

export default PredictionsPage;
