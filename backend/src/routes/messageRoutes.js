// const express = require('express')
// const { getMessages, sendMessage } = require('../controllers/messageController')
// const { protect } = require('../middleware/authMiddleware')

// const router = express.Router()

// router.get('/:userId', protect, getMessages)
// router.post('/', protect, sendMessage)
// router.delete('/:userId', protect, deleteChat)  

// module.exports = router





const express = require('express')
const { getMessages, sendMessage, deleteChat } = require('../controllers/messageController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/:userId', protect, getMessages)
router.post('/', protect, sendMessage)
router.delete('/:userId', protect, deleteChat)  // ← yeh line hai?

module.exports = router