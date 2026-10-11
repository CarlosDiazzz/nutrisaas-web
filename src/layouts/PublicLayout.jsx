import { Outlet } from 'react-router-dom';

/** Estructura de las pantallas sin sesión (registro e inicio de sesión). */
export default function PublicLayout() {
  return (
    <main className="min-h-screen bg-fondo-login">
      <Outlet />
    </main>
  );
}
