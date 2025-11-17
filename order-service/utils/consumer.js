const amqp = require('amqplib');

// Attempt to connect with retries and exponential backoff
const startConsumer = async (url, maxRetries = Infinity) => {
  let attempt = 0;
  const q = 'orders';

  while (attempt < maxRetries) {
    try {
      attempt++;
      const conn = await amqp.connect(url);
      const ch = await conn.createChannel();
      await ch.assertQueue(q, { durable: true });
      console.log('Order consumer started, waiting for messages...');

      ch.consume(q, msg => {
        if (msg !== null) {
          const content = msg.content.toString();
          try {
            const parsed = JSON.parse(content);
            console.log('Received order event:', parsed.event);
            // TODO: process order event (e.g., update status, send email, etc.)
          } catch (err) {
            console.error('Failed to parse message', err);
          }
          ch.ack(msg);
        }
      }, { noAck: false });

      // keep the connection open; exit the retry loop
      return;
    } catch (err) {
      const delay = Math.min(30000, 1000 * Math.pow(2, attempt)); // cap at 30s
      console.error(`Order consumer connection attempt ${attempt} failed:`, err.message || err);
      console.log(`Retrying in ${delay}ms...`);
      // wait and retry
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

module.exports = startConsumer;
