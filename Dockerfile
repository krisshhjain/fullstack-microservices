# Use official Node.js LTS image
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy full backend code
COPY . .

# Expose correct port (match your server.js)
EXPOSE 5000

# Default command
CMD ["node", "server.js"] 
