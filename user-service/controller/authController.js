const User = require('../models/User');
const jwt = require('jsonwebtoken');

let redisClient = null;

const setRedisClient = (client) => {
  redisClient = client;
};

const generateToken = (user) => {
  const payload = { id: user._id, email: user.email };
  const secret = process.env.JWT_SECRET || 'dev-secret';
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

const register = async (req, res) => {
  try {
    const { name, email, password, age, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const user = new User({ name, email, password, age, role });
    await user.save();
    const token = generateToken(user);
    
    // Cache user session in Redis (7 days TTL)
    if (redisClient) {
      const cacheKey = `session:${user._id}`;
      await redisClient.setEx(cacheKey, 604800, JSON.stringify({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }));
    }
    
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email }, token });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Try to get user from cache first
    if (redisClient) {
      const cacheKey = `user:email:${email}`;
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log(`Cache hit: ${cacheKey}`);
        const cachedUser = JSON.parse(cached);
        const user = await User.findById(cachedUser.id);
        if (user) {
          const isMatch = await user.comparePassword(password);
          if (isMatch) {
            const token = generateToken(user);
            // Update session cache
            await redisClient.setEx(`session:${user._id}`, 604800, JSON.stringify({
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role
            }));
            return res.json({ user: { id: user._id, name: user.name, email: user.email }, token });
          }
        }
      }
    }
    
    // Cache miss or invalid - fetch from DB
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Cache user email lookup for future logins
    if (redisClient) {
      await redisClient.setEx(`user:email:${email}`, 3600, JSON.stringify({ id: user._id }));
      await redisClient.setEx(`session:${user._id}`, 604800, JSON.stringify({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }));
    }

    const token = generateToken(user);
    res.json({ user: { id: user._id, name: user.name, email: user.email }, token });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { register, login, setRedisClient };
