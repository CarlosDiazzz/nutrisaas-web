import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Badge from '../../../shared/components/ui/Badge';
import Card from '../../../shared/components/ui/Card';
import Paginacion from '../../../shared/components/ui/Paginacion';
import Table from '../../../shared/components/ui/Table';
import { formatearFechaCorta, formatearHora } from '../../../shared/utils/fechas';
import { useBitacora } from '../hooks/useAdmin';

const TAMANO_PAGINA = 20;
const ZONA = 'America/Mexico_City';

const ACCIONES = {
  ADMIN_LOGIN: 'Inicio de sesión',
  ADMIN_REGISTRAR_PAGO: 'Registró un pago',
  ADMIN_CAMBIAR_PLAN: 'Cambió el plan',
  ADMIN_SUSPENDER: 'Suspendió el consultorio',
  ADMIN_REACTIVAR: 'Reactivó el consultorio',
  ADMIN_EDITAR_PLAN: 'Editó un plan',
  SOLICITUD_CAMBIO_PLAN: 'Solicitud de cambio de plan',
};

export const etiquetaDeLaAccion = (accion) => ACCIONES[accion] ?? accion;

/** Bitácora de administración: fecha y hora, acción, consultorio y detalle, de la más reciente a la más antigua. */
export default function BitacoraAdminPage() {
  const [pagina, setPagina] = useState(1);
  const bitacora = useBitacora({ page: pagina - 1, size: TAMANO_PAGINA });
  const datos = bitacora.data;

  const columnas = [
    {
      clave: 'fecha',
      encabezado: 'Fecha y hora',
      render: (f) => (
        <span className="whitespace-nowrap">
          {formatearFechaCorta(f.fecha, ZONA)} {formatearHora(f.fecha, ZONA)}
        </span>
      ),
    },
    {
      clave: 'accion',
      encabezado: 'Acción',
      render: (f) => (
        <span className="flex items-center gap-2">
          {etiquetaDeLaAccion(f.accion)}
          {f.resultado !== 'EXITO' && <Badge variante="error">Fallido</Badge>}
        </span>
      ),
    },
    { clave: 'consultorio', encabezado: 'Consultorio', render: (f) => f.consultorio ?? '—' },
    { clave: 'detalle', encabezado: 'Detalle', render: (f) => f.detalle ?? '—' },
  ];

  return (
    <div>
      {bitacora.isError && <Alert className="mb-4">{bitacora.error.message}</Alert>}
      <Card className="!p-0">
        <Table
          columnas={columnas}
          filas={(datos?.contenido ?? []).map((f, indice) => ({ ...f, id: `${pagina}-${indice}` }))}
          claveFila={(f) => f.id}
          cargando={bitacora.isPending}
          textoVacio="Todavía no hay acciones de administración."
        />
        {datos && datos.totalElementos > 0 && (
          <div className="px-5 pb-3">
            <Paginacion
              pagina={pagina}
              tamano={TAMANO_PAGINA}
              total={datos.totalElementos}
              cantidadEnPagina={datos.contenido.length}
              nombrePlural="acciones"
              onCambiar={setPagina}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
