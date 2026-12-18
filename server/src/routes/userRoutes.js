const r = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { profileSchema, passwordSchema } = require('../validators/authValidator');
r.use(protect);
r.patch('/me', validate(profileSchema), c.updateMe);
r.patch('/me/password', validate(passwordSchema), c.changePassword);
module.exports = r;
