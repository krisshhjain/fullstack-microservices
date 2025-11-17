const express = require('express');
const dotenv = require('dotenv');
const { createClient } = require('redis');
dotenv.config();

const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const userDashboard = require('./routes/userDashboard');
const adminDashboard = require('./routes/adminDashboard');
const { setRedisClient } = require('./controller/authController');

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

// Initialize Redis
const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = process.env.REDIS_PORT || 6379;
const redisClient = createClient({
  url: `redis://${redisHost}:${redisPort}`
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));
redisClient.on('connect', () => console.log('Connected to Redis'));

redisClient.connect().then(() => {
  setRedisClient(redisClient);
}).catch(err => {
  console.error('Failed to connect to Redis:', err);
});

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard/user', userDashboard);
app.use('/api/dashboard/admin', adminDashboard);

app.get('/', (req, res) => res.send('User service running'));

app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});
