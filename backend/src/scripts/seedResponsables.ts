/**
 * Seed script: Importa los responsables a la base de datos MongoDB.
 *
 * Uso: cd backend && npx ts-node src/scripts/seedResponsables.ts
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

import Responsable from '../models/Responsable';

interface SeedResponsable {
  nombre: string;
  cedula: string;
  cargo: string;
  categoria: string;
}

const responsables: SeedResponsable[] = [
  { nombre: 'Sergio Marcel Duarte C', cedula: '712654651', cargo: 'Subdirector Instructor', categoria: 'G20' },
  { nombre: 'Katherine García Pulgarin', cedula: '1129508523', cargo: 'Articulador de Planeación', categoria: 'G20' },
  { nombre: 'Ancizar Martinez Arroyave', cedula: '71655058', cargo: 'Coordinador Misional', categoria: 'G09' },
  { nombre: 'Luis Augusto Socarraz Berty', cedula: '84084385', cargo: 'Coordinador Académico', categoria: 'G12' },
  { nombre: 'Yovanis Enrique Rincon Pretell', cedula: 'SIN-CEDULA-001', cargo: 'Coordinador Académico', categoria: 'G12' },
  { nombre: 'Adriana Fatima Rodriguez Mesias', cedula: '42895271', cargo: 'Coordinador Académico', categoria: 'G12' },
  { nombre: 'Daniel David Benavides Sanchez', cedula: '1067092866', cargo: 'Coordinador Académico', categoria: 'G15' },
  { nombre: 'Ancizar Martinez Arroyave', cedula: '71655058-2', cargo: 'Relacionamiento Empresarial', categoria: 'G09' },
  { nombre: 'Juan Carlos Daza Rico', cedula: 'SIN-CEDULA-009', cargo: 'Dinamizador de Innovación y Competitividad', categoria: 'G10' },
  { nombre: 'Tania Andrea Humanez Prado', cedula: '1067939991', cargo: 'Apoyo Adquisición de Bienes y servicios/Lider', categoria: 'Contratista' },
  { nombre: 'Jhon Alejandro Gomez Parra', cedula: '1017125222', cargo: 'Lider de Presupuesto', categoria: 'Contratista' },
  { nombre: 'Monica Alexandra Arroyave', cedula: 'SIN-CEDULA-012', cargo: 'Apoyo Administración Educativa/ Lider', categoria: 'G02' },
  { nombre: 'Luis Hernán Ocampo Hincapié', cedula: 'SIN-CEDULA-013', cargo: 'Dinamizador de Competencias Laborales', categoria: 'G02' },
  { nombre: 'John Sebastian Morales Torres', cedula: '1052398815', cargo: 'Líder de Bienestar al Aprendiz', categoria: 'Contratista' },
  { nombre: 'Beatriz Eugenia Zapata Echeverry', cedula: '43749773', cargo: 'Dinamizadora SIGA', categoria: 'Contratista' },
  { nombre: 'Andres Felipe Alzate Garcia', cedula: 'SIN-CEDULA-016', cargo: 'Dinamizador Ambiental y Energía MT', categoria: 'Contratista' },
  { nombre: 'Johana Alejandra Salcedo Restrepo', cedula: 'SIN-CEDULA-017', cargo: 'Apoyo de Seguridad Ocupacional', categoria: 'Contratista' },
  { nombre: 'Ignacio Salazar Yepes', cedula: '1036606404', cargo: 'Dinamizador TIC', categoria: 'Contratista' },
  { nombre: 'Clara Ines Aguilar Velasquez', cedula: 'SIN-CEDULA-019', cargo: 'Coordinador Administrativo del Complejo', categoria: 'G2' },
  { nombre: 'Yaritza Paola Esquivel Solorzano', cedula: '1036664718', cargo: 'Líder de Bilinguismo', categoria: 'G8' },
  { nombre: 'Juan Guillermo Ruiz Zapata', cedula: 'SIN-CEDULA-021', cargo: 'Normalización de Competencias', categoria: 'G03' },
  { nombre: 'Juan Guillermo Ruiz Zapata', cedula: 'SIN-CEDULA-022', cargo: 'Normalización de Competencias', categoria: 'G03' },
  { nombre: 'Lina Isabel Gil Bermudez', cedula: 'SIN-CEDULA-023', cargo: 'Emprendimiento', categoria: 'G2' },
  { nombre: 'Walter Moncada Moncada', cedula: 'SIN-CEDULA-024', cargo: 'Infraestructura', categoria: 'G2' },
  { nombre: 'Olga Lucía Arenas', cedula: '43747198', cargo: 'Almacén', categoria: 'Contratista' },
  { nombre: 'Alejandrina Ochoa Castro', cedula: '43540284', cargo: 'Gestión Documental', categoria: 'Contratista' },
];

async function main() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/planeapp';
  console.log(`🔌 Conectando a MongoDB: ${mongoURI}`);
  await mongoose.connect(mongoURI);
  console.log('✅ Conectado a MongoDB\n');

  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const r of responsables) {
    try {
      // Avoid duplicates by cedula
      const exists = await Responsable.findOne({ cedula: r.cedula });
      if (exists) {
        console.log(`  ⏭️  ${r.nombre} (${r.cedula}) ya existe — saltando`);
        skipped++;
        continue;
      }

      await Responsable.create({
        nombre: r.nombre,
        cedula: r.cedula,
        cargo: r.cargo,
        categoria: r.categoria,
      });

      console.log(`  ✅ ${r.nombre}`);
      inserted++;
    } catch (err: any) {
      console.error(`  ❌ ${r.nombre}: ${err.message}`);
      errors.push(`${r.nombre}: ${err.message}`);
    }
  }

  console.log('\n' + '═'.repeat(45));
  console.log('📊  RESULTADOS');
  console.log('─'.repeat(45));
  console.log(`  Insertados:  ${inserted}`);
  console.log(`  Ya existían: ${skipped}`);
  console.log(`  Errores:     ${errors.length}`);
  if (errors.length > 0) {
    console.log('─'.repeat(45));
    errors.forEach((e) => console.log(`  ❌ ${e}`));
  }
  console.log('═'.repeat(45) + '\n');

  await mongoose.disconnect();
  console.log('🔌 Desconectado de MongoDB');
}

main().catch((err) => {
  console.error('\n💥 Error fatal:', err);
  process.exit(1);
});
