require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { ChatRoom } = require('./src/models/Chat');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Join a private chat room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User joined room: ${roomId}`);
  });

  // Handle message sending
  socket.on('send_message', async ({ roomId, senderId, content }) => {
    try {
      const room = await ChatRoom.findById(roomId);
      if (room) {
        const newMessage = {
          senderId,
          content,
          createdAt: new Date(),
        };

        room.messages.push(newMessage);
        await room.save();

        // Broadcast back to room
        io.to(roomId).emit('receive_message', newMessage);
      }
    } catch (error) {
      console.error('Error emitting message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const startServer = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
