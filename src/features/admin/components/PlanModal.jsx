import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import { useCrearPlan, useEditarPlan } from '../hooks/useAdmin';

const ID_FORMULARIO = 'formulario-plan';
const MAXIMO_NOMBRE = 60;

const aTexto = (valor) => (valor === null || valor === undefined ? '' : String(valor));
const entero = (texto) => (texto.trim() === '' ? null : Number(texto));

/**
 * Crea o edita un plan del catálogo. Un máximo vacío significa ilimitado. Cambiar el precio no afecta a los periodos
 * ya creados.
 * @param {object} props
 * @param {object} [props.plan] Plan a editar; sin él, se crea uno nuevo (que queda activo).
 * @param {() => void} props.onGuardado
 * @param {() => void} props.onCerrar
 */
export default function PlanModal({ plan, onGuardado, onCerrar }) {
  const editando = Boolean(plan);
  const crear = useCrearPlan();
  const editar = useEditarPlan();
  const mutacion = editando ? editar : crear;
  const [nombre, setNombre] = useState(plan?.nombre ?? '');
  const [precio, setPrecio] = useState(aTexto(plan?.precioMensual));
  const [maxPacientes, setMaxPacientes] = useState(aTexto(plan?.maxPacientes));
  const [maxNutriologos, setMaxNutriologos] = useState(aTexto(plan?.maxNutriologos));
  const [activo, setActivo] = useState(plan?.activo ?? true);
  const [errores, setErrores] = useState({});

  const validar = () => {
    const nuevos = {};
    if (!nombre.trim()) nuevos.nombre = 'El nombre es obligatorio';
    else if (nombre.trim().length > MAXIMO_NOMBRE)
      nuevos.nombre = `El nombre no puede pasar de ${MAXIMO_NOMBRE} caracteres`;
    if (precio.trim() === '' || Number(precio) < 0)
      nuevos.precio = 'El precio no puede ser negativo';
    [
      ['maxPacientes', maxPacientes, 'El máximo de pacientes debe ser al menos 1'],
      ['maxNutriologos', maxNutriologos, 'El máximo de nutriólogos debe ser al menos 1'],
    ].forEach(([clave, texto, mensaje]) => {
      const numero = entero(texto);
      if (numero !== null && (!Number.isInteger(numero) || numero < 1)) nuevos[clave] = mensaje;
    });
    return nuevos;
  };

  const enviar = (evento) => {
    evento.preventDefault();
    const nuevos = validar();
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;
    const cuerpo = {
      nombre: nombre.trim(),
      precioMensual: Number(precio),
      maxPacientes: entero(maxPacientes),
      maxNutriologos: entero(maxNutriologos),
      ...(editando ? { activo } : {}),
    };
    if (editando) editar.mutate({ id: plan.id, plan: cuerpo }, { onSuccess: onGuardado });
    else crear.mutate(cuerpo, { onSuccess: onGuardado });
  };

  return (
    <Modal
      titulo={editando ? `Editar el plan ${plan.nombre}` : 'Nuevo plan'}
      subtitulo="Cambiar el precio no afecta a los periodos ya creados."
      onCerrar={onCerrar}
      acciones={
        <>
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" form={ID_FORMULARIO} cargando={mutacion.isPending}>
            {editando ? 'Guardar cambios' : 'Crear plan'}
          </Button>
        </>
      }
    >
      <form id={ID_FORMULARIO} onSubmit={enviar} noValidate>
        {mutacion.isError && <Alert className="mb-3">{mutacion.error.message}</Alert>}
        <div className="grid grid-cols-2 gap-x-4">
          <Input
            etiqueta="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            error={errores.nombre}
          />
          <Input
            etiqueta="Precio mensual (MXN)"
            type="number"
            step="0.01"
            min="0"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            error={errores.precio}
          />
          <Input
            etiqueta="Máximo de pacientes"
            type="number"
            min="1"
            value={maxPacientes}
            onChange={(e) => setMaxPacientes(e.target.value)}
            error={errores.maxPacientes}
            ayuda="Vacío = ilimitado"
          />
          <Input
            etiqueta="Máximo de nutriólogos"
            type="number"
            min="1"
            value={maxNutriologos}
            onChange={(e) => setMaxNutriologos(e.target.value)}
            error={errores.maxNutriologos}
            ayuda="Vacío = ilimitado"
          />
        </div>
        {editando && (
          <Checkbox
            etiqueta="Plan activo (se ofrece a los consultorios)"
            checked={activo}
            onChange={(e) => setActivo(e.target.checked)}
          />
        )}
      </form>
    </Modal>
  );
}
