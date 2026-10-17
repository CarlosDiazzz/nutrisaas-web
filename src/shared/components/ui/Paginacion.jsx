const VECINOS = 1;

/** Números de página a mostrar, con `null` donde van los puntos suspensivos. */
export function paginasVisibles(actual, total) {
  const paginas = [];
  for (let numero = 1; numero <= total; numero += 1) {
    const esExtremo = numero === 1 || numero === total;
    if (esExtremo || Math.abs(numero - actual) <= VECINOS) paginas.push(numero);
    else if (paginas[paginas.length - 1] !== null) paginas.push(null);
  }
  return paginas;
}

const clasesBoton = (activa) =>
  `h-8 min-w-8 cursor-pointer rounded-lg border px-2 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${activa ? 'border-primario bg-primario text-white' : 'border-borde bg-superficie text-texto'}`;

/**
 * "Mostrando X–Y de Z pacientes" + `‹ 1 2 3 … ›`.
 * @param {object} props
 * @param {number} props.pagina Página actual, empezando en 1.
 * @param {number} props.tamano Elementos por página.
 * @param {number} props.total Total de elementos.
 * @param {string} props.nombrePlural Por ejemplo "pacientes".
 * @param {(pagina: number) => void} props.onCambiar
 * @param {number} [props.cantidadEnPagina] Elementos que realmente trae la página (por defecto, `tamano`).
 * @param {boolean} [props.conResumen] Muestra "Mostrando X–Y de Z" (por defecto sí).
 * @param {string} [props.className] Clases de separación del contenedor.
 */
export default function Paginacion({
  pagina,
  tamano,
  total,
  nombrePlural,
  onCambiar,
  cantidadEnPagina,
  conResumen = true,
  className = 'mt-3.5',
}) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamano));
  const desde = total === 0 ? 0 : (pagina - 1) * tamano + 1;
  const hasta = Math.min(desde + (cantidadEnPagina ?? tamano) - 1, total);

  return (
    <div className={`flex items-center justify-between ${className}`}>
      {conResumen && (
        <span className="text-texto-suave">
          Mostrando {desde}–{hasta} de {total} {nombrePlural}
        </span>
      )}
      <nav aria-label="Paginación" className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={pagina <= 1}
          onClick={() => onCambiar(pagina - 1)}
          className={clasesBoton(false)}
        >
          ‹
        </button>
        {paginasVisibles(pagina, totalPaginas).map((numero, indice) =>
          numero === null ? (
            <span key={`puntos-${indice}`} className="px-1 text-texto-suave">
              …
            </span>
          ) : (
            <button
              key={numero}
              type="button"
              aria-current={numero === pagina ? 'page' : undefined}
              onClick={() => onCambiar(numero)}
              className={clasesBoton(numero === pagina)}
            >
              {numero}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Página siguiente"
          disabled={pagina >= totalPaginas}
          onClick={() => onCambiar(pagina + 1)}
          className={clasesBoton(false)}
        >
          ›
        </button>
      </nav>
    </div>
  );
}
