const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getMe,
  updateDetails,
  updatePassword 
} = require('../controllers/auth');

// Register user
router.post('/register', register);

// Login user
router.post('/login', login);

// Get current logged in user
router.get('/me', getMe);

// Update user details
router.put('/updatedetails', updateDetails);

// Update password
router.put('/updatepassword', updatePassword);

module.exports = router;
