const express = require('express');
const router = express.Router();
const { getRooms, createRoom, getMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/rooms', getRooms);
router.post('/rooms', createRoom);
router.get('/rooms/:roomId/messages', getMessages);

module.exports = router;
