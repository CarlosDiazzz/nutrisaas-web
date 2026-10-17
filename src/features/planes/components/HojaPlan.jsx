/**
 * Vista previa en HTML con la misma estructura del PDF: hoja blanca de 612 px con sombra (no es un visor de PDF).
 * @param {object} props
 * @param {string} props.consultorio
 * @param {string} props.nutriologo
 * @param {string} props.fecha "16 de febrero de 2027".
 * @param {string} [props.paciente] Nulo en una plantilla.
 * @param {string} props.nombrePlan
 * @param {string} props.energia
 * @param {{encabezados: string[], filas: object[], dias: object[]}} props.contenido
 * @param {string} props.nota
 */
export default function HojaPlan({
  consultorio,
  nutriologo,
  fecha,
  paciente,
  nombrePlan,
  energia,
  contenido,
  nota,
}) {
  return (
    <article
      aria-label="Vista previa del plan"
      className="mx-auto w-[612px] max-w-full bg-superficie px-10 py-[34px] text-[12px] shadow-[0_6px_24px_rgba(0,0,0,.12)]"
    >
      <header className="mb-3 flex items-end justify-between border-b-2 border-primario pb-2">
        <div>
          <p className="text-[18px] font-bold text-primario">{consultorio}</p>
          <p className="text-texto-suave">{nutriologo}</p>
        </div>
        <div className="text-right">
          <p className="font-bold">Plan de alimentación</p>
          <p className="text-texto-suave">{fecha}</p>
        </div>
      </header>
      <div className="mb-2.5 flex justify-between gap-3">
        <p>
          <b>{paciente ? 'Paciente:' : 'Plantilla:'}</b> {paciente ?? nombrePlan}
        </p>
        <p>
          <b>Energía:</b> {energia}
        </p>
      </div>
      {paciente && <p className="mb-2.5 text-texto-suave">Plan: {nombrePlan}</p>}
      <table className="mb-3.5 w-full border-collapse text-[11px]">
        <thead>
          <tr>
            <th className="border border-borde bg-tabla-encabezado px-1.5 py-1 text-left">
              Equivalentes
            </th>
            {contenido.encabezados.map((encabezado) => (
              <th key={encabezado} className="border border-borde bg-tabla-encabezado px-1.5 py-1">
                {encabezado}
              </th>
            ))}
            <th className="border border-borde bg-tabla-encabezado px-1.5 py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {contenido.filas.map((fila) => (
            <tr key={fila.subgrupo}>
              <td className="border border-borde px-1.5 py-1 text-left">{fila.subgrupo}</td>
              {fila.celdas.map((celda, indice) => (
                <td
                  key={contenido.encabezados[indice]}
                  className="border border-borde px-1.5 py-1 text-center"
                >
                  {celda}
                </td>
              ))}
              <td className="border border-borde px-1.5 py-1 text-center font-bold">
                {fila.total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {contenido.dias.map((dia) => (
        <section key={dia.nombre} className="mb-2">
          <h3 className="mb-0.5 font-bold">Menú del {dia.nombre}</h3>
          {dia.tiempos.map((tiempo) => (
            <p key={tiempo.nombre} className="leading-[1.45]">
              <b className="text-texto-suave">{tiempo.nombre}:</b> {tiempo.alimentos}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-3 text-[10.5px] text-texto-suave">{nota}</p>
    </article>
  );
}
