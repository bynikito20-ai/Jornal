/* ============================================================
   PING — Comprobacion de la conexion con MongoDB
   URL: /api/ping

   ¿Qué hace?
   Intenta conectar con Atlas y responde si lo ha conseguido.
   No lee ni escribe datos: solo prueba la conexion.

   ¿Para qué sirve?
   Para saber en dos segundos si la base de datos responde, sin
   tener que abrir la aplicacion entera. Cuando algo falle en
   produccion, esta es la primera URL que hay que abrir: si
   contesta ok, el problema no es la base de datos.

   Cómo leer la respuesta
   estado: 0 = desconectado
           1 = conectado        ← el que quieres ver 
           2 = conectando
           3 = desconectando
   baseDeDatos: tiene que decir "jornal". Si dice "test", falta
   el nombre de la base de datos en MONGODB_URI.
   ============================================================ */

import { NextResponse } from 'next/server';
import { conectarBD } from '@/lib/mongodb';

export async function GET() {
  try {
    const conn = await conectarBD();

    return NextResponse.json({
      ok: true,
      estado: conn.connection.readyState,
      baseDeDatos: conn.connection.name,
    });
  } catch (error) {
    // El detalle completo va al registro del servidor, donde solo
    // lo veo yo (en local la terminal, en produccion los logs de Vercel).
    console.error('Fallo al conectar con MongoDB:', error);

    // Al usuario, mensaje generico en produccion: el error de Mongoose
    // puede revelar el servidor y datos de la conexion.
    return NextResponse.json(
      {
        ok: false,
        error:
          process.env.NODE_ENV === 'production'
            ? 'No se pudo conectar con la base de datos'
            : (error as Error).message,
      },
      { status: 500 }
    );
  }
}
