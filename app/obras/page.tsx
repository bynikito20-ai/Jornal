import Link from 'next/link';
import { conectarBD } from '@/lib/mongodb';
import { Obra } from '@/models/Obra';
import { Empresa } from '@/models/Empresa';
import { aFechaEspanola } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

type ObraLean = {
  _id: unknown;
  codigo: string;
  nombre: string;
  cliente?: string;
  estado: 'activa' | 'finalizada';
  fechaInicio: string;
  fechaFin: string | null;
  empresaId: { nombre: string } | null;
};

export default async function PaginaObras({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const verFinalizadas = estado === 'finalizadas';

  await conectarBD();
  void Empresa;

  const docs = await Obra.find({
    estado: verFinalizadas ? 'finalizada' : 'activa',
  })
    .populate('empresaId', 'nombre')
    .sort({ nombre: 1 })
    .lean<ObraLean[]>();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Obras</h1>
          <p className="text-sm text-gray-500">
            {docs.length} {verFinalizadas ? 'finalizadas' : 'activas'} ·{' '}
            <Link
              href={verFinalizadas ? '/obras' : '/obras?estado=finalizadas'}
              className="text-blue-600 hover:underline"
            >
              {verFinalizadas ? 'ver activas' : 'ver finalizadas'}
            </Link>
          </p>
        </div>

        <Link
          href="/obras/nueva"
          className="rounded bg-black px-4 py-2 text-sm font-medium text-white"
        >
          Nueva obra
        </Link>
      </div>

      {docs.length === 0 ? (
        <p className="rounded border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
          {verFinalizadas ? 'No hay obras finalizadas.' : 'No hay obras activas.'}
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Código</th>
              <th className="py-2 pr-4">Obra</th>
              <th className="py-2 pr-4">Empresa</th>
              <th className="py-2 pr-4">Cliente</th>
              <th className="py-2 pr-4">Inicio</th>
              {verFinalizadas && <th className="py-2 pr-4">Fin</th>}
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {docs.map((o) => (
              <tr key={String(o._id)} className="border-b">
                <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap">{o.codigo}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{o.nombre}</td>
                <td className="py-3 pr-4 whitespace-nowrap text-gray-500">
                  {o.empresaId?.nombre ?? '—'}
                </td>
                <td className="py-3 pr-4 text-gray-500">{o.cliente ?? '—'}</td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  {aFechaEspanola(o.fechaInicio)}
                </td>
                {verFinalizadas && (
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {aFechaEspanola(o.fechaFin ?? '')}
                  </td>
                )}
                <td className="py-3 text-right">
                  <Link
                    href={`/obras/${String(o._id)}`}
                    className="text-blue-600 hover:underline"
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}