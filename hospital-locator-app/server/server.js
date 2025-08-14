// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// require('dotenv').config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Import routes
// const hospitalRoutes = require('./routes/hospitalRoutes');
// app.use('/api/hospitals', hospitalRoutes);

// // Connect to DB and start server
// mongoose.connect(process.env.MONGO_URI)
// .then(() => app.listen(5000, () => console.log('Server running on port 5000')))
// .catch(err => console.error(err));
// server/server.js

const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const socketio = require('socket.io');
require('dotenv').config();
const adminRoutes = require('./routes/admin');
const Hospital = require('./models/Hospital');
const hospitalRoutes = require('./routes/hospitalRoutes');
const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Connect to DB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// API Routes
app.use('/api/hospitals', require('./routes/hospitalRoutes'));
app.use('/api/auth', require('./routes/auth'));
app.use('/admin', adminRoutes);
app.use('/api/hospitals', hospitalRoutes);
// Socket.io setup
io.on('connection', (socket) => {
  console.log('✅ Client connected');

  socket.on('updateBeds', async ({ id, available }) => {
    try {
      const hospital = await Hospital.findByIdAndUpdate(
        id,
        { 'beds.available': available },
        { new: true }
      );
      io.emit('bedsUpdated', hospital); // broadcast to all clients
    } catch (err) {
      console.error('Socket error:', err.message);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
