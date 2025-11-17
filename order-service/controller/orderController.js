const Order = require('../models/Order');
const amqp = require('amqplib');

let redisClient = null;

const setRedisClient = (client) => {
  redisClient = client;
};

const createOrder = async (req, res) => {
  try {
    const { userId, products, total } = req.body;
    const order = new Order({ userId, products, total });
    const saved = await order.save();

    // Invalidate orders cache
    if (redisClient) {
      await redisClient.del('orders:all');
      await redisClient.del(`orders:user:${userId}`);
    }

    // publish to RabbitMQ
    const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://rabbitmq:5672';
    const conn = await amqp.connect(RABBITMQ_URL);
    const ch = await conn.createChannel();
    const q = 'orders';
    await ch.assertQueue(q, { durable: true });
    ch.sendToQueue(q, Buffer.from(JSON.stringify({ event: 'order_created', order: saved })), { persistent: true });
    await ch.close();
    await conn.close();

    res.status(201).json(saved);
  } catch (err) {
    console.error('createOrder error', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const cacheKey = 'orders:all';
    
    // Try cache first
    if (redisClient) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log(`Cache hit: ${cacheKey}`);
        return res.json(JSON.parse(cached));
      }
    }

    // Cache miss - fetch from DB
    console.log(`Cache miss: ${cacheKey}`);
    const orders = await Order.find();
    
    // Store in cache for 5 minutes
    if (redisClient) {
      await redisClient.setEx(cacheKey, 300, JSON.stringify(orders));
    }
    
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { createOrder, getOrders, setRedisClient };
