import { Response } from 'express';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';

// POST /api/tasks
export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, dateTime, deadline, priority, category } = req.body;

    if (!title || !dateTime || !deadline) {
      res.status(400).json({ message: 'Title, dateTime and deadline are required' });
      return;
    }

    const task = await Task.create({
      user: req.userId,
      title,
      description,
      dateTime,
      deadline,
      priority,
      category,
    });

    res.status(201).json({ task });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
};

// GET /api/tasks
// Supports optional query params: ?status=completed|pending, ?category=, ?sortBy=smart|deadline|priority|createdAt
export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, category, sortBy } = req.query as {
      status?: string;
      category?: string;
      sortBy?: string;
    };

    const filter: Record<string, any> = { user: req.userId };
    if (status === 'completed') filter.isCompleted = true;
    if (status === 'pending') filter.isCompleted = false;
    if (category) filter.category = category;

    let tasks = await Task.find(filter);

    tasks = sortTasks(tasks, sortBy || 'smart');

    res.status(200).json({ count: tasks.length, tasks });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
};

// PATCH /api/tasks/:id
export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    const allowedFields = [
      'title',
      'description',
      'dateTime',
      'deadline',
      'priority',
      'category',
      'isCompleted',
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (task as any)[field] = req.body[field];
      }
    });

    await task.save();
    res.status(200).json({ task });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
};

// PATCH /api/tasks/:id/toggle
export const toggleTaskCompletion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    task.isCompleted = !task.isCompleted;
    await task.save();
    res.status(200).json({ task });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to toggle task', error: error.message });
  }
};

// DELETE /api/tasks/:id
export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
};

/**
 * BONUS: "Smart sort" mixes deadline urgency, scheduled time and priority into
 * a single weighted score so the most pressing tasks bubble to the top.
 *
 * Scoring approach:
 * - Overdue / soon-due tasks score higher via an inverse-time-remaining term.
 * - Priority contributes a flat weighted bonus (high > medium > low).
 * - Completed tasks always sort last regardless of score.
 */
const PRIORITY_WEIGHT: Record<string, number> = { high: 3, medium: 2, low: 1 };

function sortTasks(tasks: any[], sortBy: string) {
  const now = Date.now();

  if (sortBy === 'deadline') {
    return tasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }

  if (sortBy === 'priority') {
    return tasks.sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);
  }

  if (sortBy === 'createdAt') {
    return tasks.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }

  // Default: "smart" mixed sort
  const score = (task: any): number => {
    const hoursRemaining = (new Date(task.deadline).getTime() - now) / (1000 * 60 * 60);
    // Urgency term: closer/overdue deadlines produce a larger positive number.
    // Clamp to avoid division blowing up when hoursRemaining is ~0.
    const urgency = 100 / Math.max(hoursRemaining, 0.5);
    const priorityBonus = PRIORITY_WEIGHT[task.priority] * 15;
    return urgency + priorityBonus;
  };

  return tasks.sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    return score(b) - score(a);
  });
}
