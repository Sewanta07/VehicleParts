import api from '../services/api';
import { VehiclePrediction } from '../types/ai';

export const getVehiclePredictions = async () => {
  const response = await api.get<VehiclePrediction[]>('/ai/predictions');
  return response.data;
};
