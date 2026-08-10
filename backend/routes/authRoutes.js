const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  getAllUsers,
  getTeamMembers,
  getSameSanghMembers,
  forgotPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/profile', protect, getProfile);
router.get('/users', protect, getAllUsers);
router.get('/team-members', protect, getTeamMembers);  // Leader ke under mapped employees
router.get('/same-sangh-members', protect, getSameSanghMembers);  // Employees in the same sangh
router.get('/test123', (req, res) => {
  res.send('WORKING');
});
module.exports = router;
// console.log("AUTH ROUTES LOADED");
// console.log(router.stack.map(r => r.route?.path));