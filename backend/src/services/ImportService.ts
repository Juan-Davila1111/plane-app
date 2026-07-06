import ExcelJS from 'exceljs';
import ResponsableRepository from '../repositories/ResponsableRepository';
import TemaRepository from '../repositories/TemaRepository';
import ReunionRepository from '../repositories/ReunionRepository';
import { IResponsable, ITema, IReunion } from '../types';

class ImportService {
  async importExcel(filePath: string): Promise<{
    responsables: number;
    temas: number;
    reuniones: number;
  }> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    let responsablesCount = 0;
    let temasCount = 0;
    let reunionesCount = 0;

    const responsablesSheet = workbook.getWorksheet('RESPONSABLES');
    if (responsablesSheet) {
      responsablesCount = await this.importResponsables(responsablesSheet);
    }

    const temasSheet = workbook.getWorksheet('Total de temas');
    if (temasSheet) {
      temasCount = await this.importTemas(temasSheet);
    }

    const reunionesSheet = workbook.getWorksheet('Primera reunión T3');
    if (reunionesSheet) {
      reunionesCount = await this.importReuniones(reunionesSheet);
    }

    return {
      responsables: responsablesCount,
      temas: temasCount,
      reuniones: reunionesCount,
    };
  }

  private async importResponsables(sheet: ExcelJS.Worksheet): Promise<number> {
    let count = 0;
    const rows = sheet.getRows(2, sheet.rowCount - 1) || [];

    for (const row of rows) {
      const nombre = row.getCell(1)?.value?.toString() || '';
      const cedula = row.getCell(2)?.value?.toString() || '';
      const cargo = row.getCell(3)?.value?.toString() || '';
      const categoria = row.getCell(4)?.value?.toString() || '';

      if (cedula) {
        const existing = await ResponsableRepository.findByCedula(cedula);
        if (!existing) {
          await ResponsableRepository.create({ nombre, cedula, cargo, categoria });
          count++;
        }
      }
    }

    return count;
  }

  private async importTemas(sheet: ExcelJS.Worksheet): Promise<number> {
    let count = 0;
    const rows = sheet.getRows(2, sheet.rowCount - 1) || [];

    for (const row of rows) {
      const item = row.getCell(1)?.value?.toString() || '';
      const dimension = row.getCell(2)?.value?.toString() || '';
      const politicaMIPG = row.getCell(3)?.value?.toString() || '';
      const proceso = row.getCell(4)?.value?.toString() || '';
      const tema = row.getCell(5)?.value?.toString() || '';
      const itemControlCentro = row.getCell(7)?.value?.toString() || '';
      const nombre = row.getCell(9)?.value?.toString() || '';
      const correo = row.getCell(10)?.value?.toString() || '';
      const periodicidad = row.getCell(11)?.value?.toString() || 'Mensual';
      const estado = row.getCell(16)?.value?.toString() || 'Pendiente';

      if (item) {
        const temaData: Partial<ITema> = {
          item,
          dimension,
          politicaMIPG,
          proceso,
          tema,
          itemControlCentro,
          nombre,
          correo,
          periodicidad: periodicidad as any,
          estado: estado as any,
          trimestre1: row.getCell(12)?.value === 'X' || row.getCell(12)?.value === true,
          trimestre2: row.getCell(13)?.value === 'X' || row.getCell(13)?.value === true,
          trimestre3: row.getCell(14)?.value === 'X' || row.getCell(14)?.value === true,
          trimestre4: row.getCell(15)?.value === 'X' || row.getCell(15)?.value === true,
        };

        await TemaRepository.create(temaData);
        count++;
      }
    }

    return count;
  }

  private async importReuniones(sheet: ExcelJS.Worksheet): Promise<number> {
    let count = 0;
    const rows = sheet.getRows(2, sheet.rowCount - 1) || [];

    for (const row of rows) {
      const hora = row.getCell(1)?.value?.toString() || '';
      const tiempo = row.getCell(2)?.value?.toString() || '';
      const dimension = row.getCell(3)?.value?.toString() || '';
      const temaText = row.getCell(4)?.value?.toString() || '';
      const responsable = row.getCell(5)?.value?.toString() || '';
      const periodicidad = row.getCell(6)?.value?.toString() || 'Mensual';

      if (hora && temaText) {
        // Buscar el tema por su texto para obtener el ObjectId
        const temaDoc = await TemaRepository.search(temaText);
        const temaId = temaDoc.length > 0 ? temaDoc[0]._id : undefined;

        if (!temaId) {
          console.warn(`⚠️  No se encontró un tema con el texto: "${temaText}" — saltando`);
          continue;
        }

        const reunionData: Partial<IReunion> = {
          fecha: new Date(),
          hora,
          tiempo,
          dimension,
          tema: temaId,
          responsable,
          periodicidad: periodicidad as any,
        };

        await ReunionRepository.create(reunionData);
        count++;
      }
    }

    return count;
  }
}

export default new ImportService();
