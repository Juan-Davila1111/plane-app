import mongoose, { Schema } from 'mongoose';
import { IReunion, Periodicidad } from '../types';

const ReunionSchema: Schema = new Schema(
  {
    fecha: {
      type: Date,
      required: true,
    },
    hora: {
      type: String,
      required: true,
      trim: true,
    },
    tiempo: {
      type: String,
      required: true,
      trim: true,
    },
    dimension: {
      type: String,
      required: true,
      trim: true,
    },
    tema: {
      type: Schema.Types.ObjectId,
      ref: 'Tema',
      required: true,
    },
    responsable: {
      type: String,
      required: true,
      trim: true,
    },
    periodicidad: {
      type: String,
      enum: ['Mensual', 'Trimestral', 'Semestral', 'Anual'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Reunion = mongoose.model<IReunion>('Reunion', ReunionSchema);

export default Reunion;
