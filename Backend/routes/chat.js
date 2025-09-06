const express = require('express');
const ChatMessage = require('../models/ChatMessage');
const auth = require('../middlewares/auth');
const chatController = require('../controllers/chatController');

const router = express.Router();

// إرسال رسالة
router.post('/', auth, chatController.sendMessage);

// جلب رسائل الشات (للسائق أو الراكب)
router.get('/', auth, chatController.getMessages);

module.exports = router; 