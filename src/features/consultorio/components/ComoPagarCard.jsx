import Alert from '../../../shared/components/ui/Alert';
import Card from '../../../shared/components/ui/Card';

// Termina en una letra o número: el punto de la frase que sigue al correo no es parte de él.
const CORREO = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;

/** El texto viene de la configuración del servidor; los correos se resaltan en negritas. */
function conCorreosResaltados(texto) {
  return texto
    .split(CORREO)
    .map((trozo, indice) => (CORREO.test(trozo) ? <strong key={indice}>{trozo}</strong> : trozo));
}

/**
 * «¿Cómo pagar?»: instrucciones de pago de la configuración y la nota del pago en línea.
 * @param {object} props
 * @param {string} props.instrucciones
 */
export default function ComoPagarCard({ instrucciones }) {
  return (
    <Card titulo="¿Cómo pagar?" className="w-[400px] shrink-0">
      <p className="mb-3.5 text-[14.5px] leading-relaxed">{conCorreosResaltados(instrucciones)}</p>
      <Alert variante="aviso">
        El pago en línea con tarjeta se agregará en una versión posterior.
      </Alert>
    </Card>
  );
}
