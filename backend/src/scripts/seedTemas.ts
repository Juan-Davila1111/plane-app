/**
 * Seed script: Importa los temas desde el archivo markdown (temas.md)
 * a la base de datos MongoDB.
 *
 * Uso: cd backend && npx ts-node src/scripts/seedTemas.ts
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

import Tema from '../models/Tema';
import type { Periodicidad, Estado } from '../types';

// ── Periodicidad mapping ──────────────────────────────────────────────
const PERIODICIDAD_MAP: Record<string, string> = {
  Mensual: 'Mensual',
  Trimestral: 'Trimestral',
  Semestral: 'Semestral',
  Anual: 'Anual',
  Permanente: 'Mensual',
  'Primer trimestre': 'Trimestral',
  'Primer Subcomité': 'Trimestral',
  'Permanente (recomendable trimestral)': 'Trimestral',
  'Anual o cuando se requiera contratación': 'Anual',
};

// ── Estado mapping ────────────────────────────────────────────────────
const ESTADO_MAP: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  TRATADO: 'Finalizado',
  Pendiente: 'Pendiente',
  'En proceso': 'En proceso',
  Finalizado: 'Finalizado',
};

// ── Parse markdown table ──────────────────────────────────────────────
interface RawTema {
  item: string;
  dimension: string;
  politicaMIPG: string;
  proceso: string;
  temaText: string;
  responsablePolitica: string;
  itemControlCentro: string;
  responsableItem: string;
  nombre: string;
  correo: string;
  periodicidad: string;
  t1: string;
  t2: string;
  t3: string;
  t4: string;
  estado: string;
}

function parseMarkdownTable(filePath: string): RawTema[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const results: RawTema[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines
    if (!trimmed || !trimmed.startsWith('|')) continue;

    // Skip separator row ( |---|...|---| )
    if (trimmed.includes('|---')) continue;

    // Skip header row
    if (/^\|ITEMS\|/i.test(trimmed)) continue;

    // Parse cells: split by | and trim each cell
    const parts = trimmed.split('|').map((c) => c.trim());
    // Remove the first and last elements if they're empty (from leading/trailing |)
    if (parts.length > 0 && parts[0] === '') parts.shift();
    if (parts.length > 0 && parts[parts.length - 1] === '') parts.pop();
    const cells = parts;

    if (cells.length < 16) continue;

    results.push({
      item: cells[0],
      dimension: cells[1],
      politicaMIPG: cells[2],
      proceso: cells[3],
      temaText: cells[4],
      responsablePolitica: cells[5],
      itemControlCentro: cells[6],
      responsableItem: cells[7],
      nombre: cells[8],
      correo: cells[9],
      periodicidad: cells[10],
      t1: cells[11],
      t2: cells[12],
      t3: cells[13],
      t4: cells[14],
      estado: cells[15],
    });
  }

  return results;
}

// ── Helpers ───────────────────────────────────────────────────────────
function normalizePeriodicidad(raw: string): Periodicidad {
  return (PERIODICIDAD_MAP[raw.trim()] as Periodicidad) || 'Mensual';
}

function normalizeEstado(raw: string): Estado {
  return (ESTADO_MAP[raw.trim().toUpperCase()] as Estado) || 'Pendiente';
}

function parseTrimestre(val: string): boolean {
  const v = val.trim().toLowerCase();
  return v === 'x' || v === 'true' || v === '1';
}

/** Fallback: extract name from "responsableItem" column */
function fallbackNombre(responsableItem: string): string {
  if (!responsableItem) return 'Sin asignar';
  return responsableItem.split('/')[0].trim();
}

function generateCorreo(nombre: string): string {
  if (!nombre || nombre === 'Sin asignar') return 'sin-correo@placeholder.com';
  const slug = nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '')
    .slice(0, 40);
  return `${slug}@sena.edu.co`;
}

// ── Main ──────────────────────────────────────────────────────────────
async function main() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/planeapp';
  console.log(`🔌 Conectando a MongoDB: ${mongoURI}`);
  await mongoose.connect(mongoURI);
  console.log('✅ Conectado a MongoDB\n');

  // Verify the markdown file exists
  const mdPath = path.join(__dirname, 'temas.md');
  if (!fs.existsSync(mdPath)) {
    console.error(`❌ No se encontró el archivo: ${mdPath}`);
    console.error('   Asegúrate de copiar el markdown a backend/src/scripts/temas.md');
    process.exit(1);
  }

  // Parse
  const rawRows = parseMarkdownTable(mdPath);
  console.log(`📄 Se encontraron ${rawRows.length} filas en el markdown\n`);

  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of rawRows) {
    try {
      // Avoid duplicates by item + tema
      const exists = await Tema.findOne({ item: row.item, tema: row.temaText });
      if (exists) {
        console.log(`  ⏭️  Item ${row.item} ya existe — saltando`);
        skipped++;
        continue;
      }

      const nombre = row.nombre || fallbackNombre(row.responsableItem);
      const correo = row.correo || generateCorreo(nombre);

      await Tema.create({
        item: row.item,
        dimension: row.dimension,
        politicaMIPG: row.politicaMIPG,
        proceso: row.proceso,
        tema: row.temaText,
        itemControlCentro: row.itemControlCentro,
        nombre,
        correo,
        periodicidad: normalizePeriodicidad(row.periodicidad),
        estado: normalizeEstado(row.estado),
        trimestre1: parseTrimestre(row.t1),
        trimestre2: parseTrimestre(row.t2),
        trimestre3: parseTrimestre(row.t3),
        trimestre4: parseTrimestre(row.t4),
      });

      console.log(`  ✅ Item ${row.item}`);
      inserted++;
    } catch (err: any) {
      console.error(`  ❌ Item ${row.item}: ${err.message}`);
      errors.push(`Item ${row.item}: ${err.message}`);
    }
  }

  // ── Summary ──────────────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(45));
  console.log('📊  RESULTADOS');
  console.log('─'.repeat(45));
  console.log(`  Insertados:  ${inserted}`);
  console.log(`  Ya existían: ${skipped}`);
  console.log(`  Errores:     ${errors.length}`);
  if (errors.length) {
    console.log('');
    errors.forEach((e) => console.log(`  ✗ ${e}`));
  }
  console.log('═'.repeat(45) + '\n');

  await mongoose.disconnect();
  console.log('🔌 Desconectado de MongoDB');
}

main().catch((err) => {
  console.error('\n💥 Error fatal:', err);
  process.exit(1);
});
