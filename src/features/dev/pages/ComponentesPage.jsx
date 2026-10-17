import { Plus } from 'lucide-react';
import { useState } from 'react';

import Alert from '../../../shared/components/ui/Alert';
import Avatar from '../../../shared/components/ui/Avatar';
import Badge from '../../../shared/components/ui/Badge';
import Button from '../../../shared/components/ui/Button';
import Card from '../../../shared/components/ui/Card';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Esqueleto from '../../../shared/components/ui/Esqueleto';
import Input from '../../../shared/components/ui/Input';
import Modal from '../../../shared/components/ui/Modal';
import Paginacion from '../../../shared/components/ui/Paginacion';
import Select from '../../../shared/components/ui/Select';
import Spinner from '../../../shared/components/ui/Spinner';
import Stat from '../../../shared/components/ui/Stat';
import Table from '../../../shared/components/ui/Table';
import Tabs from '../../../shared/components/ui/Tabs';
import Textarea from '../../../shared/components/ui/Textarea';

const COLUMNAS = [
  { clave: 'hora', encabezado: 'Hora' },
  { clave: 'paciente', encabezado: 'Paciente' },
  {
    clave: 'estado',
    encabezado: 'Estado',
    render: (fila) => <Badge variante={fila.variante}>{fila.estado}</Badge>,
  },
];
const FILAS = [
  { id: 1, hora: '09:00', paciente: 'Ana López Ruiz', estado: 'Atendida', variante: 'ok' },
  { id: 2, hora: '10:00', paciente: 'Jorge Santiago Cruz', estado: 'Confirmada', variante: 'info' },
];
const PESTANAS = [
  { id: 'consultas', etiqueta: 'Consultas y mediciones' },
  { id: 'antecedentes', etiqueta: 'Antecedentes' },
];

function Seccion({ titulo, children }) {
  return (
    <Card titulo={titulo} className="mb-[18px]">
      {children}
    </Card>
  );
}

/** Catálogo de componentes compartidos. Solo existe en desarrollo (`/dev/componentes`). */
export default function ComponentesPage() {
  const [pestana, setPestana] = useState('consultas');
  const [pagina, setPagina] = useState(2);
  const [modalAbierto, setModalAbierto] = useState(false);

  return (
    <div>
      <Seccion titulo="Button">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button icono={Plus}>Primario</Button>
          <Button variante="secundario">Secundario</Button>
          <Button variante="peligro">Peligro</Button>
          <Button disabled>Deshabilitado</Button>
          <Button cargando>Cargando</Button>
          <Button grande>Grande (44 px)</Button>
        </div>
        <div className="mt-3">
          <Button bloque>Bloque</Button>
        </div>
      </Seccion>

      <Seccion titulo="Input, Select y Textarea">
        <div className="grid grid-cols-2 gap-x-3.5">
          <Input etiqueta="Normal" placeholder="Escribe aquí" />
          <Input etiqueta="Con ayuda" ayuda="Texto de ayuda gris" />
          <Input etiqueta="Con error" defaultValue="valor" error="Este campo es obligatorio" />
          <Input etiqueta="Solo lectura (calculado)" soloLectura defaultValue="24.5" />
          <Select etiqueta="Select" defaultValue="b">
            <option value="a">Opción A</option>
            <option value="b">Opción B</option>
          </Select>
          <Textarea etiqueta="Textarea" placeholder="Notas" />
        </div>
        <Checkbox
          etiqueta="Confirmo que el paciente aceptó el aviso de privacidad"
          defaultChecked
        />
        <Checkbox etiqueta="Casilla sin marcar" />
      </Seccion>

      <Seccion titulo="Badge y Alert">
        <div className="mb-3 flex gap-2">
          <Badge variante="ok">Atendida</Badge>
          <Badge variante="aviso">Programada</Badge>
          <Badge variante="info">Confirmada</Badge>
          <Badge variante="neutro">No asistió</Badge>
          <Badge variante="error">Cancelada</Badge>
        </div>
        <Alert className="mb-2.5">Correo o contraseña incorrectos.</Alert>
        <Alert variante="exito">Los cambios se guardaron.</Alert>
      </Seccion>

      <Seccion titulo="Stat, Avatar, Spinner y Esqueleto">
        <div className="mb-3 flex gap-[18px]">
          <Stat etiqueta="Citas de hoy" valor={6} />
          <Stat etiqueta="Pacientes activos" valor={48} />
        </div>
        <div className="mb-3 flex items-center gap-3">
          <Avatar nombre="Laura Méndez" />
          <Spinner />
        </div>
        <Esqueleto filas={3} />
      </Seccion>

      <Seccion titulo="Table, Tabs y Paginacion">
        <Tabs pestanas={PESTANAS} activa={pestana} onCambiar={setPestana} />
        <Table columnas={COLUMNAS} filas={FILAS} claveFila={(fila) => fila.id} />
        <Paginacion
          pagina={pagina}
          tamano={10}
          total={48}
          nombrePlural="pacientes"
          onCambiar={setPagina}
        />
        <div className="mt-4">
          <Table
            columnas={COLUMNAS}
            filas={[]}
            claveFila={(fila) => fila.id}
            textoVacio="Aún no hay consultas registradas"
          />
        </div>
      </Seccion>

      <Seccion titulo="Modal">
        <Button variante="secundario" onClick={() => setModalAbierto(true)}>
          Abrir modal
        </Button>
        {modalAbierto && (
          <Modal
            titulo="Nuevo paciente"
            subtitulo="Captura los datos básicos."
            onCerrar={() => setModalAbierto(false)}
            acciones={
              <>
                <Button variante="secundario" onClick={() => setModalAbierto(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setModalAbierto(false)}>Guardar</Button>
              </>
            }
          >
            <Input etiqueta="Nombre(s)" />
          </Modal>
        )}
      </Seccion>
    </div>
  );
}
