import { lazy } from 'react';

const PredictionsPage = lazy(() => import('../pages/customer/PredictionsPage'));

export const customerRoutes = [
  {
    path: '/customer/predictions',
    element: <PredictionsPage />,
    meta: { requiresAuth: true, role: 'Customer' },
  },
  // ...other customer routes
];
