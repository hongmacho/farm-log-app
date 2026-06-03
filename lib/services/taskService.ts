import { SQLiteDatabase } from 'expo-sqlite';
import { Task, TaskInput } from '../types';
import { generateId } from '../utils/idUtils';

export class TaskService {
  constructor(private db: SQLiteDatabase) {}

  async createTask(input: TaskInput): Promise<Task> {
    try {
      const id = generateId();
      const now = new Date().toISOString();

      const task: Task = {
        id,
        cropId: input.cropId,
        taskType: input.taskType,
        taskDate: input.taskDate,
        taskTime: input.taskTime,
        location: input.location,
        photoPath: input.photoPath,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      };

      await this.db.runAsync(
        `INSERT INTO tasks (id, cropId, taskType, taskDate, taskTime, location, photoPath, notes, createdAt, updatedAt, syncStatus)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          task.id,
          task.cropId,
          task.taskType,
          task.taskDate,
          task.taskTime ?? null,
          task.location ?? null,
          task.photoPath ?? null,
          task.notes ?? null,
          task.createdAt,
          task.updatedAt,
          task.syncStatus,
        ]
      );

      return task;
    } catch (error) {
      throw new Error(`Failed to create task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTask(id: string): Promise<Task | null> {
    try {
      const result = await this.db.getFirstAsync<Task>('SELECT * FROM tasks WHERE id = ?', [id]);
      return result || null;
    } catch (error) {
      throw new Error(`Failed to get task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTasksByCrop(cropId: string): Promise<Task[]> {
    try {
      const tasks = await this.db.getAllAsync<Task>(
        'SELECT * FROM tasks WHERE cropId = ? ORDER BY taskDate DESC',
        [cropId]
      );
      return tasks;
    } catch (error) {
      throw new Error(`Failed to get tasks by crop: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getAllTasks(): Promise<Task[]> {
    try {
      const tasks = await this.db.getAllAsync<Task>('SELECT * FROM tasks ORDER BY taskDate DESC');
      return tasks;
    } catch (error) {
      throw new Error(`Failed to get all tasks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateTask(id: string, input: Partial<TaskInput>): Promise<Task> {
    try {
      const task = await this.getTask(id);
      if (!task) {
        throw new Error('Task not found');
      }

      const updated: Task = {
        ...task,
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
        `UPDATE tasks SET ${fields}, updatedAt = ?, syncStatus = ? WHERE id = ?`,
        values
      );

      return updated;
    } catch (error) {
      throw new Error(`Failed to update task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteTask(id: string): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
    } catch (error) {
      throw new Error(`Failed to delete task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
