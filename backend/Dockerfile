FROM node:20-alpine

WORKDIR /app

# Copy dependency manifests (root + workspaces)
COPY package.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

# Install all dependencies (workspaces hoists to root node_modules)
RUN npm install

# Copy source code
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Build frontend then backend (frontend outputs to backend/dist/public)
RUN npm run build -w frontend && npm run build -w backend

EXPOSE 5000

CMD ["node", "backend/dist/server.js"]
