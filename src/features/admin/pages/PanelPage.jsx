import { Link } from 'react-router-dom';

import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import FilaDato from '../../../shared/components/ui/FilaDato';
import Stat from '../../../shared/components/ui/Stat';
import GraficaBarras from '../components/GraficaBarras';
import TablaConsultorios from '../components/TablaConsultorios';
import { useConsultoriosPorMes, useResumen } from '../hooks/useAdmin';
import { etiquetaDelMes, formatearCantidad, formatearPesosCompactos } from '../utils/formatos';

const MESES_DE_LA_GRAFICA = 6;
const FILAS_DE_ATENCION = 5;

const periodos = (n) => `${n} ${n === 1 ? 'periodo' : 'periodos'} de prueba`;

/** Panel de la plataforma: 4 estadísticas, consultorios por mes, uso de la plataforma y los que requieren atención. */
export default function PanelPage() {
  const resumen = useResumen();
  const serie = useConsultoriosPorMes(MESES_DE_LA_GRAFICA);

  if (resumen.isError) return <Alert>{resumen.error.message}</Alert>;
  if (resumen.isPending) return <Esqueleto filas={6} />;

  const {
    consultorios,
    ingresoMensualRecurrente,
    porVencer,
    suspendidosOVencidos,
    uso,
    requierenAtencion,
  } = resumen.data;
  const datosDeLaGrafica = (serie.data ?? []).map((punto) => ({
    etiqueta: etiquetaDelMes(punto.mes),
    valor: punto.activos,
  }));

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex gap-[18px]">
        <Stat
          grande
          etiqueta="Consultorios activos"
          valor={consultorios.activos}
          detalle={`${consultorios.deDePago} de pago · ${consultorios.enPrueba} en prueba`}
        />
        <Stat
          grande
          etiqueta="Ingreso mensual recurrente"
          valor={formatearPesosCompactos(ingresoMensualRecurrente)}
          detalle="MXN, suscripciones vigentes"
        />
        <Stat
          grande
          etiqueta="Por vencer en 7 días"
          valor={porVencer.total}
          tono={porVencer.total > 0 ? 'aviso' : undefined}
          detalle={periodos(porVencer.enPrueba)}
        />
        <Stat
          grande
          etiqueta="Suspendidos o vencidos"
          valor={suspendidosOVencidos}
          tono={suspendidosOVencidos > 0 ? 'peligro' : undefined}
          detalle="sin acceso de escritura"
        />
      </div>

      <div className="flex gap-[18px]">
        <Card titulo="Consultorios activos por mes" className="flex-1">
          {serie.isError && <Alert>{serie.error.message}</Alert>}
          {serie.isPending && <Esqueleto filas={5} />}
          {serie.data && (
            <GraficaBarras
              datos={datosDeLaGrafica}
              descripcion={`Consultorios activos por mes: ${datosDeLaGrafica.map((d) => `${d.etiqueta} ${d.valor}`).join(', ')}`}
            />
          )}
        </Card>
        <Card titulo="Uso de la plataforma" className="w-[400px] shrink-0">
          <dl>
            <FilaDato etiqueta="Nutriólogos">{formatearCantidad(uso.nutriologos)}</FilaDato>
            <FilaDato etiqueta="Pacientes activos">
              {formatearCantidad(uso.pacientesActivos)}
            </FilaDato>
            <FilaDato etiqueta="Pacientes con app móvil">
              {formatearCantidad(uso.pacientesConAppMovil)}
            </FilaDato>
            <FilaDato etiqueta="Planes vigentes">{formatearCantidad(uso.planesVigentes)}</FilaDato>
            <FilaDato etiqueta="Citas esta semana">
              {formatearCantidad(uso.citasEstaSemana)}
            </FilaDato>
          </dl>
          <p className="mt-3 text-[13px] text-texto-suave">
            Solo cifras agregadas: el administrador no ve datos clínicos.
          </p>
        </Card>
      </div>

      <Card titulo="Requieren atención" className="!p-0">
        <div className="px-5 pt-[18px]">
          <h2 className="sr-only">Consultorios que requieren atención</h2>
        </div>
        {requierenAtencion.length === 0 ? (
          <p className="px-5 pb-5 text-texto-suave">
            Todo en orden: ningún consultorio requiere atención.
          </p>
        ) : (
          <>
            <TablaConsultorios filas={requierenAtencion} />
            {resumen.data.totalRequierenAtencion > FILAS_DE_ATENCION && (
              <div className="px-5 py-3 text-right">
                <Link
                  to="/admin/consultorios?atencion=1"
                  className="font-semibold text-primario hover:underline"
                >
                  Ver todos ({resumen.data.totalRequierenAtencion})
                </Link>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
