const express = require('express');
const authMiddleware = require('../middleware/auth')
const authorize = require('../middleware/authorize')

const router = express.Router();

const {
  getUsers,
  getUser, 
  createUser,
  updateUser,
  deleteUser,
  getUserStats
} = require('../controllers/users.controller');

router.get('/', getUsers);
router.get('/stats', getUserStats)
router.get('/:id', getUser);

router.post(
  '/',
  authMiddleware, // Kontrollera att användaren är inloggad.
  authorize(1),   // Endast administratörer får skapa användare.
  createUser      // Skapa användaren när kontrollerna passerat.
);

router.put(
  '/:id',
  authMiddleware, 
  updateUser
);

router.delete(
  '/:id',
  authMiddleware, 
  authorize(1),   // Admin only
  deleteUser
);

module.exports = router;