# Use official Node.js image
FROM node:18

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the code
COPY . .

# Expose port (change if your app uses a different port)
EXPOSE 8080

# Start the app (change if your entry point is different)
CMD ["npm", "start"]
