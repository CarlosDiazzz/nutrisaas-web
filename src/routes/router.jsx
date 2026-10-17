import { createBrowserRouter, Navigate } from 'react-router-dom';

import LoginPage from '../features/auth/pages/LoginPage';
import RegistroPage from '../features/auth/pages/RegistroPage';
import AlimentosPage from '../features/catalogo/pages/AlimentosPage';
import AgendaPage from '../features/agenda/pages/AgendaPage';
import ConsultorioPage from '../features/consultorio/pages/ConsultorioPage';
import InicioPage from '../features/inicio/pages/InicioPage';
import ExpedientePage from '../features/pacientes/pages/ExpedientePage';
import PacientesPage from '../features/pacientes/pages/PacientesPage';
import PlanEditorPage from '../features/planes/pages/PlanEditorPage';
import PlanesPage from '../features/planes/pages/PlanesPage';
import ComponentesPage from '../features/dev/pages/ComponentesPage';
import { env } from '../config/env';
import AdminLayout from '../layouts/AdminLayout';
import NutriologoLayout from '../layouts/NutriologoLayout';
import PublicLayout from '../layouts/PublicLayout';
import EnConstruccion from '../shared/components/EnConstruccion';

import ProtectedRoute from './ProtectedRoute';
import RutaPublica from './RutaPublica';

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
    element: <RutaPublica />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/registro', element: <RegistroPage /> },
        ],
      },
    ],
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
            element: <InicioPage />,
            handle: { titulo: 'Inicio' },
          },
          { path: 'pacientes', element: <PacientesPage />, handle: { titulo: 'Pacientes' } },
          {
            path: 'pacientes/:id',
            element: <ExpedientePage />,
            handle: { titulo: 'Expediente del paciente' },
          },
          {
            path: 'pacientes/:id/planes/:planId',
            element: <PlanEditorPage />,
            handle: { titulo: 'Plan de alimentación' },
          },
          {
            path: 'agenda',
            element: <AgendaPage />,
            handle: { titulo: 'Agenda' },
          },
          {
            path: 'planes',
            element: <PlanesPage />,
            handle: { titulo: 'Planes de alimentación' },
          },
          {
            path: 'planes/:planId',
            element: <PlanEditorPage />,
            handle: { titulo: 'Plantilla de plan' },
          },
          {
            path: 'alimentos',
            element: <AlimentosPage />,
            handle: { titulo: 'Alimentos SMAE' },
          },
          {
            path: 'consultorio',
            element: <ConsultorioPage />,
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
  { path: '/', element: <Navigate to="/nutriologo" replace /> },
  { path: '*', element: <Navigate to="/login" replace /> },
]);
