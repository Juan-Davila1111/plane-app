import mongoose, { Schema } from 'mongoose';
import { ITema, Estado, Periodicidad } from '../types';

const TemaSchema: Schema = new Schema(
  {
    item: {
      type: String,
      required: true,
      trim: true,
    },
    dimension: {
      type: String,
      required: true,
      trim: true,
    },
    politicaMIPG: {
      type: String,
      required: true,
      trim: true,
    },
    proceso: {
      type: String,
      required: true,
      trim: true,
    },
    tema: {
      type: String,
      required: true,
      trim: true,
    },
    responsablePolitica: {
      type: Schema.Types.ObjectId,
      ref: 'Responsable',
    },
    itemControlCentro: {
      type: String,
      required: true,
      trim: true,
    },
    responsableItem: {
      type: Schema.Types.ObjectId,
      ref: 'Responsable',
    },
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    correo: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    periodicidad: {
      type: String,
      enum: ['Mensual', 'Trimestral', 'Semestral', 'Anual'],
      required: true,
    },
    trimestre1: {
      type: Boolean,
      default: false,
    },
    trimestre2: {
      type: Boolean,
      default: false,
    },
    trimestre3: {
      type: Boolean,
      default: false,
    },
    trimestre4: {
      type: Boolean,
      default: false,
    },
    estado: {
      type: String,
      enum: ['Pendiente', 'En proceso', 'Finalizado'],
      default: 'Pendiente',
    },
  },
  {
    timestamps: true,
  }
);

TemaSchema.index({ nombre: 1 });
TemaSchema.index({ correo: 1 });
TemaSchema.index({ dimension: 1 });
TemaSchema.index({ politicaMIPG: 1 });
TemaSchema.index({ proceso: 1 });
TemaSchema.index({ responsablePolitica: 1 });
TemaSchema.index({ responsableItem: 1 });
TemaSchema.index({ estado: 1 });
TemaSchema.index({ periodicidad: 1 });
TemaSchema.index({ tema: 'text', proceso: 'text', politicaMIPG: 'text', dimension: 'text' });

const Tema = mongoose.model<ITema>('Tema', TemaSchema);

export default Tema;
