const r = require('express').Router();
const c = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
r.use(protect);
r.get('/', c.list);
r.patch('/read-all', c.markAllRead); // must be declared before /:id/read
r.patch('/:id/read', c.markRead);
module.exports = r;
