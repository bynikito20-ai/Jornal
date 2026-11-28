'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { conectarBD } from '@/lib/mongodb';
import { Trabajador } from '@/models/Trabajador';

export async function crearTrabajador(formData: FormData) {
  await conectarBD();

  await Trabajador.create({
    nombre:    String(formData.get('nombre')).trim(),
    apellidos: String(formData.get('apellidos')).trim(),
    dni:       String(formData.get('dni')).trim().toUpperCase(),
    cargoId:   String(formData.get('cargoId')),
    empresaId: String(formData.get('empresaId')),
    fechaAlta: String(formData.get('fechaAlta')),
    telefono:  String(formData.get('telefono') ?? '').trim() || undefined,
  });

  revalidatePath('/trabajadores');
  redirect('/trabajadores');
}