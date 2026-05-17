const router = require('express').Router();
const { getHabits, createHabit, updateHabit, deleteHabit } = require('../controllers/habitController.js');
const { protect } = require('../middlewares/authMiddleware.js');

router.use(protect);
router.route('/').get(getHabits).post(createHabit);
router.route('/:id').put(updateHabit).delete(deleteHabit);

module.exports = router;