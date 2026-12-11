'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { conectarBD } from '@/lib/mongodb';
import { Trabajador } from '@/models/Trabajador';
import { esDniValido, normalizarDni } from '@/lib/dni';

// Lo que la accion le devuelve al formulario.
// - error:   mensaje para enseñar al usuario
// - valores: lo que se envio, para no perderlo al fallar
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

export async function crearTrabajador(
  _estadoPrevio: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const datos = {
    nombre:    String(formData.get('nombre')).trim(),
    apellidos: String(formData.get('apellidos')).trim(),
    dni:       normalizarDni(String(formData.get('dni'))),
    cargoId:   String(formData.get('cargoId')),
    empresaId: String(formData.get('empresaId')),
    fechaAlta: String(formData.get('fechaAlta')),
    telefono:  String(formData.get('telefono') ?? '').trim() || undefined,
  };

  // Copia de lo enviado, para devolverla si algo falla.
  const valores = {
    nombre:    datos.nombre,
    apellidos: datos.apellidos,
    dni:       datos.dni,
    cargoId:   datos.cargoId,
    empresaId: datos.empresaId,
    fechaAlta: datos.fechaAlta,
    telefono:  datos.telefono ?? '',
  };

  if (!esDniValido(datos.dni)) {
    return { error: 'El DNI o NIE no es válido. Revisa el número y la letra.', valores };
  }

  try {
    await conectarBD();
    await Trabajador.create(datos);
  } catch (error) {
    // El detalle completo al registro del servidor, solo para mi.
    console.error('Error al crear trabajador:', error);

    // 11000 es el codigo de MongoDB para "clave duplicada".
    // Aqui solo puede venir del DNI, que es el unico campo unique.
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      return { error: `Ya existe un trabajador con el DNI ${datos.dni}.`, valores };
    }

    // Errores de validacion del schema: campo obligatorio vacio,
    // fecha con formato incorrecto, etc.
    if (error instanceof Error && error.name === 'ValidationError') {
      return { error: 'Hay datos incorrectos. Revisa el formulario.', valores };
    }

    return { error: 'No se pudo guardar. Inténtalo de nuevo.', valores };
  }

  // IMPORTANTE: redirect() va FUERA del try.
  // Funciona lanzando una excepcion internamente; si estuviera dentro,
  // el catch la atraparia y el usuario veria un error justo despues
  // de haber guardado bien.
  revalidatePath('/trabajadores');
  redirect('/trabajadores');
}