import { createBrowserRouter, Navigate } from 'react-router-dom';

import LoginPage from '../features/auth/pages/LoginPage';
import ComponentesPage from '../features/dev/pages/ComponentesPage';
import { env } from '../config/env';
import AdminLayout from '../layouts/AdminLayout';
import NutriologoLayout from '../layouts/NutriologoLayout';
import PublicLayout from '../layouts/PublicLayout';
import EnConstruccion from '../shared/components/EnConstruccion';

import ProtectedRoute from './ProtectedRoute';

const USUARIO_DEMO = { nombre: 'Laura Méndez', consultorio: 'NutriSalud' };

// Páginas de desarrollo: no existen en el build de producción.
const rutasDeDesarrollo = env.esDesarrollo
  ? [
      {
        path: '/dev',
        element: <NutriologoLayout usuarioDemo={USUARIO_DEMO} rutaActiva="/nutriologo" />,
        children: [
          { path: 'layout', element: null, handle: { titulo: 'Inicio' } },
          { path: 'componentes', element: <ComponentesPage />, handle: { titulo: 'Componentes' } },
        ],
      },
    ]
  : [];

export const router = createBrowserRouter([
  ...rutasDeDesarrollo,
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
          {
            index: true,
            element: <EnConstruccion titulo="Inicio" />,
            handle: { titulo: 'Inicio' },
          },
          {
            path: 'pacientes',
            element: <EnConstruccion titulo="Pacientes" />,
            handle: { titulo: 'Pacientes' },
          },
          {
            path: 'agenda',
            element: <EnConstruccion titulo="Agenda" />,
            handle: { titulo: 'Agenda' },
          },
          {
            path: 'planes',
            element: <EnConstruccion titulo="Planes de alimentación" />,
            handle: { titulo: 'Planes de alimentación' },
          },
          {
            path: 'alimentos',
            element: <EnConstruccion titulo="Alimentos SMAE" />,
            handle: { titulo: 'Alimentos SMAE' },
          },
          {
            path: 'consultorio',
            element: <EnConstruccion titulo="Mi consultorio" />,
            handle: { titulo: 'Mi consultorio' },
          },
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
