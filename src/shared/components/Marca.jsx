/**
 * Logotipo de NutriSaaS: cuadro con "N" y el nombre.
 * @param {object} props
 * @param {'claro'|'oscuro'} [props.tema] "claro" = texto blanco (sobre fondos oscuros); "oscuro" = texto verde lateral.
 * @param {'normal'|'grande'} [props.tamano]
 */
export default function Marca({ tema = 'oscuro', tamano = 'normal' }) {
  const esGrande = tamano === 'grande';
  return (
    <div
      className={`flex items-center gap-2.5 font-bold ${tema === 'claro' ? 'text-white' : 'text-lateral'} ${esGrande ? 'text-[26px]' : 'text-[22px]'}`}
    >
      <div
        className={`grid place-items-center rounded-[9px] bg-gradient-to-br from-avatar to-primario font-extrabold text-white ${esGrande ? 'h-[46px] w-[46px] text-[22px]' : 'h-[34px] w-[34px]'}`}
      >
        N
      </div>
      NutriSaaS
    </div>
  );
}
