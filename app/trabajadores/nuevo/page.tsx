import { conectarBD } from "@/lib/mongodb";
import { Cargo } from "@/models/Cargo";
import { Empresa } from "@/models/Empresa";
import { crearTrabajador } from "../acciones";

export const dynamic = 'force-dynamic';

type Opcion = { _id: unknown; nombre: string};

export default async function PaginaNuevoTrabajador() {
    await conectarBD();

    const cargos = await Cargo.find({ activo: true })
        .sort({ orden: 1 })
        .lean<Opcion[]>();


    const empresas = await Empresa.find({ activo: true })
        .sort({ nombre: 1 })
        .lean<Opcion[]>();


    return(
        <main className="mx-auto max-w-xl p-8">
            <h1 className="mb-6 text-2xl font-bold">Nuevo Trabajador</h1>

            <form action={ crearTrabajador } className="space-y-4">
                <div>
                    <label htmlFor="nombre" className="mb-1 block text-sm font-medium">
                        Nombre
                    </label>

                    <input 
                        id="nombre"
                        name="nombre"
                        type="text"
                        required
                        className="w-full rounded border px-3 py-2"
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
                        className="w-full rounded border px-3 py-2"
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
                        className="w-full rounded border px-3 py-2 uppercase"
                        />
                    
                </div>

                <div>
                    <label htmlFor="cargoId" className="mb-1 block text-sm font-medium">
                        Cargo
                    </label>

                    <select 
                        id="cargoId"
                        name="cargoId"
                        required
                        className="w-full rounded border px-3 py-2"
                    >
                        <option value="">Elige un cargo</option>
                        {cargos.map((c) => (
                            <option key={String(c._id)} value={String(c._id)}>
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
                        className="w-full rounded border px-3 py-2"
                    >
                        <option value="">Elige una empresa</option>
                        {empresas.map((e) => (
                        <option key={String(e._id)} value={String(e._id)}>
                            {e.nombre}
                        </option>
                        ))}
                    </select>
                    </div>

                    <div>
                <label htmlFor="fechaAlta" className="mb-1 block text-sm font-medium">
                    Fecha de alta
                </label>
                {/* type="date" devuelve YYYY-MM-DD, justo el formato que guardamos */}
                <input
                    id="fechaAlta"
                    name="fechaAlta"
                    type="date"
                    required
                    className="w-full rounded border px-3 py-2"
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
                    className="w-full rounded border px-3 py-2"
                />
                </div>

                <button
                type="submit"
                className="rounded bg-black px-4 py-2 text-white"
                >
                Guardar
                </button>
            </form>
        </main>
    );
}