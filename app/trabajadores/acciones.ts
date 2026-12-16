'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import { conectarBD } from '@/lib/mongodb';
import { Trabajador } from '@/models/Trabajador';
import { esDniValido, normalizarDni } from '@/lib/dni';
import { hoyISO } from '@/lib/fechas';

/* ============================================================
   ACCIONES DE TRABAJADORES
   Funciones que se ejecutan en el servidor y reciben los datos
   de un formulario. Crear y actualizar comparten la lectura y
   la validacion, que estan sacadas a leerFormulario().
   ============================================================ */

export type EstadoFormulario = {
  error?: string;
  valores?: {
    nombre: string;
    apellidos: string;
    dni: string;
    cargoId: string;
    empresaId: string;
    fechaAlta: string;
    telefono: string;
  };
};

// Los valores tal como los necesita el formulario (telefono siempre texto).
type Valores = NonNullable<EstadoFormulario['valores']>;

// Los datos tal como los necesita Mongoose (telefono puede no estar).
type DatosTrabajador = {
  nombre: string;
  apellidos: string;
  dni: string;
  cargoId: string;
  empresaId: string;
  fechaAlta: string;
  telefono?: string;
};

// Resultado de leer el formulario: o salio bien, o hay que devolver
// un error. El campo `ok` es lo que permite a TypeScript saber cual
// de los dos ha llegado (union discriminada).
type Lectura =
  | { ok: true; datos: DatosTrabajador; valores: Valores }
  | { ok: false; respuesta: EstadoFormulario };

/* ------------------------------------------------------------
   Lectura y validacion, comun a crear y actualizar
   ------------------------------------------------------------ */
function leerFormulario(formData: FormData): Lectura {
  const datos: DatosTrabajador = {
    nombre:    String(formData.get('nombre')).trim(),
    apellidos: String(formData.get('apellidos')).trim(),
    dni:       normalizarDni(String(formData.get('dni'))),
    cargoId:   String(formData.get('cargoId')),
    empresaId: String(formData.get('empresaId')),
    fechaAlta: String(formData.get('fechaAlta')),
    telefono:  String(formData.get('telefono') ?? '').trim() || undefined,
  };

  const valores: Valores = {
    nombre:    datos.nombre,
    apellidos: datos.apellidos,
    dni:       datos.dni,
    cargoId:   datos.cargoId,
    empresaId: datos.empresaId,
    fechaAlta: datos.fechaAlta,
    telefono:  datos.telefono ?? '',
  };

  // Validar antes de tocar la base de datos: si el DNI esta mal,
  // no hace falta ni abrir la conexion.
  if (!esDniValido(datos.dni)) {
    return {
      ok: false,
      respuesta: {
        error: 'El DNI o NIE no es válido. Revisa el número y la letra.',
        valores,
      },
    };
  }

  return { ok: true, datos, valores };
}

/* ------------------------------------------------------------
   Traduce un error de Mongoose a un mensaje para el usuario
   ------------------------------------------------------------ */
function mensajeDeError(error: unknown, dni: string): string {
  // El detalle completo al registro del servidor, solo para mi.
  console.error('Error al guardar trabajador:', error);

  // 11000 = clave duplicada. Aqui solo puede ser el DNI,
  // que es el unico campo unique del modelo.
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 11000
  ) {
    return `Ya existe un trabajador con el DNI ${dni}.`;
  }

  if (error instanceof Error && error.name === 'ValidationError') {
    return 'Hay datos incorrectos. Revisa el formulario.';
  }

  return 'No se pudo guardar. Inténtalo de nuevo.';
}

/* ------------------------------------------------------------
   CREAR
   ------------------------------------------------------------ */
export async function crearTrabajador(
  _estadoPrevio: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const leido = leerFormulario(formData);
  if (!leido.ok) return leido.respuesta;

  const { datos, valores } = leido;

  try {
    await conectarBD();
    await Trabajador.create(datos);
  } catch (error) {
    return { error: mensajeDeError(error, datos.dni), valores };
  }

  // IMPORTANTE: redirect() va FUERA del try.
  // Funciona lanzando una excepcion internamente; dentro del try,
  // el catch la atraparia y el usuario veria un error justo
  // despues de haber guardado bien.
  revalidatePath('/trabajadores');
  redirect('/trabajadores');
}

/* ------------------------------------------------------------
   ACTUALIZAR
   ------------------------------------------------------------ */
export async function actualizarTrabajador(
  _estadoPrevio: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const id = String(formData.get('id'));

  const leido = leerFormulario(formData);
  if (!leido.ok) return leido.respuesta;

  const { datos, valores } = leido;

  // Si el id viene mal, Mongoose lanza un CastError feo.
  // Mejor comprobarlo antes y devolver un mensaje normal.
  if (!isValidObjectId(id)) {
    return { error: 'Trabajador no encontrado.', valores };
  }

  try {
    await conectarBD();

    // runValidators: true es IMPRESCINDIBLE.
    // Por defecto findByIdAndUpdate NO aplica las reglas del schema:
    // se saltaria el formato de fecha, los required... todo.
    const actualizado = await Trabajador.findByIdAndUpdate(id, datos, {
      runValidators: true,
    });

    if (!actualizado) {
      return { error: 'Trabajador no encontrado.', valores };
    }
  } catch (error) {
    return { error: mensajeDeError(error, datos.dni), valores };
  }

  revalidatePath('/trabajadores');
  redirect('/trabajadores');
}

/* ------------------------------------------------------------
   DAR DE BAJA (borrado logico)
   Nunca se borra un trabajador: se marca inactivo y se anota
   la fecha. Si se borrara, los partes y los informes de meses
   anteriores se quedarian sin a quien apuntar.
   ------------------------------------------------------------ */
export async function darDeBaja(formData: FormData) {
  const id = String(formData.get('id'));
  if (!isValidObjectId(id)) return;

  await conectarBD();
  await Trabajador.findByIdAndUpdate(
    id,
    { activo: false, fechaBaja: hoyISO() },
    { runValidators: true }
  );

  revalidatePath('/trabajadores');
  redirect('/trabajadores');
}

/* ------------------------------------------------------------
   REACTIVAR
   ------------------------------------------------------------ */
export async function reactivar(formData: FormData) {
  const id = String(formData.get('id'));
  if (!isValidObjectId(id)) return;

  await conectarBD();
  await Trabajador.findByIdAndUpdate(
    id,
    { activo: true, fechaBaja: null },
    { runValidators: true }
  );

  revalidatePath('/trabajadores');
  redirect('/trabajadores');
}