const Message = require('../models/Message')

// GET /api/messages/:userId — do users ke beech ke messages
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params
    const myId = req.user._id

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: userId },
        { sender: userId, receiver: myId },
      ],
    })
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort({ createdAt: 1 })

    res.json(messages)
  } catch (error) {
    console.error('Get messages error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

// POST /api/messages — naya message save karo
const sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body

    if (!receiverId || !text?.trim()) {
      return res.status(400).json({ message: 'Receiver and text are required' })
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      text: text.trim(),
    })

    await message.populate('sender', 'name email')
    await message.populate('receiver', 'name email')

    res.status(201).json(message)
  } catch (error) {
    console.error('Send message error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


const deleteChat = async (req, res) => {
  try {
    const { userId } = req.params
    const myId = req.user._id

    const result = await Message.deleteMany({
      $or: [
        { sender: myId, receiver: userId },
        { sender: userId, receiver: myId },
      ],
    })

    res.json({ message: 'Chat deleted', deletedCount: result.deletedCount })
  } catch (error) {
    console.error('Delete chat error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

// ← export mein deleteChat add hai?
module.exports = { getMessages, sendMessage, deleteChat }



// // DELETE /api/messages/:userId — dono users ke beech sari chat delete
// const deleteChat = async (req, res) => {
//   try {
//     const { userId } = req.params
//     const myId = req.user._id

//     const result = await Message.deleteMany({
//       $or: [
//         { sender: myId, receiver: userId },
//         { sender: userId, receiver: myId },
//       ],
//     })

//     res.json({
//       message: 'Chat deleted successfully',
//       deletedCount: result.deletedCount,
//     })
//   } catch (error) {
//     console.error('Delete chat error:', error)
//     res.status(500).json({ message: 'Server error' })
//   }
// }

// module.exports = { getMessages, sendMessage, deleteChat }  // ← export mein add karo

