/* ============================================================
   SEED — Datos de prueba
   URL: /api/seed   (solo en desarrollo)

   ¿Qué hace?
   BORRA todas las colecciones y las vuelve a crear con datos
   inventados: 2 empresas, 4 cargos, 4 tarifas, 3 obras y
   5 trabajadores.

   ¿Cómo se usa?
   npm run dev  →  abrir localhost:3000/api/seed en el navegador

   ⚠ CUIDADO
   - Borra TODO. No lo lances si hay algo que quieras conservar.
   - Bloqueado en produccion a proposito.
   - Datos INVENTADOS. Ver D-011.

   Mantenimiento: cada vez que añadas un modelo nuevo, añadelo
   aqui tambien o el seed dejara la base de datos incompleta.
   ============================================================ */

import { NextResponse } from 'next/server';
import { conectarBD } from '@/lib/mongodb';
import { Empresa } from '@/models/Empresa';
import { Cargo } from '@/models/Cargo';
import { Tarifa } from '@/models/Tarifa';
import { Obra } from '@/models/Obra';
import { Trabajador } from '@/models/Trabajador';

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'No disponible' }, { status: 403 });
  }

  await conectarBD();

  // Se borra en orden inverso a como se crea
  await Trabajador.deleteMany({});
  await Tarifa.deleteMany({});
  await Obra.deleteMany({});
  await Cargo.deleteMany({});
  await Empresa.deleteMany({});

  // --- 1. Empresas (no dependen de nada) ---
  const empresas = await Empresa.insertMany([
    { nombre: 'Construcciones Ejemplo S.L.', cif: 'B00000001', activo: true },
    { nombre: 'Reformas Ejemplo S.L.',       cif: 'B00000002', activo: true },
  ]);

  const empresaPrincipal = empresas[0]._id;
  const empresaSecundaria = empresas[1]._id;

  // --- 2. Cargos (no dependen de nada) ---
  const cargos = await Cargo.insertMany([
    { nombre: 'Peón',          orden: 1 },
    { nombre: 'Oficial de 2ª', orden: 2 },
    { nombre: 'Oficial de 1ª', orden: 3 },
    { nombre: 'Encargado',     orden: 4 },
  ]);

  const cargo = (nombre: string) => cargos.find((c) => c.nombre === nombre)!._id;

  // --- 3. Tarifas (dependen de los cargos) ---
  await Tarifa.insertMany([
    { cargoId: cargo('Peón'),          precioDia: 78,  vigenteDesde: '2026-01-01' },
    { cargoId: cargo('Oficial de 2ª'), precioDia: 88,  vigenteDesde: '2026-01-01' },
    { cargoId: cargo('Oficial de 1ª'), precioDia: 96,  vigenteDesde: '2026-01-01' },
    { cargoId: cargo('Encargado'),     precioDia: 112, vigenteDesde: '2026-01-01' },
  ]);

  // --- 4. Obras (dependen de las empresas) ---
  // Repartidas entre las dos sociedades y con una ya finalizada,
  // para que los filtros tengan algo que filtrar al probarlos.
  await Obra.insertMany([
    {
      codigo: 'OB-2026-001',
      nombre: 'Reforma C/ Mayor 12',
      empresaId: empresaPrincipal,
      cliente: 'Comunidad de propietarios Mayor 12',
      direccion: 'C/ Mayor 12',
      estado: 'activa',
      fechaInicio: '2026-09-01',
    },
    {
      codigo: 'OB-2026-002',
      nombre: 'Nave Polígono Sur',
      empresaId: empresaPrincipal,
      cliente: 'Transportes Ejemplo S.L.',
      direccion: 'Polígono Sur, parcela 14',
      estado: 'activa',
      fechaInicio: '2026-10-15',
    },
    {
      codigo: 'OB-2026-003',
      nombre: 'Chalet Las Lomas',
      empresaId: empresaSecundaria,
      cliente: 'Particular',
      direccion: 'Urb. Las Lomas, 8',
      estado: 'finalizada',
      fechaInicio: '2026-03-01',
      fechaFin: '2026-08-30',
    },
  ]);

  // --- 5. Trabajadores (dependen de cargos y empresas) ---
  // DATOS INVENTADOS. Ver D-011: nada real hasta que exista el login.
  await Trabajador.insertMany([
    { nombre: 'Ana',    apellidos: 'Ruiz Delgado',   dni: '11111111A', cargoId: cargo('Oficial de 1ª'), empresaId: empresaPrincipal,  fechaAlta: '2024-03-01' },
    { nombre: 'Marc',   apellidos: 'Soler Puig',     dni: '22222222B', cargoId: cargo('Peón'),          empresaId: empresaPrincipal,  fechaAlta: '2025-01-15' },
    { nombre: 'Lucía',  apellidos: 'Fernández Mora', dni: '33333333C', cargoId: cargo('Encargado'),     empresaId: empresaPrincipal,  fechaAlta: '2021-09-01' },
    { nombre: 'Javier', apellidos: 'Ortiz Benítez',  dni: '44444444D', cargoId: cargo('Oficial de 2ª'), empresaId: empresaSecundaria, fechaAlta: '2023-06-12' },
    { nombre: 'Rubén',  apellidos: 'Castaño Vega',   dni: '55555555E', cargoId: cargo('Peón'),          empresaId: empresaSecundaria, fechaAlta: '2026-02-03' },
  ]);

  return NextResponse.json({
    ok: true,
    empresas: empresas.length,
    cargos: cargos.length,
    tarifas: 4,
    obras: 3,
    trabajadores: 5,
  });
}