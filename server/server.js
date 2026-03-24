const express = require('express');
const dotenv = require('dotenv');
const path = require('path'); // ✅ Add this
const connectDb = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const memberRoutes = require('./routes/memberRoutes');
const commentRoutes = require('./routes/commentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userRoutes = require('./routes/userRoutes');
const cors = require('cors');
const mongoose = require('mongoose');

dotenv.config();
connectDb();

const app = express();

app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(cors({ origin: 'http://localhost:5173' }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects', memberRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/tasks', commentRoutes);
app.use('/api/notifications', notificationRoutes);

app.use('/api/users', userRoutes);
app.use(errorHandler);

// Serve frontend build
app.use(express.static(path.join(__dirname, '../client/dist')));

// Serve index.html on all unknown routes (for frontend routing)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(process.env.PORT || 5000, () => {
    console.log(`server is running on port ${process.env.PORT || 5000}`);
});