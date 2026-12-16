import { notFound } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import { conectarBD } from '@/lib/mongodb';
import { Trabajador } from '@/models/Trabajador';
import { Cargo } from '@/models/Cargo';
import { Empresa } from '@/models/Empresa';
import FormularioTrabajador from '../FormularioTrabajador';
import { actualizarTrabajador, darDeBaja, reactivar } from '../acciones';
import { aFechaEspanola } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

type Doc = { _id: unknown; nombre: string };

type TrabajadorDoc = {
  _id: unknown;
  nombre: string;
  apellidos: string;
  dni: string;
  cargoId: unknown;
  empresaId: unknown;
  fechaAlta: string;
  fechaBaja: string | null;
  activo: boolean;
  telefono?: string;
};

export default async function PaginaEditarTrabajador({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // En Next 15+ los parametros de la ruta llegan como promesa.
  const { id } = await params;

  // Si el id no tiene forma de ObjectId, ni preguntamos a Mongo.
  if (!isValidObjectId(id)) notFound();

  await conectarBD();

  const t = await Trabajador.findById(id).lean<TrabajadorDoc | null>();
  if (!t) notFound();

  const cargos = (await Cargo.find({ activo: true }).sort({ orden: 1 }).lean<Doc[]>())
    .map((c) => ({ id: String(c._id), nombre: c.nombre }));

  const empresas = (await Empresa.find({ activo: true }).sort({ nombre: 1 }).lean<Doc[]>())
    .map((e) => ({ id: String(e._id), nombre: e.nombre }));

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-1 text-2xl font-bold">Editar trabajador</h1>
      <p className="mb-6 text-sm text-gray-500">
        {t.apellidos}, {t.nombre}
      </p>

      <FormularioTrabajador
        cargos={cargos}
        empresas={empresas}
        accion={actualizarTrabajador}
        id={String(t._id)}
        inicial={{
          nombre:    t.nombre,
          apellidos: t.apellidos,
          dni:       t.dni,
          cargoId:   String(t.cargoId),
          empresaId: String(t.empresaId),
          fechaAlta: t.fechaAlta,
          telefono:  t.telefono ?? '',
        }}
      />

        {/* Un <form> no puede ir dentro de otro, por eso esto va
          despues del formulario principal y no dentro */}
      <div className="mt-10 border-t pt-6">
        {t.activo ? (
          <form action={darDeBaja}>
            <input type="hidden" name="id" value={String(t._id)} />
            <p className="mb-2 text-sm text-gray-500">
              Dar de baja conserva todo su histórico. No se borra nada.
            </p>
            <button
              type="submit"
              className="rounded border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
            >
              Dar de baja
            </button>
          </form>
        ) : (
          <form action={reactivar}>
            <input type="hidden" name="id" value={String(t._id)} />
            <p className="mb-2 text-sm text-gray-500">
              De baja desde el {aFechaEspanola(t.fechaBaja ?? '')}.
            </p>
            <button
              type="submit"
              className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Reactivar
            </button>
          </form>
        )}
      </div>
    </main>
  );
}