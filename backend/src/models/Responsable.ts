import mongoose, { Schema } from 'mongoose';
import { IResponsable } from '../types';

const ResponsableSchema: Schema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    cedula: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    cargo: {
      type: String,
      required: true,
      trim: true,
    },
    categoria: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

ResponsableSchema.index({ nombre: 1 });

const Responsable = mongoose.model<IResponsable>('Responsable', ResponsableSchema);

export default Responsable;
