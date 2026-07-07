FROM node:18-alpine

WORKDIR /app

# Install dependencies for the editor backend
COPY utilities/family-editor/package*.json ./utilities/family-editor/
RUN cd utilities/family-editor && npm install --production

# Copy the rest of the game and editor files
COPY . .

# Expose the backend port
EXPOSE 3042

# Start the server
WORKDIR /app/utilities/family-editor
CMD ["node", "server.js"]
