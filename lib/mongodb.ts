/* ============================================================
   CONEXION CON MONGODB
   La unica puerta de entrada a la base de datos. Todo el que
   necesite Atlas llama a conectarBD().

   ¿Por qué tanto lio para un connect()?
   En Vercel cada peticion puede correr en un proceso nuevo. Sin
   cache, cada visita abriria una conexion y agotariamos el limite
   del cluster (500 en el plan gratuito). Y en desarrollo, Next
   recarga los modulos al guardar, asi que sin cache se abriria
   una conexion por cada vez que pulsas Ctrl+S.

   La cache vive en `global` porque es lo unico que sobrevive a
   esas recargas: el proceso de Node no se reinicia, solo los
   modulos.

   Se guardan DOS cosas:
   - conn    : la conexion ya establecida
   - promise : la conexion EN CURSO
   Lo segundo evita que dos peticiones simultaneas abran dos
   conexiones. La segunda espera la promesa de la primera.
   ============================================================ */


import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Falta la variable MONGODB_URI en .env.local');
}

interface CacheMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var _mongoose: CacheMongoose | undefined;
}

const cached: CacheMongoose = global._mongoose ?? { conn: null, promise: null };
global._mongoose = cached;

export async function conectarBD() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI!, { bufferCommands: false });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}