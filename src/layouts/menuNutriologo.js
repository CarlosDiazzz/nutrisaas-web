import { Apple, CalendarDays, ClipboardList, Home, Settings, Users } from 'lucide-react';

export const OPCIONES_MENU_NUTRIOLOGO = [
  { etiqueta: 'Inicio', ruta: '/nutriologo', exacta: true, icono: Home },
  { etiqueta: 'Pacientes', ruta: '/nutriologo/pacientes', icono: Users },
  { etiqueta: 'Agenda', ruta: '/nutriologo/agenda', icono: CalendarDays },
  { etiqueta: 'Planes de alimentación', ruta: '/nutriologo/planes', icono: ClipboardList },
  { etiqueta: 'Alimentos SMAE', ruta: '/nutriologo/alimentos', icono: Apple },
  { etiqueta: 'Mi consultorio', ruta: '/nutriologo/consultorio', icono: Settings },
];
