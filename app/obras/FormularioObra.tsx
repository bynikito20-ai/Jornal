'use client';

import { useActionState } from 'react';
import type { EstadoFormularioObra } from './acciones';

type Opcion = { id: string; nombre: string };

type Accion = (
  estadoPrevio: EstadoFormularioObra,
  formData: FormData
) => Promise<EstadoFormularioObra>;

const estadoInicial: EstadoFormularioObra = {};

export default function FormularioObra({
  empresas,
  accion,
  inicial,
  id,
}: {
  empresas: Opcion[];
  accion: Accion;
  inicial?: EstadoFormularioObra['valores'];
  id?: string;
}) {
  const [estado, enviar, enviando] = useActionState(accion, estadoInicial);

  const v = estado.valores ?? inicial;
  const editando = Boolean(id);

  return (
    <form action={enviar} className="space-y-4">
      {editando && <input type="hidden" name="id" value={id} />}

      {estado.error && (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {estado.error}
        </p>
      )}

      <div>
        <label htmlFor="codigo" className="mb-1 block text-sm font-medium">
          Código
        </label>
        <input
          id="codigo"
          name="codigo"
          type="text"
          required
          placeholder="OB-2026-004"
          defaultValue={v?.codigo ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2 uppercase"
        />
      </div>

      <div>
        <label htmlFor="nombre" className="mb-1 block text-sm font-medium">
          Nombre de la obra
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
        <label htmlFor="cliente" className="mb-1 block text-sm font-medium">
          Cliente <span className="text-gray-400">(opcional)</span>
        </label>
        <input
          id="cliente"
          name="cliente"
          type="text"
          defaultValue={v?.cliente ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="direccion" className="mb-1 block text-sm font-medium">
          Dirección <span className="text-gray-400">(opcional)</span>
        </label>
        <input
          id="direccion"
          name="direccion"
          type="text"
          defaultValue={v?.direccion ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="fechaInicio" className="mb-1 block text-sm font-medium">
          Fecha de inicio
        </label>
        <input
          id="fechaInicio"
          name="fechaInicio"
          type="date"
          required
          defaultValue={v?.fechaInicio ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="notas" className="mb-1 block text-sm font-medium">
          Notas <span className="text-gray-400">(opcional)</span>
        </label>
        <textarea
          id="notas"
          name="notas"
          rows={3}
          defaultValue={v?.notas ?? ''}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-black px-4 py-2 text-white disabled:bg-gray-400"
      >
        {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear obra'}
      </button>
    </form>
  );
}