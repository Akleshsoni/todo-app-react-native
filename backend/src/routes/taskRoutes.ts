import { Router } from 'express';
import {
  createTask,
  getTasks,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
} from '../controllers/taskController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All task routes require a valid JWT
router.use(authenticate);

router.post('/', createTask);
router.get('/', getTasks);
router.patch('/:id', updateTask);
router.patch('/:id/toggle', toggleTaskCompletion);
router.delete('/:id', deleteTask);

export default router;
