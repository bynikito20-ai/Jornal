'use client';

import { useActionState } from 'react';
import type { EstadoFormulario } from './acciones';

type Opcion = { id: string; nombre: string };

// La forma de una Server Action de formulario.
type Accion = (
  estadoPrevio: EstadoFormulario,
  formData: FormData
) => Promise<EstadoFormulario>;

const estadoInicial: EstadoFormulario = {};

export default function FormularioTrabajador({
  cargos,
  empresas,
  accion,
  inicial,
  id,
}: {
  cargos: Opcion[];
  empresas: Opcion[];
  accion: Accion;
  inicial?: EstadoFormulario['valores'];   // valores al editar
  id?: string;                              // solo al editar
}) {
  const [estado, enviar, enviando] = useActionState(accion, estadoInicial);

  // Que valores se pintan:
  // 1. Si acaba de fallar un envio, lo que el usuario escribio.
  // 2. Si no, lo que venga de la base de datos (al editar).
  // 3. Si no hay nada, vacio (al crear).
  const v = estado.valores ?? inicial;

  const editando = Boolean(id);

  return (
    <form action={enviar} className="space-y-4">
      {/* Al editar, el id viaja escondido junto al resto de campos */}
      {editando && <input type="hidden" name="id" value={id} />}

      {estado.error && (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {estado.error}
        </p>
      )}

      <div>
        <label htmlFor="nombre" className="mb-1 block text-sm font-medium">
          Nombre
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          required
          defaultValue={v?.nombre ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="apellidos" className="mb-1 block text-sm font-medium">
          Apellidos
        </label>
        <input
          id="apellidos"
          name="apellidos"
          type="text"
          required
          defaultValue={v?.apellidos ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="dni" className="mb-1 block text-sm font-medium">
          DNI
        </label>
        <input
          id="dni"
          name="dni"
          type="text"
          required
          defaultValue={v?.dni ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2 uppercase"
        />
      </div>

      <div>
        <label htmlFor="cargoId" className="mb-1 block text-sm font-medium">
          Cargo
        </label>
        {/* El key obliga a montar un select nuevo cuando cambia el
            valor, que es la unica forma de que se aplique defaultValue */}
        <select
          id="cargoId"
          name="cargoId"
          required
          key={v?.cargoId ?? 'vacio'}
          defaultValue={v?.cargoId ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        >
          <option value="">Elige un cargo</option>
          {cargos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="empresaId" className="mb-1 block text-sm font-medium">
          Empresa
        </label>
        <select
          id="empresaId"
          name="empresaId"
          required
          key={v?.empresaId ?? 'vacio'}
          defaultValue={v?.empresaId ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        >
          <option value="">Elige una empresa</option>
          {empresas.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="fechaAlta" className="mb-1 block text-sm font-medium">
          Fecha de alta
        </label>
        <input
          id="fechaAlta"
          name="fechaAlta"
          type="date"
          required
          defaultValue={v?.fechaAlta ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="telefono" className="mb-1 block text-sm font-medium">
          Teléfono <span className="text-gray-400">(opcional)</span>
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          defaultValue={v?.telefono ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-black px-4 py-2 text-white disabled:bg-gray-400"
      >
        {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear trabajador'}
      </button>
    </form>
  );
}