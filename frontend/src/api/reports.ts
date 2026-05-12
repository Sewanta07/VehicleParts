import { axiosInstance } from './axiosInstance';
import { FinancialReport } from '../types/reports';

export const getFinancialReport = async (params: {
  type: 'daily' | 'monthly' | 'yearly';
  date?: string;
  month?: number;
  year?: number;
}) => {
  const response = await axiosInstance.get<{ data: FinancialReport }>(
    '/reports/financial',
    { params }
  );
  return response.data.data;
};
