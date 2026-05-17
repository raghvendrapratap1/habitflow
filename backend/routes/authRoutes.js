const router = require('express').Router();
const { register, login, getMe } = require('../controllers/authControllers.js');
const { protect } = require('../middlewares/authMiddleware.js');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;