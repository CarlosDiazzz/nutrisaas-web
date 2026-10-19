import { escalarSerie, puntosVisibles } from '../utils/progreso';

const ANCHO = 900;
const ALTO = 330;
const AREA = { ancho: ANCHO, alto: ALTO, izquierda: 66, derecha: 18, arriba: 14, abajo: 38 };
const RADIO_CONSULTA = 6.5;
const RADIO_REGISTRO = 4.8;

/**
 * Gráfica de línea del peso: consultas en `lateral` (más grandes) y registros del paciente en `avatar`.
 * Es un SVG propio con los colores del sistema de diseño; la tabla de debajo trae los mismos datos.
 * @param {object} props
 * @param {object[]} props.puntos Serie completa; los puntos ocultos no se dibujan.
 */
export default function GraficaPeso({ puntos }) {
  const visibles = puntosVisibles(puntos);
  const { puntos: dibujados, marcasY, etiquetasX } = escalarSerie(visibles, AREA);
  const linea = dibujados.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      role="img"
      aria-label={`Gráfica del peso con ${visibles.length} puntos`}
      className="h-auto w-full"
    >
      {marcasY.map((marca) => (
        <g key={marca.valor}>
          <line
            x1={AREA.izquierda}
            x2={ANCHO - AREA.derecha}
            y1={marca.y}
            y2={marca.y}
            className="stroke-tabla-linea"
          />
          <text
            x={AREA.izquierda - 10}
            y={marca.y + 4}
            textAnchor="end"
            className="fill-texto-suave text-[16px]"
          >
            {marca.valor} kg
          </text>
        </g>
      ))}
      {etiquetasX.map((etiqueta) => (
        <text
          key={etiqueta.texto}
          x={etiqueta.x}
          y={ALTO - 10}
          textAnchor="middle"
          className="fill-texto-suave text-[16px]"
        >
          {etiqueta.texto}
        </text>
      ))}
      <polyline points={linea} fill="none" strokeWidth="2.4" className="stroke-primario" />
      {dibujados.map((p) => (
        <circle
          key={`${p.fecha}-${p.origen}`}
          data-origen={p.origen}
          cx={p.x}
          cy={p.y}
          r={p.origen === 'CONSULTA' ? RADIO_CONSULTA : RADIO_REGISTRO}
          strokeWidth="1.5"
          className={
            p.origen === 'CONSULTA'
              ? 'fill-lateral stroke-superficie'
              : 'fill-avatar stroke-superficie'
          }
        />
      ))}
    </svg>
  );
}
