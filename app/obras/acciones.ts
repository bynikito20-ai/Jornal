'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import { conectarBD } from '@/lib/mongodb';
import { Obra } from '@/models/Obra';
import { hoyISO } from '@/lib/fechas';

export type EstadoFormularioObra = {
  error?: string;
  valores?: {
    codigo: string;
    nombre: string;
    empresaId: string;
    cliente: string;
    direccion: string;
    fechaInicio: string;
    notas: string;
  };
};

type Valores = NonNullable<EstadoFormularioObra['valores']>;

type DatosObra = {
  codigo: string;
  nombre: string;
  empresaId: string;
  cliente?: string;
  direccion?: string;
  fechaInicio: string;
  notas?: string;
};

type Lectura =
  | { ok: true; datos: DatosObra; valores: Valores }
  | { ok: false; respuesta: EstadoFormularioObra };

function leerFormulario(formData: FormData): Lectura {
  const texto = (campo: string) => String(formData.get(campo) ?? '').trim();

  const datos: DatosObra = {
    codigo:      texto('codigo').toUpperCase(),
    nombre:      texto('nombre'),
    empresaId:   texto('empresaId'),
    cliente:     texto('cliente') || undefined,
    direccion:   texto('direccion') || undefined,
    fechaInicio: texto('fechaInicio'),
    notas:       texto('notas') || undefined,
  };

  const valores: Valores = {
    codigo:      datos.codigo,
    nombre:      datos.nombre,
    empresaId:   datos.empresaId,
    cliente:     datos.cliente ?? '',
    direccion:   datos.direccion ?? '',
    fechaInicio: datos.fechaInicio,
    notas:       datos.notas ?? '',
  };

  if (!isValidObjectId(datos.empresaId)) {
    return { ok: false, respuesta: { error: 'Elige una empresa.', valores } };
  }

  return { ok: true, datos, valores };
}

function mensajeDeError(error: unknown, codigo: string): string {
  console.error('Error al guardar obra:', error);

  if (
    typeof error === 'object' && error !== null &&
    'code' in error && error.code === 11000
  ) {
    return `Ya existe una obra con el código ${codigo}.`;
  }

  if (error instanceof Error && error.name === 'ValidationError') {
    return 'Hay datos incorrectos. Revisa el formulario.';
  }

  return 'No se pudo guardar. Inténtalo de nuevo.';
}

/* ---------------- CREAR ---------------- */
export async function crearObra(
  _estadoPrevio: EstadoFormularioObra,
  formData: FormData
): Promise<EstadoFormularioObra> {
  const leido = leerFormulario(formData);
  if (!leido.ok) return leido.respuesta;

  const { datos, valores } = leido;

  try {
    await conectarBD();
    await Obra.create(datos);
  } catch (error) {
    return { error: mensajeDeError(error, datos.codigo), valores };
  }

  revalidatePath('/obras');
  redirect('/obras');
}

/* ---------------- ACTUALIZAR ---------------- */
export async function actualizarObra(
  _estadoPrevio: EstadoFormularioObra,
  formData: FormData
): Promise<EstadoFormularioObra> {
  const id = String(formData.get('id'));

  const leido = leerFormulario(formData);
  if (!leido.ok) return leido.respuesta;

  const { datos, valores } = leido;

  if (!isValidObjectId(id)) {
    return { error: 'Obra no encontrada.', valores };
  }

  try {
    await conectarBD();
    const actualizada = await Obra.findByIdAndUpdate(id, datos, {
      runValidators: true,
    });
    if (!actualizada) {
      return { error: 'Obra no encontrada.', valores };
    }
  } catch (error) {
    return { error: mensajeDeError(error, datos.codigo), valores };
  }

  revalidatePath('/obras');
  redirect('/obras');
}

/* ---------------- FINALIZAR ----------------
   Una obra no se borra: se marca finalizada con su fecha.
   Los partes de trabajo de meses anteriores siguen apuntando
   a ella y tienen que poder encontrarla.
   -------------------------------------------- */
export async function finalizarObra(formData: FormData) {
  const id = String(formData.get('id'));
  if (!isValidObjectId(id)) return;

  await conectarBD();
  await Obra.findByIdAndUpdate(
    id,
    { estado: 'finalizada', fechaFin: hoyISO() },
    { runValidators: true }
  );

  revalidatePath('/obras');
  redirect('/obras');
}

/* ---------------- REABRIR ---------------- */
export async function reabrirObra(formData: FormData) {
  const id = String(formData.get('id'));
  if (!isValidObjectId(id)) return;

  await conectarBD();
  await Obra.findByIdAndUpdate(
    id,
    { estado: 'activa', fechaFin: null },
    { runValidators: true }
  );

  revalidatePath('/obras');
  redirect('/obras');
}