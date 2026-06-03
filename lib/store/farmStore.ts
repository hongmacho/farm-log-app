import { create } from 'zustand';
import { Crop, Task, Expense, Harvest } from '../types';

interface FarmStore {
  crops: Crop[];
  tasks: Task[];
  expenses: Expense[];
  harvests: Harvest[];
  setCrops: (crops: Crop[]) => void;
  setTasks: (tasks: Task[]) => void;
  setExpenses: (expenses: Expense[]) => void;
  setHarvests: (harvests: Harvest[]) => void;
  addCrop: (crop: Crop) => void;
  updateCrop: (crop: Crop) => void;
  removeCrop: (id: string) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (id: string) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  removeExpense: (id: string) => void;
  addHarvest: (harvest: Harvest) => void;
  updateHarvest: (harvest: Harvest) => void;
  removeHarvest: (id: string) => void;
}

export const useFarmStore = create<FarmStore>((set) => ({
  crops: [],
  tasks: [],
  expenses: [],
  harvests: [],

  setCrops: (crops) => set({ crops }),
  setTasks: (tasks) => set({ tasks }),
  setExpenses: (expenses) => set({ expenses }),
  setHarvests: (harvests) => set({ harvests }),

  addCrop: (crop) => set((state) => ({ crops: [...state.crops, crop] })),
  updateCrop: (crop) =>
    set((state) => ({
      crops: state.crops.map((c) => (c.id === crop.id ? crop : c)),
    })),
  removeCrop: (id) =>
    set((state) => ({
      crops: state.crops.filter((c) => c.id !== id),
      tasks: state.tasks.filter((t) => t.cropId !== id),
      expenses: state.expenses.filter((e) => e.cropId !== id),
      harvests: state.harvests.filter((h) => h.cropId !== id),
    })),

  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (task) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
    })),
  removeTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      expenses: state.expenses.filter((e) => e.taskId !== id),
    })),

  addExpense: (expense) => set((state) => ({ expenses: [...state.expenses, expense] })),
  updateExpense: (expense) =>
    set((state) => ({
      expenses: state.expenses.map((e) => (e.id === expense.id ? expense : e)),
    })),
  removeExpense: (id) =>
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== id),
    })),

  addHarvest: (harvest) => set((state) => ({ harvests: [...state.harvests, harvest] })),
  updateHarvest: (harvest) =>
    set((state) => ({
      harvests: state.harvests.map((h) => (h.id === harvest.id ? harvest : h)),
    })),
  removeHarvest: (id) =>
    set((state) => ({
      harvests: state.harvests.filter((h) => h.id !== id),
    })),
}));
