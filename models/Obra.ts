import mongoose, { Schema, Model, Types } from 'mongoose';

export interface IObra {
  codigo: string;
  nombre: string;
  empresaId: Types.ObjectId;
  cliente?: string;
  direccion?: string;
  estado: 'activa' | 'finalizada';
  fechaInicio: string;        // 'YYYY-MM-DD'. Ver D-004
  fechaFin: string | null;
  notas?: string;
}

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

const ObraSchema = new Schema<IObra>(
  {
    codigo:      { type: String, required: true, unique: true, uppercase: true, trim: true },
    nombre:      { type: String, required: true, trim: true },
    empresaId:   { type: Schema.Types.ObjectId, ref: 'Empresa', required: true },
    cliente:     { type: String, trim: true },
    direccion:   { type: String, trim: true },
    estado:      { type: String, enum: ['activa', 'finalizada'], default: 'activa' },
    fechaInicio: { type: String, required: true, match: FECHA_ISO },
    fechaFin:    { type: String, default: null, match: FECHA_ISO },
    notas:       { type: String, trim: true },
  },
  { timestamps: true, collection: 'obras' }
);

// El listado habitual: las activas, por nombre.
ObraSchema.index({ estado: 1, nombre: 1 });

export const Obra: Model<IObra> =
  mongoose.models.Obra || mongoose.model<IObra>('Obra', ObraSchema);