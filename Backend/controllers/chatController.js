const ChatMessage = require('../models/ChatMessage');
const Trip = require('../models/Trip'); // Ensure Trip model is imported

// Send a message
async function sendMessage(req, res) {
  try {
    const { receiver, message, trip } = req.body;
    if (!receiver || !message) {
      return res.status(400).json({ message: 'Receiver and message are required' });
    }
    const chatMessage = new ChatMessage({
      sender: req.user.id,
      receiver,
      message,
      trip,
    });
    await chatMessage.save();
    res.status(201).json(chatMessage);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Get messages between two users (optionally for a trip)
async function getMessages(req, res) {
 
  try {
    const { userId, trip } = req.query;
    if (!userId || !trip) {
      return res.status(400).json({ message: 'userId and trip are required' });
    }
    const filter = {
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId, receiver: req.user.id },
      ],
      trip,
    };
    const messages = await ChatMessage.find(filter).sort({ createdAt: 1 });
    console.log('Returning messages:', messages);
    res.setHeader('Content-Type', 'application/json');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

module.exports = {
  sendMessage,
  getMessages,
}; 