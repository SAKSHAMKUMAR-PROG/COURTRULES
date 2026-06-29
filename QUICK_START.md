# 🚀 Quick Start Guide - Court Rules India

Get your Indian Legal Reference website running in 5 minutes!

## Prerequisites ✅

- **Node.js** v16 or higher ([Download](https://nodejs.org/))
- **PostgreSQL** v12 or higher ([Download](https://www.postgresql.org/download/))
- **npm** (comes with Node.js)

## Quick Setup (Windows)

### 1️⃣ Configure PostgreSQL Database

Open PostgreSQL (pgAdmin or psql) and run:

```sql
CREATE DATABASE courtrules;
```

### 2️⃣ Update Environment Variables

Edit `.env` file and update these lines:

```
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/courtrules"
DIRECT_URL="postgresql://postgres:your_password@localhost:5432/courtrules"
PORT=3000
```

**Replace:**
- `postgres` with your PostgreSQL username
- `your_password` with your PostgreSQL password

### 3️⃣ Run Setup Script

Double-click `setup.bat` file, or run in Command Prompt:

```cmd
setup.bat
```

This will:
- Install dependencies
- Create database tables
- Seed sample data (5 Indian legal acts)

### 4️⃣ Start the Server

```cmd
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:3000
📚 API Documentation:
   - Acts: GET /api/acts
   - Search Sections: GET /api/sections/search?query=...
   - Bookmarks: GET /api/bookmarks/user/:userId
```

### 5️⃣ Open in Browser

Open: **http://localhost:3000**

You should see the Court Rules India homepage! 🎉

---

## Quick Setup (Mac/Linux)

```bash
# 1. Install dependencies
npm install

# 2. Copy and update .env
cp .env.example .env
# Edit .env with your database credentials

# 3. Run migrations
npx prisma migrate dev --name init

# 4. Seed data
npm run seed

# 5. Start server
npm run dev
```

Then visit: http://localhost:3000

---

## 🎯 Features Available

✅ **Search** - Find any Indian legal act or section
✅ **Browse** - View all Indian Penal Code, Criminal Procedure Code, etc.
✅ **Categories** - Filter by Criminal, Civil, Constitutional law
✅ **Details** - Read complete section text with explanations
✅ **Bookmarks** - Save favorite sections for quick access

---

## 📚 Sample Data Included

The setup automatically adds these Indian legal acts:

1. **Indian Penal Code (IPC)** - 1860
2. **Criminal Procedure Code (CrPC)** - 1973
3. **Indian Contract Act (ICA)** - 1872
4. **Constitution of India (CoI)** - 1950
5. **Indian Evidence Act (IEA)** - 1872

Each with detailed sections and explanations.

---

## 🔧 Common Issues

### ❌ "Database connection error"

**Solution:** Check .env file credentials:
```cmd
psql -U postgres
```
If you can connect to PostgreSQL, your credentials are correct.

### ❌ "Prisma client not found"

**Solution:** Run again:
```cmd
npm install
```

### ❌ "Port 3000 already in use"

**Solution:** Change PORT in .env:
```
PORT=3001
```

---

## 📖 Next Steps

1. **Add More Laws**
   - Edit `seeds/sampleData.js`
   - Add your Indian laws/acts
   - Run: `npm run seed`

2. **Customize Colors**
   - Edit `public/styles.css`
   - Change `:root` variables

3. **Add User Authentication**
   - Implement signup/login
   - Protect bookmark API routes

4. **Deploy Online**
   - Use Heroku, AWS, or DigitalOcean
   - Follow deployment section in README

---

## 🆘 Still Stuck?

Check the full documentation in [README.md](README.md)

---

**Happy coding! ⚖️📚**
