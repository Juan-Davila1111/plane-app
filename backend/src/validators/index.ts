import { z } from 'zod';

export const registerUserSchema = z.object({
  body: z.object({
    nombre: z.string().min(1, 'El nombre es obligatorio'),
    correo: z.string().email('Correo inválido'),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    rol: z.enum(['Administrador', 'Responsable', 'Usuario']).optional().default('Usuario'),
  }),
});

export const loginUserSchema = z.object({
  body: z.object({
    correo: z.string().email('Correo inválido'),
    password: z.string().min(1, 'La contraseña es obligatoria'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'La contraseña actual es obligatoria'),
    newPassword: z.string().min(8, 'La nueva contraseña debe tener al menos 8 caracteres'),
  }),
});

export const responsableSchema = z.object({
  body: z.object({
    nombre: z.string().min(1, 'El nombre es obligatorio'),
    cedula: z.string().min(1, 'La cédula es obligatoria'),
    cargo: z.string().min(1, 'El cargo es obligatorio'),
    categoria: z.string().min(1, 'La categoría es obligatoria'),
  }),
});

export const temaSchema = z.object({
  body: z.object({
    item: z.string().min(1, 'El item es obligatorio'),
    dimension: z.string().min(1, 'La dimensión es obligatoria'),
    politicaMIPG: z.string().min(1, 'La política MIPG es obligatoria'),
    proceso: z.string().min(1, 'El proceso es obligatorio'),
    tema: z.string().min(1, 'El tema es obligatorio'),
    itemControlCentro: z.string().min(1, 'El item de control del centro es obligatorio'),
    nombre: z.string().min(1, 'El nombre es obligatorio'),
    correo: z.string().email('Correo inválido'),
    periodicidad: z.enum(['Mensual', 'Trimestral', 'Semestral', 'Anual']),
    trimestre1: z.boolean().optional().default(false),
    trimestre2: z.boolean().optional().default(false),
    trimestre3: z.boolean().optional().default(false),
    trimestre4: z.boolean().optional().default(false),
    estado: z.enum(['Pendiente', 'En proceso', 'Finalizado']).optional().default('Pendiente'),
  }),
});

export const reunionSchema = z.object({
  body: z.object({
    fecha: z.string().min(1, 'La fecha es obligatoria'),
    hora: z.string().min(1, 'La hora es obligatoria'),
    tiempo: z.string().min(1, 'El tiempo es obligatorio'),
    dimension: z.string().min(1, 'La dimensión es obligatoria'),
    tema: z.string().min(1, 'El tema es obligatorio'),
    responsable: z.string().min(1, 'El responsable es obligatorio'),
    periodicidad: z.enum(['Mensual', 'Trimestral', 'Semestral', 'Anual']),
  }),
});

export const validate = (schema: any) => (req: any, res: any, next: any) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      message: 'Error de validación',
      errors: err.errors,
    });
  }
};
