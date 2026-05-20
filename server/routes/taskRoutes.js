const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getDashboardMetrics,
} = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/dashboard', getDashboardMetrics);

router.route('/')
  .post(adminOnly, createTask)
  .get(getTasks);

router.route('/:id')
  .put(updateTask)
  .delete(adminOnly, deleteTask);

module.exports = router;
