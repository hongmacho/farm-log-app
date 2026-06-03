import { SQLiteDatabase } from 'expo-sqlite';
import { Expense, ExpenseInput } from '../types';
import { generateId } from '../utils/idUtils';

export class ExpenseService {
  constructor(private db: SQLiteDatabase) {}

  async createExpense(input: ExpenseInput): Promise<Expense> {
    try {
      const id = generateId();
      const now = new Date().toISOString();

      const expense: Expense = {
        id,
        taskId: input.taskId,
        cropId: input.cropId,
        expenseType: input.expenseType,
        itemName: input.itemName,
        amount: input.amount,
        quantity: input.quantity,
        unit: input.unit,
        expenseDate: input.expenseDate,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      };

      await this.db.runAsync(
        `INSERT INTO expenses (id, taskId, cropId, expenseType, itemName, amount, quantity, unit, expenseDate, notes, createdAt, updatedAt, syncStatus)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          expense.id,
          expense.taskId ?? null,
          expense.cropId,
          expense.expenseType,
          expense.itemName ?? null,
          expense.amount,
          expense.quantity ?? null,
          expense.unit ?? null,
          expense.expenseDate,
          expense.notes ?? null,
          expense.createdAt,
          expense.updatedAt,
          expense.syncStatus,
        ]
      );

      return expense;
    } catch (error) {
      throw new Error(`Failed to create expense: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getExpense(id: string): Promise<Expense | null> {
    try {
      const result = await this.db.getFirstAsync<Expense>('SELECT * FROM expenses WHERE id = ?', [id]);
      return result || null;
    } catch (error) {
      throw new Error(`Failed to get expense: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getExpensesByCrop(cropId: string): Promise<Expense[]> {
    try {
      const expenses = await this.db.getAllAsync<Expense>(
        'SELECT * FROM expenses WHERE cropId = ? ORDER BY expenseDate DESC',
        [cropId]
      );
      return expenses;
    } catch (error) {
      throw new Error(`Failed to get expenses by crop: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTotalExpenseByCrop(cropId: string): Promise<number> {
    try {
      const result = await this.db.getFirstAsync<{ total: number }>(
        'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE cropId = ?',
        [cropId]
      );
      return result?.total || 0;
    } catch (error) {
      throw new Error(
        `Failed to get total expense: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getAllExpenses(): Promise<Expense[]> {
    try {
      const expenses = await this.db.getAllAsync<Expense>(
        'SELECT * FROM expenses ORDER BY expenseDate DESC'
      );
      return expenses;
    } catch (error) {
      throw new Error(`Failed to get all expenses: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateExpense(id: string, input: Partial<ExpenseInput>): Promise<Expense> {
    try {
      const expense = await this.getExpense(id);
      if (!expense) {
        throw new Error('Expense not found');
      }

      const updated: Expense = {
        ...expense,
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
        `UPDATE expenses SET ${fields}, updatedAt = ?, syncStatus = ? WHERE id = ?`,
        values
      );

      return updated;
    } catch (error) {
      throw new Error(`Failed to update expense: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteExpense(id: string): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete expense: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
