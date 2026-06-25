const { ChatRoom } = require('../models/Chat');
const User = require('../models/User');

// @desc    Get all chat rooms for a user
// @route   GET /api/chat/rooms
// @access  Private
exports.getRooms = async (req, res) => {
  try {
    const rooms = await ChatRoom.find({
      participants: { $in: [req.user._id] },
    }).populate('participants', 'name email role');

    res.json({ success: true, data: rooms });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create or get a chat room between two users
// @route   POST /api/chat/rooms
// @access  Private
exports.createRoom = async (req, res) => {
  try {
    const { recipientId } = req.body;
    if (!recipientId) {
      return res.status(400).json({ success: false, message: 'Please provide recipientId' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ success: false, message: 'Recipient not found' });
    }

    // Find if a room already exists between these two participants
    let room = await ChatRoom.findOne({
      participants: { $all: [req.user._id, recipientId] },
    }).populate('participants', 'name email role');

    if (!room) {
      room = await ChatRoom.create({
        participants: [req.user._id, recipientId],
        messages: [],
      });
      room = await room.populate('participants', 'name email role');
    }

    res.status(201).json({ success: true, data: room });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get room message history
// @route   GET /api/chat/rooms/:roomId/messages
// @access  Private
exports.getMessages = async (req, res) => {
  try {
    const room = await ChatRoom.findById(req.params.roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Chat room not found' });
    }

    // Security check: ensure requesting user is a participant
    const isParticipant = room.participants.some(p => p.toString() === req.user._id.toString());
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this room' });
    }

    res.json({ success: true, data: room.messages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
