#!/usr/bin/env bash
# setup.sh — First-time setup script for Campus Lost & Found Portal
# Usage: chmod +x setup.sh && ./setup.sh

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Colour

echo -e "${BLUE}"
echo "  ╔═══════════════════════════════════════╗"
echo "  ║   Campus Lost & Found Portal Setup    ║"
echo "  ╚═══════════════════════════════════════╝"
echo -e "${NC}"

# 1. Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install v16+ from https://nodejs.org"
  exit 1
fi
echo -e "${GREEN}✓${NC} Node.js $(node -v) found"

# 2. Check MongoDB (optional — user might use Atlas)
if command -v mongod &> /dev/null; then
  echo -e "${GREEN}✓${NC} MongoDB $(mongod --version | head -1) found"
else
  echo -e "${YELLOW}⚠${NC}  MongoDB not found locally — make sure you set MONGO_URI to an Atlas connection string in server/.env"
fi

# 3. Install root deps (concurrently)
echo ""
echo "📦 Installing root dependencies…"
npm install

# 4. Install server deps
echo "📦 Installing server dependencies…"
cd server && npm install && cd ..

# 5. Install client deps
echo "📦 Installing client dependencies…"
cd client && npm install && cd ..

# 6. Create .env if missing
if [ ! -f server/.env ]; then
  cp server/.env.example server/.env
  echo ""
  echo -e "${YELLOW}⚠  Created server/.env from .env.example"
  echo "   Please edit server/.env and set your MONGO_URI and JWT_SECRET before running.${NC}"
else
  echo -e "${GREEN}✓${NC} server/.env already exists"
fi

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Edit ${YELLOW}server/.env${NC} with your MongoDB URI and a secret key"
echo "  2. (Optional) Seed demo data:  cd server && npm run seed"
echo "  3. Start both servers:         npm run dev"
echo ""
echo "  App will open at: ${BLUE}http://localhost:3000${NC}"
echo ""
