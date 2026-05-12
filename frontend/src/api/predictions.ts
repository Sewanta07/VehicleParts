import { axiosInstance } from './axiosInstance';
import { VehiclePrediction } from '../types/ai';

export const getVehiclePredictions = async () => {
  const response = await axiosInstance.get<{ data: VehiclePrediction[] }>('/ai/predictions');
  return response.data.data;
};
