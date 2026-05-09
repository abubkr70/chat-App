const express = require('express')
const User = require('../models/User')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// GET /api/users — saare users (khud ke alawa)
router.get('/', protect, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('-password')
      .sort({ name: 1 })
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
