#!/bin/bash

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Court Rules India - Setup Guide${NC}"
echo -e "${GREEN}========================================${NC}\n"

echo -e "${YELLOW}Step 1: Install Dependencies${NC}"
echo "Running: npm install"
npm install

if [ $? -ne 0 ]; then
  echo -e "${RED}❌ Failed to install dependencies${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Dependencies installed${NC}\n"

echo -e "${YELLOW}Step 2: Create .env file${NC}"
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo -e "${GREEN}✅ .env file created${NC}"
  echo -e "${RED}⚠️  Please update .env with your PostgreSQL credentials${NC}"
else
  echo -e "${GREEN}✅ .env file already exists${NC}"
fi
echo ""

echo -e "${YELLOW}Step 3: Run Database Migrations${NC}"
echo "Running: npx prisma migrate dev --name init"
npx prisma migrate dev --name init

if [ $? -ne 0 ]; then
  echo -e "${RED}❌ Failed to run migrations${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Database migrations completed${NC}\n"

echo -e "${YELLOW}Step 4: Seed Sample Data${NC}"
echo "Running: npm run seed"
npm run seed

if [ $? -ne 0 ]; then
  echo -e "${RED}❌ Failed to seed data${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Sample data seeded${NC}\n"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✨ Setup Complete!${NC}"
echo -e "${GREEN}========================================${NC}\n"
echo -e "Start the server with: ${YELLOW}npm run dev${NC}"
echo -e "Then visit: ${YELLOW}http://localhost:3000${NC}\n"
