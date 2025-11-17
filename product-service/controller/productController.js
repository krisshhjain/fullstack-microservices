const Product = require('../models/Product');

let redisClient = null;

const setRedisClient = (client) => {
    redisClient = client;
};

const addProduct = async (req, res) => {
    try {
        const { name, description, price, brand, stock, category, imageUrl } = req.body;

        const newProduct = new Product({
            name,
            description,
            price,
            brand,
            stock,
            category,
            imageUrl
        });

        const savedProduct = await newProduct.save();
        
        // Invalidate cache when new product is added
        if (redisClient) {
            await redisClient.del('products:all');
        }
        
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error });
    }
}

const getAllProducts = async (req, res) => {
    try {
        // Try to get from cache first
        if (redisClient) {
            const cached = await redisClient.get('products:all');
            if (cached) {
                console.log('Cache hit: products:all');
                return res.status(200).json(JSON.parse(cached));
            }
        }

        // Cache miss - fetch from DB
        console.log('Cache miss: products:all');
        const products = await Product.find();
        
        // Store in cache for 5 minutes
        if (redisClient) {
            await redisClient.setEx('products:all', 300, JSON.stringify(products));
        }
        
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error });
    }
}

const getProductById = async (req, res) => {
    try {
        const cacheKey = `product:${req.params.id}`;
        
        // Try cache first
        if (redisClient) {
            const cached = await redisClient.get(cacheKey);
            if (cached) {
                console.log(`Cache hit: ${cacheKey}`);
                return res.status(200).json(JSON.parse(cached));
            }
        }

        // Cache miss - fetch from DB
        console.log(`Cache miss: ${cacheKey}`);
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        
        // Store in cache for 10 minutes
        if (redisClient) {
            await redisClient.setEx(cacheKey, 600, JSON.stringify(product));
        }
        
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error });
    }
}

module.exports = {
    addProduct,
    getAllProducts,
    getProductById,
    setRedisClient
};