const r = require('express').Router();
const c = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { parseUploads, saveUploads } = require('../middleware/uploadMiddleware');
const v = require('../validators/complaintValidator');

r.use(protect);
r.post('/', parseUploads, validate(v.createComplaintSchema), saveUploads, c.create);
r.get('/my', c.mine);
r.get('/my/summary', c.summary);
r.get('/:id', c.getOne);
r.patch('/:id', validate(v.updateComplaintSchema), c.update);
r.post('/:id/comments', validate(v.commentSchema), c.addComment);
r.get('/:id/history', c.history);
r.post('/:id/reopen', validate(v.reopenSchema), c.reopen);
module.exports = r;
