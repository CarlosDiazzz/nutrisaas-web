import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import BotonEscritura from '../../../shared/suscripcion/BotonEscritura';
import Card from '../../../shared/components/ui/Card';
import Table from '../../../shared/components/ui/Table';
import { formatearDecimal } from '../../../shared/utils/numeros';
import { useCrearPlan, usePlanesDelPaciente } from '../hooks/usePlanes';

import NuevoPlanModal from './NuevoPlanModal';

const formatearVigencia = (plan) => {
  if (!plan.vigenteDesde) return '—';
  const [a, m, d] = plan.vigenteDesde.split('-');
  const desde = `${d}/${m}/${a}`;
  if (!plan.vigenteHasta) return `Desde ${desde}`;
  const [ah, mh, dh] = plan.vigenteHasta.split('-');
  return `${desde} – ${dh}/${mh}/${ah}`;
};

/**
 * Pestaña "Planes" del expediente: lista de planes del paciente y botón "Nuevo plan".
 * @param {object} props
 * @param {string|number} props.pacienteId
 * @param {boolean} [props.puedeCrear] false si el paciente está dado de baja.
 */
export default function PlanesPacienteTab({ pacienteId, puedeCrear = true }) {
  const navigate = useNavigate();
  const planes = usePlanesDelPaciente(pacienteId);
  const crear = useCrearPlan(pacienteId);
  const [abierto, setAbierto] = useState(false);

  const columnas = [
    { clave: 'nombre', encabezado: 'Plan', render: (p) => <b>{p.nombre}</b> },
    { clave: 'vigencia', encabezado: 'Vigencia', render: formatearVigencia },
    {
      clave: 'energia',
      encabezado: 'Energía',
      render: (p) => `${formatearDecimal(p.kcalObjetivo, 0)} kcal`,
    },
    {
      clave: 'estado',
      encabezado: 'Estado',
      render: (p) => <Badge variante={p.estadoVariante}>{p.estadoEtiqueta}</Badge>,
    },
    {
      clave: 'acciones',
      encabezado: '',
      render: (p) => (
        <Button
          variante="secundario"
          aria-label={`Abrir ${p.nombre}`}
          onClick={() => navigate(`/nutriologo/pacientes/${pacienteId}/planes/${p.id}`)}
        >
          Abrir
        </Button>
      ),
    },
  ];

  const crearPlan = (solicitud) =>
    crear.mutate(solicitud, {
      onSuccess: (plan) => navigate(`/nutriologo/pacientes/${pacienteId}/planes/${plan.id}`),
    });

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[16px] font-bold">Planes de alimentación</h2>
        <BotonEscritura icono={Plus} disabled={!puedeCrear} onClick={() => setAbierto(true)}>
          Nuevo plan
        </BotonEscritura>
      </div>
      {planes.isError && <Alert className="mb-3">{planes.error.message}</Alert>}
      <Table
        columnas={columnas}
        filas={planes.data ?? []}
        claveFila={(p) => p.id}
        cargando={planes.isPending}
        textoVacio="Este paciente aún no tiene planes de alimentación"
      />
      {abierto && (
        <NuevoPlanModal
          onCrear={crearPlan}
          onCerrar={() => {
            crear.reset();
            setAbierto(false);
          }}
          cargando={crear.isPending}
          errorServidor={crear.error?.message}
        />
      )}
    </Card>
  );
}
