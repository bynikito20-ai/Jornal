import { notFound } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import { conectarBD } from '@/lib/mongodb';
import { Obra } from '@/models/Obra';
import { Empresa } from '@/models/Empresa';
import { aFechaEspanola } from '@/lib/fechas';
import FormularioObra from '../FormularioObra';
import { actualizarObra, finalizarObra, reabrirObra } from '../acciones';

export const dynamic = 'force-dynamic';

type Doc = { _id: unknown; nombre: string };

type ObraDoc = {
  _id: unknown;
  codigo: string;
  nombre: string;
  empresaId: unknown;
  cliente?: string;
  direccion?: string;
  estado: 'activa' | 'finalizada';
  fechaInicio: string;
  fechaFin: string | null;
  notas?: string;
};

export default async function PaginaEditarObra({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isValidObjectId(id)) notFound();

  await conectarBD();

  const o = await Obra.findById(id).lean<ObraDoc | null>();
  if (!o) notFound();

  const empresas = (await Empresa.find({ activo: true }).sort({ nombre: 1 }).lean<Doc[]>())
    .map((e) => ({ id: String(e._id), nombre: e.nombre }));

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-1 text-2xl font-bold">Editar obra</h1>
      <p className="mb-6 text-sm text-gray-500">
        {o.codigo} · {o.nombre}
      </p>

      <FormularioObra
        empresas={empresas}
        accion={actualizarObra}
        id={String(o._id)}
        inicial={{
          codigo:      o.codigo,
          nombre:      o.nombre,
          empresaId:   String(o.empresaId),
          cliente:     o.cliente ?? '',
          direccion:   o.direccion ?? '',
          fechaInicio: o.fechaInicio,
          notas:       o.notas ?? '',
        }}
      />

      {/* Fuera del formulario principal: un <form> no puede
          contener otro */}
      <div className="mt-10 border-t pt-6">
        {o.estado === 'activa' ? (
          <form action={finalizarObra}>
            <input type="hidden" name="id" value={String(o._id)} />
            <p className="mb-2 text-sm text-gray-500">
              Finalizar la obra conserva todo su histórico. No se borra nada.
            </p>
            <button
              type="submit"
              className="rounded border border-gray-400 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Marcar como finalizada
            </button>
          </form>
        ) : (
          <form action={reabrirObra}>
            <input type="hidden" name="id" value={String(o._id)} />
            <p className="mb-2 text-sm text-gray-500">
              Finalizada el {aFechaEspanola(o.fechaFin ?? '')}.
            </p>
            <button
              type="submit"
              className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Reabrir obra
            </button>
          </form>
        )}
      </div>
    </main>
  );
}