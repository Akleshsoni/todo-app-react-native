import api from './api';
import { Task, SortOption } from '../types';

export interface TaskInput {
  title: string;
  description?: string;
  dateTime: string;
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  category?: string;
}

export const fetchTasks = async (sortBy: SortOption = 'smart'): Promise<Task[]> => {
  const { data } = await api.get<{ tasks: Task[] }>('/tasks', { params: { sortBy } });
  return data.tasks;
};

export const createTaskRequest = async (input: TaskInput): Promise<Task> => {
  const { data } = await api.post<{ task: Task }>('/tasks', input);
  return data.task;
};

export const updateTaskRequest = async (
  id: string,
  input: Partial<TaskInput>
): Promise<Task> => {
  const { data } = await api.patch<{ task: Task }>(`/tasks/${id}`, input);
  return data.task;
};

export const toggleTaskRequest = async (id: string): Promise<Task> => {
  const { data } = await api.patch<{ task: Task }>(`/tasks/${id}/toggle`);
  return data.task;
};

export const deleteTaskRequest = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};
