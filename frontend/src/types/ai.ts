export type PredictionSeverity = 'HIGH' | 'MEDIUM' | 'LOW' | 'SUCCESS';

export interface PredictionAlert {
  severity: PredictionSeverity;
  title: string;
  message: string;
  icon: string;
  category: string;
}

export interface VehiclePrediction {
  vehicleId: number;
  vehicleNumber: string;
  make: string;
  model: string;
  year: number;
  engineType: string;
  predictions: PredictionAlert[];
}
