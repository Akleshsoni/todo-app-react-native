export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  dateTime: string; // ISO string
  deadline: string; // ISO string
  priority: Priority;
  isCompleted: boolean;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export type SortOption = 'smart' | 'deadline' | 'priority' | 'createdAt';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  TaskList: undefined;
  TaskForm: { task?: Task } | undefined;
};
