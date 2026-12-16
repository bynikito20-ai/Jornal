import Link from 'next/link';
import { conectarBD } from '@/lib/mongodb';
import { Trabajador } from '@/models/Trabajador';
import { Cargo } from '@/models/Cargo';
import { Empresa } from '@/models/Empresa';
import { aFechaEspanola } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

type TrabajadorLean = {
  _id: unknown;
  nombre: string;
  apellidos: string;
  dni: string;
  fechaAlta: string;
  fechaBaja: string | null;
  cargoId: { nombre: string } | null;
  empresaId: { nombre: string } | null;
};

export default async function PaginaTrabajadores({
  searchParams,
}: {
  searchParams: Promise<{ baja?: string }>;
}) {
  // Los parametros de la URL (?baja=1) llegan como promesa, igual
  // que los de la ruta.
  const { baja } = await searchParams;
  const verBajas = baja === '1';

  await conectarBD();

  // Necesario para que populate encuentre los modelos registrados.
  void Cargo;
  void Empresa;

  const docs = await Trabajador.find({ activo: !verBajas })
    .populate('cargoId', 'nombre')
    .populate('empresaId', 'nombre')
    .sort({ apellidos: 1 })
    .lean<TrabajadorLean[]>();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Trabajadores</h1>
          <p className="text-sm text-gray-500">
            {docs.length} {verBajas ? 'de baja' : 'activos'} ·{' '}
            <Link
              href={verBajas ? '/trabajadores' : '/trabajadores?baja=1'}
              className="text-blue-600 hover:underline"
            >
              {verBajas ? 'ver activos' : 'ver bajas'}
            </Link>
          </p>
        </div>

        <Link
          href="/trabajadores/nuevo"
          className="rounded bg-black px-4 py-2 text-sm font-medium text-white"
        >
          Nuevo trabajador
        </Link>
      </div>

      {docs.length === 0 ? (
        <p className="rounded border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
          {verBajas ? 'No hay trabajadores de baja.' : 'Todavía no hay trabajadores.'}
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-gray-500">
              <th className="py-2 pr-4">Nombre</th>
              <th className="py-2 pr-4">Cargo</th>
              <th className="py-2 pr-4">Empresa</th>
              <th className="py-2 pr-4">DNI</th>
              <th className="py-2 pr-4">{verBajas ? 'Baja' : 'Alta'}</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {docs.map((t) => (
              <tr key={String(t._id)} className="border-b">
                <td className="py-3 pr-4 whitespace-nowrap">
                  {t.apellidos}, {t.nombre}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-gray-500">
                  {t.cargoId?.nombre ?? '—'}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-gray-500">
                  {t.empresaId?.nombre ?? '—'}
                </td>
                <td className="py-3 pr-4 font-mono text-xs">{t.dni}</td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  {aFechaEspanola(verBajas ? t.fechaBaja ?? '' : t.fechaAlta)}
                </td>
                <td className="py-3 text-right">
                  <Link
                    href={`/trabajadores/${String(t._id)}`}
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