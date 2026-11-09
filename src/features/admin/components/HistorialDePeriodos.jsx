import Card from '../../../shared/components/ui/Card';
import Table from '../../../shared/components/ui/Table';
import { formatearDiaIso, formatearPesos } from '../../../shared/suscripcion/situaciones';
import { etiquetaDelMetodo } from '../utils/formatos';

/** Cómo se explica en el historial de dónde salió un periodo. */
export function descripcionDelPago(periodo) {
  if (periodo.cancelado) return 'Cancelado (cambio de plan)';
  if (periodo.pago) {
    const { metodo, referencia } = periodo.pago;
    return [etiquetaDelMetodo(metodo), referencia].filter(Boolean).join(' · ');
  }
  return periodo.esPrueba ? 'Prueba' : 'Cambio de plan';
}

/** «Historial de periodos»: periodo, plan, precio pactado y de dónde salió (pago, prueba o cancelado). */
export default function HistorialDePeriodos({ periodos, cargando }) {
  const columnas = [
    {
      clave: 'periodo',
      encabezado: 'Periodo',
      render: (p) => `${formatearDiaIso(p.inicio)} – ${formatearDiaIso(p.vence)}`,
    },
    { clave: 'plan', encabezado: 'Plan', render: (p) => p.plan },
    { clave: 'precio', encabezado: 'Precio', render: (p) => formatearPesos(p.precioMensual) },
    { clave: 'pago', encabezado: 'Pago', render: descripcionDelPago },
  ];
  return (
    <Card titulo="Historial de periodos">
      <Table
        columnas={columnas}
        filas={periodos ?? []}
        claveFila={(p) => p.id}
        cargando={cargando}
        textoVacio="Todavía no hay periodos."
      />
    </Card>
  );
}
