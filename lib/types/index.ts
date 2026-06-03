// Common types
export type SyncStatus = 'local' | 'pending' | 'synced' | 'error';

// Crop types
export interface Crop {
  id: string;
  name: string;
  plantingDate: string | null;
  expectedHarvestDate: string | null;
  area: number;
  variety?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export type CropInput = Omit<Crop, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>;

// Task types
export type TaskType = 'planting' | 'fertilizing' | 'spraying' | 'weeding' | 'harvesting' | 'other';

export interface Task {
  id: string;
  cropId: string;
  taskType: TaskType;
  taskDate: string;
  taskTime?: string;
  location?: string;
  photoPath?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export type TaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>;

// Expense types
export type ExpenseType = 'materials' | 'labor' | 'fuel' | 'other';

export interface Expense {
  id: string;
  taskId?: string;
  cropId: string;
  expenseType: ExpenseType;
  itemName?: string;
  amount: number;
  quantity?: number;
  unit?: string;
  expenseDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export type ExpenseInput = Omit<Expense, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>;

// Harvest types
export type HarvestUnit = 'kg' | 'pieces' | 'bundle' | 'box';

export interface Harvest {
  id: string;
  cropId: string;
  harvestDate: string;
  location?: string;
  quantity: number;
  unit: HarvestUnit;
  unitPrice?: number;
  estimatedRevenue?: number;
  actualRevenue?: number;
  saleChannel?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export type HarvestInput = Omit<Harvest, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>;

// Report types
export interface CropSummary {
  cropId: string;
  cropName: string;
  revenue: number;
  expense: number;
  profit: number;
  profitMargin: number;
}

export interface Report {
  period: string;
  crops: CropSummary[];
  totalRevenue: number;
  totalExpense: number;
  totalProfit: number;
  avgProfitMargin: number;
}

export interface ExpenseBreakdown {
  type: ExpenseType;
  amount: number;
  percentage: number;
}
