import { Plus } from 'lucide-react';
import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import Table from '../../../shared/components/ui/Table';
import { useToast } from '../../../shared/components/ui/Toast';
import { formatearPesos } from '../../../shared/suscripcion/situaciones';
import PlanModal from '../components/PlanModal';
import { usePlanes } from '../hooks/useAdmin';

const ilimitado = (maximo) => (maximo ? maximo : 'Ilimitados');

/** Catálogo de planes de suscripción: nombre, precio, límites, estado y cuántos consultorios lo tienen. */
export default function PlanesSuscripcionPage() {
  const planes = usePlanes();
  const toast = useToast();
  const [modal, setModal] = useState(null);

  const columnas = [
    { clave: 'nombre', encabezado: 'Plan', render: (p) => <b>{p.nombre}</b> },
    {
      clave: 'precio',
      encabezado: 'Precio mensual',
      render: (p) => formatearPesos(p.precioMensual),
    },
    { clave: 'pacientes', encabezado: 'Máx. pacientes', render: (p) => ilimitado(p.maxPacientes) },
    {
      clave: 'nutriologos',
      encabezado: 'Máx. nutriólogos',
      render: (p) => ilimitado(p.maxNutriologos),
    },
    {
      clave: 'estado',
      encabezado: 'Estado',
      render: (p) => (
        <Badge variante={p.activo ? 'ok' : 'neutro'}>{p.activo ? 'Activo' : 'Inactivo'}</Badge>
      ),
    },
    { clave: 'consultorios', encabezado: 'Consultorios', render: (p) => p.consultorios },
    {
      clave: 'acciones',
      encabezado: '',
      render: (p) => (
        <button
          type="button"
          aria-label={`Editar ${p.nombre}`}
          onClick={() => setModal({ plan: p })}
          className="cursor-pointer text-texto-suave hover:text-primario"
        >
          Editar ›
        </button>
      ),
    },
  ];

  const guardado = (mensaje) => () => {
    setModal(null);
    toast.mostrar(mensaje);
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-texto-suave">
          Cambiar el precio de un plan no afecta a los periodos ya creados. Siempre debe quedar al
          menos un plan activo.
        </p>
        <Button icono={Plus} onClick={() => setModal({})}>
          Nuevo plan
        </Button>
      </div>
      {planes.isError && <Alert className="mb-4">{planes.error.message}</Alert>}
      <Card className="!p-0">
        <Table
          columnas={columnas}
          filas={planes.data ?? []}
          claveFila={(p) => p.id}
          cargando={planes.isPending}
          textoVacio="Todavía no hay planes."
        />
      </Card>
      {modal && (
        <PlanModal
          plan={modal.plan}
          onGuardado={guardado(modal.plan ? 'Plan actualizado.' : 'Plan creado.')}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}
