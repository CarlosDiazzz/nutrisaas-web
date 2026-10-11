import Card from '../../../shared/components/ui/Card';

/**
 * Notas de la última consulta y, si la hay, la próxima cita del paciente.
 * @param {object} props
 * @param {string} [props.notas] Notas de la consulta más reciente.
 * @param {import('react').ReactNode} [props.proximaCita] Bloque con la próxima cita.
 */
export default function NotasUltimaConsultaCard({ notas, proximaCita }) {
  return (
    <Card titulo="Notas de la última consulta" className="w-[330px] max-w-full">
      <p className="leading-relaxed text-texto-suave">{notas || 'Sin notas registradas.'}</p>
      {proximaCita && (
        <>
          <h2 className="mb-3 mt-4 text-[16px] font-bold">Próxima cita</h2>
          {proximaCita}
        </>
      )}
    </Card>
  );
}
