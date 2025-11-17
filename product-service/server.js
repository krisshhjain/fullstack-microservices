const express = require('express');
const dotenv = require('dotenv');
const { createClient } = require('redis');
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const { setRedisClient } = require('./controller/productController');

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

app.use('/api/products', productRoutes);

app.get('/', (req, res) => res.send('Product service running'));

app.listen(PORT, () => {
  console.log(`Product service is running on port ${PORT}`);
});