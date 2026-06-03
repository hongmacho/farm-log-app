import { SQLiteDatabase } from 'expo-sqlite';
import { Report, CropSummary, ExpenseBreakdown } from '../types';
import { CalculationService } from './calculationService';

export class ReportService {
  private calculationService = new CalculationService();

  constructor(private db: SQLiteDatabase) {}

  async generateMonthlyReport(month: string): Promise<Report> {
    try {
      const crops = await this.db.getAllAsync<any>(
        `SELECT DISTINCT c.id, c.name FROM crops c
         WHERE EXISTS (
           SELECT 1 FROM expenses WHERE cropId = c.id AND strftime('%Y-%m', expenseDate) = ?
           UNION
           SELECT 1 FROM harvests WHERE cropId = c.id AND strftime('%Y-%m', harvestDate) = ?
         )`,
        [month, month]
      );

      const cropSummaries: CropSummary[] = [];
      let totalRevenue = 0;
      let totalExpense = 0;

      for (const crop of crops) {
        const summary = await this.getCropSummary(crop.id, month);
        cropSummaries.push(summary);
        totalRevenue += summary.revenue;
        totalExpense += summary.expense;
      }

      const totalProfit = this.calculationService.calculateProfit(totalRevenue, totalExpense);
      const avgProfitMargin = cropSummaries.length > 0
        ? cropSummaries.reduce((sum, c) => sum + c.profitMargin, 0) / cropSummaries.length
        : 0;

      return {
        period: month,
        crops: cropSummaries,
        totalRevenue,
        totalExpense,
        totalProfit,
        avgProfitMargin: Math.round(avgProfitMargin * 100) / 100,
      };
    } catch (error) {
      throw new Error(
        `Failed to generate monthly report: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async generateQuarterlyReport(year: string, quarter: number): Promise<Report> {
    try {
      const quarterStr = `${year}-Q${quarter}`;
      const months = this.getMonthsForQuarter(year, quarter);

      const crops = await this.db.getAllAsync<any>(
        `SELECT DISTINCT c.id, c.name FROM crops c
         WHERE EXISTS (
           SELECT 1 FROM expenses WHERE cropId = c.id AND
           (${months.map(() => "strftime('%Y-%m', expenseDate) = ?").join(' OR ')})
           UNION
           SELECT 1 FROM harvests WHERE cropId = c.id AND
           (${months.map(() => "strftime('%Y-%m', harvestDate) = ?").join(' OR ')})
         )`,
        [...months, ...months]
      );

      const cropSummaries: CropSummary[] = [];
      let totalRevenue = 0;
      let totalExpense = 0;

      for (const crop of crops) {
        const summary = await this.getCropSummaryForMonths(crop.id, months);
        cropSummaries.push(summary);
        totalRevenue += summary.revenue;
        totalExpense += summary.expense;
      }

      const totalProfit = this.calculationService.calculateProfit(totalRevenue, totalExpense);
      const avgProfitMargin = cropSummaries.length > 0
        ? cropSummaries.reduce((sum, c) => sum + c.profitMargin, 0) / cropSummaries.length
        : 0;

      return {
        period: quarterStr,
        crops: cropSummaries,
        totalRevenue,
        totalExpense,
        totalProfit,
        avgProfitMargin: Math.round(avgProfitMargin * 100) / 100,
      };
    } catch (error) {
      throw new Error(
        `Failed to generate quarterly report: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async generateAnnualReport(year: string): Promise<Report> {
    try {
      const crops = await this.db.getAllAsync<any>(
        `SELECT DISTINCT c.id, c.name FROM crops c
         WHERE EXISTS (
           SELECT 1 FROM expenses WHERE cropId = c.id AND strftime('%Y', expenseDate) = ?
           UNION
           SELECT 1 FROM harvests WHERE cropId = c.id AND strftime('%Y', harvestDate) = ?
         )`,
        [year, year]
      );

      const cropSummaries: CropSummary[] = [];
      let totalRevenue = 0;
      let totalExpense = 0;

      for (const crop of crops) {
        const summary = await this.getCropSummaryForYear(crop.id, year);
        cropSummaries.push(summary);
        totalRevenue += summary.revenue;
        totalExpense += summary.expense;
      }

      const totalProfit = this.calculationService.calculateProfit(totalRevenue, totalExpense);
      const avgProfitMargin = cropSummaries.length > 0
        ? cropSummaries.reduce((sum, c) => sum + c.profitMargin, 0) / cropSummaries.length
        : 0;

      return {
        period: year,
        crops: cropSummaries,
        totalRevenue,
        totalExpense,
        totalProfit,
        avgProfitMargin: Math.round(avgProfitMargin * 100) / 100,
      };
    } catch (error) {
      throw new Error(
        `Failed to generate annual report: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getCropSummary(cropId: string, month: string): Promise<CropSummary> {
    try {
      const crop = await this.db.getFirstAsync<any>('SELECT * FROM crops WHERE id = ?', [cropId]);
      if (!crop) {
        throw new Error('Crop not found');
      }

      const expenseResult = await this.db.getFirstAsync<{ total: number }>(
        'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE cropId = ? AND strftime(\'%Y-%m\', expenseDate) = ?',
        [cropId, month]
      );

      const harvestResult = await this.db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(COALESCE(actualRevenue, estimatedRevenue)), 0) as total
         FROM harvests WHERE cropId = ? AND strftime('%Y-%m', harvestDate) = ?`,
        [cropId, month]
      );

      const expense = expenseResult?.total || 0;
      const revenue = harvestResult?.total || 0;
      const profit = this.calculationService.calculateProfit(revenue, expense);
      const profitMargin = this.calculationService.calculateProfitMargin(revenue, expense);

      return {
        cropId,
        cropName: crop.name,
        revenue,
        expense,
        profit,
        profitMargin,
      };
    } catch (error) {
      throw new Error(
        `Failed to get crop summary: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  private async getCropSummaryForMonths(cropId: string, months: string[]): Promise<CropSummary> {
    try {
      const crop = await this.db.getFirstAsync<any>('SELECT * FROM crops WHERE id = ?', [cropId]);
      if (!crop) {
        throw new Error('Crop not found');
      }

      const monthFilter = months.map(() => "strftime('%Y-%m', expenseDate) = ?").join(' OR ');
      const expenseResult = await this.db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE cropId = ? AND (${monthFilter})`,
        [cropId, ...months]
      );

      const harvestMonthFilter = months.map(() => "strftime('%Y-%m', harvestDate) = ?").join(' OR ');
      const harvestResult = await this.db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(COALESCE(actualRevenue, estimatedRevenue)), 0) as total
         FROM harvests WHERE cropId = ? AND (${harvestMonthFilter})`,
        [cropId, ...months]
      );

      const expense = expenseResult?.total || 0;
      const revenue = harvestResult?.total || 0;
      const profit = this.calculationService.calculateProfit(revenue, expense);
      const profitMargin = this.calculationService.calculateProfitMargin(revenue, expense);

      return {
        cropId,
        cropName: crop.name,
        revenue,
        expense,
        profit,
        profitMargin,
      };
    } catch (error) {
      throw new Error(
        `Failed to get crop summary for months: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  private async getCropSummaryForYear(cropId: string, year: string): Promise<CropSummary> {
    try {
      const crop = await this.db.getFirstAsync<any>('SELECT * FROM crops WHERE id = ?', [cropId]);
      if (!crop) {
        throw new Error('Crop not found');
      }

      const expenseResult = await this.db.getFirstAsync<{ total: number }>(
        'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE cropId = ? AND strftime(\'%Y\', expenseDate) = ?',
        [cropId, year]
      );

      const harvestResult = await this.db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(COALESCE(actualRevenue, estimatedRevenue)), 0) as total
         FROM harvests WHERE cropId = ? AND strftime('%Y', harvestDate) = ?`,
        [cropId, year]
      );

      const expense = expenseResult?.total || 0;
      const revenue = harvestResult?.total || 0;
      const profit = this.calculationService.calculateProfit(revenue, expense);
      const profitMargin = this.calculationService.calculateProfitMargin(revenue, expense);

      return {
        cropId,
        cropName: crop.name,
        revenue,
        expense,
        profit,
        profitMargin,
      };
    } catch (error) {
      throw new Error(
        `Failed to get crop summary for year: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getExpenseBreakdown(cropId?: string): Promise<ExpenseBreakdown[]> {
    try {
      let query = 'SELECT expenseType, COALESCE(SUM(amount), 0) as total FROM expenses';
      const params: any[] = [];

      if (cropId) {
        query += ' WHERE cropId = ?';
        params.push(cropId);
      }

      query += ' GROUP BY expenseType';

      const results = await this.db.getAllAsync<{ expenseType: string; total: number }>(query, params);

      const total = results.reduce((sum, r) => sum + r.total, 0);

      return results.map((r) => ({
        type: r.expenseType as any,
        amount: r.total,
        percentage: total > 0 ? Math.round((r.total / total) * 10000) / 100 : 0,
      }));
    } catch (error) {
      throw new Error(
        `Failed to get expense breakdown: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  private getMonthsForQuarter(year: string, quarter: number): string[] {
    const startMonth = (quarter - 1) * 3 + 1;
    return [
      `${year}-${String(startMonth).padStart(2, '0')}`,
      `${year}-${String(startMonth + 1).padStart(2, '0')}`,
      `${year}-${String(startMonth + 2).padStart(2, '0')}`,
    ];
  }
}
