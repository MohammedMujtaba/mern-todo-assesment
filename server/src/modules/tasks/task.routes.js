import { Router } from 'express';
import validate from '../../middlewares/validate.middleware.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import * as taskController from './task.controller.js';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  reorderTasksSchema,
  getTasksQuerySchema,
  deleteCompletedQuerySchema,
} from './task.validation.js';

const router = Router();

router.use(authenticate);

router.get('/stats', taskController.getTaskStats);
router.delete(
  '/completed',
  validate(deleteCompletedQuerySchema, 'query'),
  taskController.deleteCompletedTasks
);
router.patch('/reorder', validate(reorderTasksSchema), taskController.reorderTasks);

router
  .route('/')
  .get(validate(getTasksQuerySchema, 'query'), taskController.getAllTasks)
  .post(validate(createTaskSchema), taskController.createTask);

router
  .route('/:id')
  .all(validate(taskIdSchema, 'params'))
  .get(taskController.getTaskById)
  .put(validate(updateTaskSchema), taskController.updateTask)
  .delete(taskController.deleteTask);

router.patch('/:id/toggle', validate(taskIdSchema, 'params'), taskController.toggleTaskStatus);

export default router;
