import { BadgeDollarSign, Building2, LayoutDashboard, ScrollText } from 'lucide-react';

export const OPCIONES_MENU_ADMIN = [
  { etiqueta: 'Panel', ruta: '/admin', exacta: true, icono: LayoutDashboard },
  { etiqueta: 'Consultorios', ruta: '/admin/consultorios', icono: Building2 },
  { etiqueta: 'Planes de suscripción', ruta: '/admin/planes', icono: BadgeDollarSign },
  { etiqueta: 'Bitácora de administración', ruta: '/admin/bitacora', icono: ScrollText },
];
