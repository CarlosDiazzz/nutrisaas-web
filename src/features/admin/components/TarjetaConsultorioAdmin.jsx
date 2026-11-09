import Card from '../../../shared/components/ui/Card';
import FilaDato from '../../../shared/components/ui/FilaDato';
import { formatearDiaIso } from '../../../shared/suscripcion/situaciones';

/** Tarjeta «Consultorio» del detalle: responsable (para cobrar), alta, conteos y zona horaria. */
export default function TarjetaConsultorioAdmin({ consultorio }) {
  const { consultorio: datos, uso } = consultorio;
  return (
    <Card titulo="Consultorio" className="w-[400px] shrink-0">
      <dl>
        <FilaDato etiqueta="Responsable">{datos.responsable}</FilaDato>
        <FilaDato etiqueta="Correo">{datos.correoResponsable}</FilaDato>
        <FilaDato etiqueta="Alta">{formatearDiaIso(datos.altaEl)}</FilaDato>
        <FilaDato etiqueta="Nutriólogos">{uso.nutriologos}</FilaDato>
        <FilaDato etiqueta="Zona horaria">{datos.zonaHoraria}</FilaDato>
      </dl>
      <p className="mt-3 text-[13px] text-texto-suave">
        El administrador no puede abrir expedientes ni planes de los pacientes.
      </p>
    </Card>
  );
}
