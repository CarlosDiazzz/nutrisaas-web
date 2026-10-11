import Card from './ui/Card';

/**
 * Marcador temporal para secciones que se construirán en otras historias.
 * @param {object} props
 * @param {string} props.titulo Nombre de la sección.
 */
export default function EnConstruccion({ titulo }) {
  return (
    <Card titulo={titulo}>
      <p className="text-center text-texto-suave">Esta sección estará disponible próximamente.</p>
    </Card>
  );
}
