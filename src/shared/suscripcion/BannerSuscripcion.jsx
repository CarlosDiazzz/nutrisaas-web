import { Info, TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Button from '../components/ui/Button';

import { formatearDiaIso, RUTA_SUSCRIPCION } from './situaciones';
import { useSuscripcion } from './useSuscripcion';

// Colores por situación: la vencida lleva un fondo ámbar un poco más cálido (`#fbf3dc`) y no se puede cerrar.
const ESTILOS = {
  info: 'bg-info-fondo text-info-texto border-info-texto/20',
  aviso: 'bg-aviso-fondo text-aviso-texto border-alerta-aviso-borde',
  vencida: 'bg-[#fbf3dc] text-aviso-texto border-alerta-aviso-borde',
};

function textoDe(suscripcion) {
  const vence = formatearDiaIso(suscripcion.vence);
  switch (suscripcion.situacion) {
    case 'PRUEBA':
      return {
        estilo: 'info',
        icono: Info,
        clave: `Estás en tu periodo de prueba.`,
        resto: `Te quedan ${suscripcion.diasRestantes} días (hasta el ${vence}).`,
      };
    case 'PRUEBA_POR_VENCER':
      return {
        estilo: 'aviso',
        icono: TriangleAlert,
        clave: `Tu prueba termina el ${vence}.`,
        resto: 'Elige un plan para seguir registrando información.',
      };
    case 'POR_VENCER':
      return {
        estilo: 'aviso',
        icono: TriangleAlert,
        clave: `Tu suscripción vence el ${vence}.`,
        resto: 'Realiza tu pago para no perder la escritura.',
      };
    case 'VENCIDA':
      return {
        estilo: 'vencida',
        icono: TriangleAlert,
        clave: `Tu suscripción venció el ${vence}.`,
        resto:
          'Puedes consultar tu información, pero no registrar ni modificar datos hasta renovar.',
      };
    default:
      return null;
  }
}

// La situación que la persona ya cerró, en memoria: dura mientras no se recargue la página («por sesión»).
// No usa el almacenamiento del navegador: la regla de lint del proyecto lo prohíbe (el token también vive en memoria).
let situacionCerrada = null;

/** Solo para las pruebas: cada una parte sin banner cerrado. */
export function olvidarBannerCerrado() {
  situacionCerrada = null;
}

/**
 * Franja bajo la barra superior con la situación de la suscripción. No aparece con `AL_CORRIENTE`. Se puede cerrar
 * durante la sesión (y vuelve a aparecer si la situación cambia), salvo cuando está vencida.
 */
export default function BannerSuscripcion() {
  const { data: suscripcion } = useSuscripcion();
  const navigate = useNavigate();
  const [cerrado, setCerrado] = useState(situacionCerrada);

  const contenido = suscripcion ? textoDe(suscripcion) : null;
  if (!contenido) return null;
  const cerrable = suscripcion.situacion !== 'VENCIDA';
  if (cerrable && cerrado === suscripcion.situacion) return null;

  const Icono = contenido.icono;
  const cerrar = () => {
    situacionCerrada = suscripcion.situacion;
    setCerrado(suscripcion.situacion);
  };

  return (
    <div
      role="status"
      className={`flex shrink-0 items-center gap-3 border-b px-[26px] py-3.5 text-[13.5px] ${ESTILOS[contenido.estilo]}`}
    >
      <Icono size={18} aria-hidden="true" className="shrink-0" />
      <p className="flex-1">
        <strong>{contenido.clave}</strong> {contenido.resto}
      </p>
      <Button variante="secundario" onClick={() => navigate(RUTA_SUSCRIPCION)}>
        Ver mi suscripción
      </Button>
      {cerrable && (
        <button
          type="button"
          aria-label="Cerrar aviso"
          onClick={cerrar}
          className="cursor-pointer rounded p-1 hover:bg-black/5"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
