import Avatar from './Avatar';
import Card from './Card';

/**
 * Encabezado del editor de planes: quién es el paciente, el plan y su estado.
 * @param {object} props
 * @param {string} props.nombre Nombre del paciente (o de la plantilla).
 * @param {string} [props.detalle] "31 años · Femenino · Plan febrero 2027".
 * @param {import('react').ReactNode} [props.insignia] Estado del plan.
 * @param {import('react').ReactNode} [props.acciones] Botones a la derecha.
 */
export default function FranjaPaciente({ nombre, detalle, insignia, acciones }) {
  return (
    <Card className="mb-3.5 flex items-center gap-3.5 !rounded-[12px] !px-4 !py-2.5">
      <Avatar nombre={nombre} tamano={38} />
      <p className="flex-1">
        <b>{nombre}</b>
        {detalle && <span className="text-texto-suave"> · {detalle}</span>}
      </p>
      {insignia}
      {acciones}
    </Card>
  );
}
