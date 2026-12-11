'use client';

import { useActionState } from 'react';
import { crearTrabajador, type EstadoFormulario } from '../acciones';

type Opcion = { id: string; nombre: string };

const estadoInicial: EstadoFormulario = {};

export default function FormularioTrabajador({
  cargos,
  empresas,
}: {
  cargos: Opcion[];
  empresas: Opcion[];
}) {
  // estado   → lo que devolvio la accion la ultima vez (error y valores)
  // accion   → la version de la accion que va en el <form>
  // enviando → true mientras se esta guardando
  const [estado, accion, enviando] = useActionState(crearTrabajador, estadoInicial);

  return (
    <form action={accion} className="space-y-4">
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
          defaultValue={estado.valores?.nombre ?? ''}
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
          defaultValue={estado.valores?.apellidos ?? ''}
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
          defaultValue={estado.valores?.dni ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2 uppercase"
        />
      </div>

      <div>
        <label htmlFor="cargoId" className="mb-1 block text-sm font-medium">
          Cargo
        </label>
        {/* El key obliga a React a montar un select nuevo cuando cambia
            el valor, que es la unica forma de que se aplique defaultValue */}
        <select
          id="cargoId"
          name="cargoId"
          required
          key={estado.valores?.cargoId ?? 'vacio'}
          defaultValue={estado.valores?.cargoId ?? ''}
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
          key={estado.valores?.empresaId ?? 'vacio'}
          defaultValue={estado.valores?.empresaId ?? ''}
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
        {/* type="date" devuelve YYYY-MM-DD, el mismo formato que guardamos */}
        <input
          id="fechaAlta"
          name="fechaAlta"
          type="date"
          required
          defaultValue={estado.valores?.fechaAlta ?? ''}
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
          defaultValue={estado.valores?.telefono ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-black px-4 py-2 text-white disabled:bg-gray-400"
      >
        {enviando ? 'Guardando…' : 'Guardar'}
      </button>
    </form>
  );
}