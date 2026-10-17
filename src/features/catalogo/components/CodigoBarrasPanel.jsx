import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Input from '../../../shared/components/ui/Input';
import { useProductoExterno } from '../hooks/useAlimentosExternos';

import ResultadosExternos from './ResultadosExternos';

const CODIGO_VALIDO = /^\d{8,14}$/;

/**
 * Consulta de un producto empacado en Open Food Facts por su código de barras.
 * @param {object} props
 * @param {(alimento: object) => void} props.onElegir
 */
export default function CodigoBarrasPanel({ onElegir }) {
  const [codigo, setCodigo] = useState('');
  const producto = useProductoExterno();
  const esValido = CODIGO_VALIDO.test(codigo.trim());

  return (
    <div>
      <form
        className="flex items-end gap-2.5"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (esValido) producto.mutate(codigo.trim());
        }}
      >
        <div className="flex-1">
          <Input
            etiqueta="Código de barras"
            ayuda="De 8 a 14 dígitos, tal como aparece bajo las barras del empaque."
            inputMode="numeric"
            value={codigo}
            onChange={(evento) => setCodigo(evento.target.value)}
          />
        </div>
        <Button
          type="submit"
          className="mb-[34px]"
          disabled={!esValido}
          cargando={producto.isPending}
        >
          Buscar producto
        </Button>
      </form>
      {producto.isError && <Alert className="mb-3">{producto.error.message}</Alert>}
      {producto.data && <ResultadosExternos resultados={[producto.data]} onElegir={onElegir} />}
      {producto.data && (
        <p className="mt-2 text-[12.5px] text-texto-suave">
          Datos: Open Food Facts (licencia ODbL)
        </p>
      )}
    </div>
  );
}
