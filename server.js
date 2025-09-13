const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');


const app = express();
const PORT = process.env.PORT || 8000;

// Connect to MongoDB
mongoose.connect('mongodb+srv://festival:gkWTPw6NgJcvYvuJ@cluster0.r53dif2.mongodb.net/NewWaveDB?retryWrites=true&w=majority&appName=Cluster0', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.once('open', () => console.log('Connected to MongoDB Atlas'));
db.on('error', err => console.log('MongoDB error:', err));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '/client/build')));

//NEW: Wrap server and initialize Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' },
});

//NEW: log when a client connects
io.on('connection', (socket) => {
    console.log('New socket!');
});

//NEW: attach io to every request so controllers can use it
app.use((req, res, next) => {
    req.io = io;
    next();
});


// Import route files
const testimonialsRoutes = require('./routes/testimonials.routes');
const concertsRoutes = require('./routes/concerts.routes');
const seatsRoutes = require('./routes/seats.routes');

// Use routes with /api prefix
app.use('/api', testimonialsRoutes);
app.use('/api', concertsRoutes);
app.use('/api', seatsRoutes);

// Serve the React app for specific routes
app.get('', (req, res) => {
    res.sendFile(path.join(__dirname, '/client/build/index.html'));
});

app.get(["/", "/prices", "/order-a-ticket"], (req, res) => {
    res.sendFile(path.join(__dirname, "client", "build", "index.html"));
});

// Start the server
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
