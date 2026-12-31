const router = require('express').Router();
const protect = require('../middleware/auth');
const ctrl = require('../controllers/taskController');

router.use(protect);

// these need to come before /:id
router.get('/stats', ctrl.getStats);
router.delete('/completed', ctrl.clearCompleted);
router.patch('/reorder', ctrl.reorderTasks);

router.route('/').get(ctrl.getTasks).post(ctrl.createTask);

router.route('/:id').get(ctrl.getTask).put(ctrl.updateTask).delete(ctrl.deleteTask);

router.patch('/:id/toggle', ctrl.toggleTask);

module.exports = router;
