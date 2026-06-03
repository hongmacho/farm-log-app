import { SQLiteDatabase } from 'expo-sqlite';
import { Harvest, HarvestInput } from '../types';
import { generateId } from '../utils/idUtils';

export class HarvestService {
  constructor(private db: SQLiteDatabase) {}

  async createHarvest(input: HarvestInput): Promise<Harvest> {
    try {
      const id = generateId();
      const now = new Date().toISOString();

      const estimatedRevenue =
        input.unitPrice && input.quantity ? input.quantity * input.unitPrice : undefined;

      const harvest: Harvest = {
        id,
        cropId: input.cropId,
        harvestDate: input.harvestDate,
        location: input.location,
        quantity: input.quantity,
        unit: input.unit,
        unitPrice: input.unitPrice,
        estimatedRevenue,
        actualRevenue: input.actualRevenue,
        saleChannel: input.saleChannel,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      };

      await this.db.runAsync(
        `INSERT INTO harvests (id, cropId, harvestDate, location, quantity, unit, unitPrice, estimatedRevenue, actualRevenue, saleChannel, notes, createdAt, updatedAt, syncStatus)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          harvest.id,
          harvest.cropId,
          harvest.harvestDate,
          harvest.location ?? null,
          harvest.quantity,
          harvest.unit,
          harvest.unitPrice ?? null,
          harvest.estimatedRevenue ?? null,
          harvest.actualRevenue ?? null,
          harvest.saleChannel ?? null,
          harvest.notes ?? null,
          harvest.createdAt,
          harvest.updatedAt,
          harvest.syncStatus,
        ]
      );

      return harvest;
    } catch (error) {
      throw new Error(`Failed to create harvest: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getHarvest(id: string): Promise<Harvest | null> {
    try {
      const result = await this.db.getFirstAsync<Harvest>('SELECT * FROM harvests WHERE id = ?', [id]);
      return result || null;
    } catch (error) {
      throw new Error(`Failed to get harvest: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getHarvestsByCrop(cropId: string): Promise<Harvest[]> {
    try {
      const harvests = await this.db.getAllAsync<Harvest>(
        'SELECT * FROM harvests WHERE cropId = ? ORDER BY harvestDate DESC',
        [cropId]
      );
      return harvests;
    } catch (error) {
      throw new Error(
        `Failed to get harvests by crop: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getTotalRevenueByCrop(cropId: string): Promise<number> {
    try {
      const result = await this.db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(COALESCE(actualRevenue, estimatedRevenue)), 0) as total
         FROM harvests WHERE cropId = ?`,
        [cropId]
      );
      return result?.total || 0;
    } catch (error) {
      throw new Error(
        `Failed to get total revenue: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getAllHarvests(): Promise<Harvest[]> {
    try {
      const harvests = await this.db.getAllAsync<Harvest>(
        'SELECT * FROM harvests ORDER BY harvestDate DESC'
      );
      return harvests;
    } catch (error) {
      throw new Error(`Failed to get all harvests: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateHarvest(id: string, input: Partial<HarvestInput>): Promise<Harvest> {
    try {
      const harvest = await this.getHarvest(id);
      if (!harvest) {
        throw new Error('Harvest not found');
      }

      const newQuantity = input.quantity !== undefined ? input.quantity : harvest.quantity;
      const newUnitPrice = input.unitPrice !== undefined ? input.unitPrice : (harvest.unitPrice || 0);
      const estimatedRevenue =
        newQuantity && newUnitPrice ? newQuantity * newUnitPrice : harvest.estimatedRevenue;

      const updated: Harvest = {
        ...harvest,
        ...input,
        estimatedRevenue,
        updatedAt: new Date().toISOString(),
        syncStatus: 'local',
      };

      const fields = Object.entries(input)
        .map(([key]) => `${key} = ?`)
        .join(', ');

      const values: any[] = Object.values(input);
      values.push(estimatedRevenue ?? null, updated.updatedAt, 'local', id);

      await this.db.runAsync(
        `UPDATE harvests SET ${fields}, estimatedRevenue = ?, updatedAt = ?, syncStatus = ? WHERE id = ?`,
        values
      );

      return updated;
    } catch (error) {
      throw new Error(`Failed to update harvest: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteHarvest(id: string): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM harvests WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete harvest: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
