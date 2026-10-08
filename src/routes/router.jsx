import { createBrowserRouter, Navigate } from 'react-router-dom';

import LoginPage from '../features/auth/pages/LoginPage';
import AdminLayout from '../layouts/AdminLayout';
import NutriologoLayout from '../layouts/NutriologoLayout';
import PublicLayout from '../layouts/PublicLayout';
import EnConstruccion from '../shared/components/EnConstruccion';

import ProtectedRoute from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/nutriologo',
        element: <NutriologoLayout />,
        children: [
          { index: true, element: <EnConstruccion titulo="Inicio" /> },
          { path: 'pacientes', element: <EnConstruccion titulo="Pacientes" /> },
          { path: 'agenda', element: <EnConstruccion titulo="Agenda" /> },
          { path: 'planes', element: <EnConstruccion titulo="Planes de alimentación" /> },
          { path: 'alimentos', element: <EnConstruccion titulo="Alimentos SMAE" /> },
          { path: 'consultorio', element: <EnConstruccion titulo="Mi consultorio" /> },
        ],
      },
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [{ index: true, element: <EnConstruccion titulo="Administración" /> }],
      },
    ],
  },
  { path: '*', element: <Navigate to="/login" replace /> },
]);
