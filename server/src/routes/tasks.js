const router = require('express').Router();
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const schemas = require('../validators/taskValidator');
const ctrl = require('../controllers/taskController');

router.use(protect);

// these need to come before /:id
router.get('/stats', ctrl.getStats);
router.delete('/completed', ctrl.clearCompleted);
router.patch('/reorder', validate(schemas.reorder), ctrl.reorderTasks);

router
  .route('/')
  .get(validate(schemas.listQuery, 'query'), ctrl.getTasks)
  .post(validate(schemas.createTask), ctrl.createTask);

router
  .route('/:id')
  .all(validate(schemas.taskId, 'params'))
  .get(ctrl.getTask)
  .put(validate(schemas.updateTask), ctrl.updateTask)
  .delete(ctrl.deleteTask);

router.patch('/:id/toggle', validate(schemas.taskId, 'params'), ctrl.toggleTask);

module.exports = router;
