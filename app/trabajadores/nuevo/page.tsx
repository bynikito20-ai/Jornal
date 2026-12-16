import { conectarBD } from '@/lib/mongodb';
import { Cargo } from '@/models/Cargo';
import { Empresa } from '@/models/Empresa';
import FormularioTrabajador from '../FormularioTrabajador';
import { crearTrabajador } from '../acciones';

export const dynamic = 'force-dynamic';

type Doc = { _id: unknown; nombre: string };

export default async function PaginaNuevoTrabajador() {
  await conectarBD();

  // Los ObjectId no se pueden mandar al navegador tal cual:
  // se convierten a texto antes de pasarlos al formulario.
  const cargos = (await Cargo.find({ activo: true }).sort({ orden: 1 }).lean<Doc[]>())
    .map((c) => ({ id: String(c._id), nombre: c.nombre }));

  const empresas = (await Empresa.find({ activo: true }).sort({ nombre: 1 }).lean<Doc[]>())
    .map((e) => ({ id: String(e._id), nombre: e.nombre }));

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Nuevo trabajador</h1>
      <FormularioTrabajador
        cargos={cargos}
        empresas={empresas}
        accion={crearTrabajador}
      />
    </main>
  );
}