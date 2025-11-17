const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { createClient } = require('redis');
const orderRoutes = require('./routes/orderRoutes');
const startConsumer = require('./utils/consumer');
const { setRedisClient } = require('./controller/orderController');

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/orderdb';

mongoose.connect(MONGO_URI).then(() => {
  console.log('Order service connected to MongoDB');
}).catch(err => {
  console.error('Order service MongoDB connection error:', err);
  process.exit(1);
});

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

app.use('/api/orders', orderRoutes);

app.get('/', (req, res) => res.send('Order service running'));

app.listen(PORT, () => {
  console.log(`Order service running on port ${PORT}`);
  // start RabbitMQ consumer once server is up
  startConsumer(process.env.RABBITMQ_URL || 'amqp://rabbitmq:5672');
});
