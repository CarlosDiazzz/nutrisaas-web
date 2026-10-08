import { Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <p className="text-lg font-bold text-emerald-700">NutriSaaS · Administración</p>
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
