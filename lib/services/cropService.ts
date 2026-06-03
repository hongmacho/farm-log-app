import { SQLiteDatabase } from 'expo-sqlite';
import { Crop, CropInput } from '../types';
import { generateId } from '../utils/idUtils';

export class CropService {
  constructor(private db: SQLiteDatabase) {}

  async createCrop(input: CropInput): Promise<Crop> {
    try {
      const id = generateId();
      const now = new Date().toISOString();

      const crop: Crop = {
        id,
        name: input.name,
        plantingDate: input.plantingDate || null,
        expectedHarvestDate: input.expectedHarvestDate || null,
        area: input.area,
        variety: input.variety,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      };

      await this.db.runAsync(
        `INSERT INTO crops (id, name, plantingDate, expectedHarvestDate, area, variety, notes, createdAt, updatedAt, syncStatus)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          crop.id,
          crop.name,
          crop.plantingDate ?? null,
          crop.expectedHarvestDate ?? null,
          crop.area,
          crop.variety ?? null,
          crop.notes ?? null,
          crop.createdAt,
          crop.updatedAt,
          crop.syncStatus,
        ]
      );

      return crop;
    } catch (error) {
      throw new Error(`Failed to create crop: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getCrop(id: string): Promise<Crop | null> {
    try {
      const result = await this.db.getFirstAsync<Crop>('SELECT * FROM crops WHERE id = ?', [id]);
      return result || null;
    } catch (error) {
      throw new Error(`Failed to get crop: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getAllCrops(): Promise<Crop[]> {
    try {
      const crops = await this.db.getAllAsync<Crop>('SELECT * FROM crops ORDER BY createdAt DESC');
      return crops;
    } catch (error) {
      throw new Error(`Failed to get all crops: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateCrop(id: string, input: Partial<CropInput>): Promise<Crop> {
    try {
      const crop = await this.getCrop(id);
      if (!crop) {
        throw new Error('Crop not found');
      }

      const updated: Crop = {
        ...crop,
        ...input,
        updatedAt: new Date().toISOString(),
        syncStatus: 'local',
      };

      const fields = Object.entries(input)
        .map(([key]) => `${key} = ?`)
        .join(', ');

      const values = Object.values(input);
      values.push(updated.updatedAt, 'local', id);

      await this.db.runAsync(
        `UPDATE crops SET ${fields}, updatedAt = ?, syncStatus = ? WHERE id = ?`,
        values
      );

      return updated;
    } catch (error) {
      throw new Error(`Failed to update crop: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteCrop(id: string): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM crops WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete crop: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
