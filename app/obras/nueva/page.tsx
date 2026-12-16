import { conectarBD } from '@/lib/mongodb';
import { Empresa } from '@/models/Empresa';
import FormularioObra from '../FormularioObra';
import { crearObra } from '../acciones';

export const dynamic = 'force-dynamic';

type Doc = { _id: unknown; nombre: string };

export default async function PaginaNuevaObra() {
  await conectarBD();

  const empresas = (await Empresa.find({ activo: true }).sort({ nombre: 1 }).lean<Doc[]>())
    .map((e) => ({ id: String(e._id), nombre: e.nombre }));

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Nueva obra</h1>
      <FormularioObra empresas={empresas} accion={crearObra} />
    </main>
  );
}