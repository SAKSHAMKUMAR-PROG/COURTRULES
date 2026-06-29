# Court Rules India - Legal Reference Website

A comprehensive web platform for Indian lawyers to search, view, and reference all Indian legal acts, rules, and sections in one place.

## 📋 Features

✅ **Browse Indian Legal Acts** - IPC, CrPC, Contract Act, Evidence Act, Constitution, and more
✅ **Search Sections** - Full-text search across all legal sections with filters
✅ **Bookmark Laws** - Save frequently used laws and sections for quick access
✅ **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
✅ **Categorized Laws** - Filter by Criminal, Civil, Commercial, Constitutional law
✅ **Detailed Sections** - View complete section text with explanations and examples
✅ **Fast Performance** - Optimized database queries with proper indexing

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL with Prisma ORM
- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Real-time Search:** Full-text search with indexed keywords

## 📦 Installation

### Prerequisites
- Node.js (v16+)
- PostgreSQL (v12+)
- npm or yarn

### Step 1: Clone and Setup

```bash
# Navigate to project directory
cd COURTRULES

# Install dependencies
npm install
```

### Step 2: Configure Database

1. Create a PostgreSQL database:
```sql
CREATE DATABASE courtrules;
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your database credentials:
```
DATABASE_URL="postgresql://user:password@localhost:5432/courtrules"
DIRECT_URL="postgresql://user:password@localhost:5432/courtrules"
```

### Step 3: Run Migrations

```bash
# Run Prisma migrations
npm run prisma:migrate

# Or create and apply initial migration
npx prisma migrate dev --name init
```

### Step 4: Seed Sample Data

Create a seed file at `prisma/seed.js`:

```javascript
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const sampleData = require("../seeds/sampleData");

async function main() {
  for (const act of sampleData.acts) {
    const { sections, ...actData } = act;
    
    const createdAct = await prisma.legalAct.create({
      data: {
        ...actData,
        sections: {
          create: sections,
        },
      },
    });
    
    console.log(`Created: ${createdAct.name}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Then run:
```bash
npx prisma db seed
```

### Step 5: Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

The website will be available at: **http://localhost:3000**

## 📚 API Documentation

### Acts Endpoints

#### Get All Acts
```
GET /api/acts?page=1&limit=10&category=Criminal&search=
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Indian Penal Code",
      "shortName": "IPC",
      "year": 1860,
      "category": "Criminal",
      "jurisdiction": "India",
      "description": "...",
      "sections": [...]
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

#### Get Single Act
```
GET /api/acts/{id}
```

#### Get Act by Short Name
```
GET /api/acts/byName/{shortName}
```

### Sections Endpoints

#### Search Sections
```
GET /api/sections/search?query=murder&page=1&limit=20
```

#### Get Section by ID
```
GET /api/sections/{id}
```

#### Get Sections by Act
```
GET /api/sections/act/{actId}?page=1&limit=50
```

### Bookmarks Endpoints

#### Get User Bookmarks
```
GET /api/bookmarks/user/{userId}
```

#### Create Bookmark
```
POST /api/bookmarks
Content-Type: application/json

{
  "userId": "user-id",
  "actId": "act-id",
  "sectionId": "section-id",
  "notes": "Important section"
}
```

#### Delete Bookmark
```
DELETE /api/bookmarks/{bookmarkId}
```

## 📁 Project Structure

```
COURTRULES/
├── index.js                      # Server entry point
├── package.json                  # Dependencies
├── .env.example                  # Environment variables template
├── prisma/
│   ├── schema.prisma            # Database schema
│   └── migrations/              # Database migrations
├── routes/
│   ├── acts.js                  # Acts API routes
│   ├── sections.js              # Sections API routes
│   └── bookmarks.js             # Bookmarks API routes
├── public/
│   ├── index.html               # Main HTML file
│   ├── app.js                   # Frontend JavaScript
│   └── styles.css               # CSS styles
├── src/
│   └── config/
│       └── prisma.js            # Prisma client instance
└── seeds/
    └── sampleData.js            # Sample Indian legal acts data
```

## 🔍 Search Features

- **By Act Name:** Search for "IPC", "Contract Act", etc.
- **By Section Number:** Search for "Section 498A", "Article 21", etc.
- **By Keywords:** Search any legal terms and concepts
- **Filter by Category:** Criminal, Civil, Commercial, Constitutional
- **Case Insensitive:** Find laws regardless of capitalization

## 🎨 Customization

### Add More Legal Acts

Edit `seeds/sampleData.js` to add more acts:

```javascript
{
  name: "Your Act Name",
  shortName: "YAN",
  year: 2024,
  category: "Criminal",
  jurisdiction: "India",
  description: "Act description...",
  sections: [
    {
      sectionNumber: "Section 1",
      title: "Short title",
      description: "Short description",
      fullText: "Full text of section",
    }
  ]
}
```

### Change Website Colors

Edit `:root` variables in `public/styles.css`:

```css
:root {
  --primary-color: #1a472a;    /* Dark green */
  --secondary-color: #2d6a4f;  /* Medium green */
  --accent-color: #52b788;     /* Light green */
  /* ... other colors ... */
}
```

## 📱 Responsive Design

The website is fully responsive and works on:
- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)
- ✅ Mobile (320px - 767px)

## 🔐 Security Considerations

1. Add authentication for user accounts
2. Implement rate limiting on API endpoints
3. Add input validation and sanitization
4. Use HTTPS in production
5. Add CORS configuration for trusted origins

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production` in `.env`
2. Configure production database URL
3. Build frontend assets if needed

### Hosting Options
- **Heroku:** Easy deployment with PostgreSQL add-on
- **AWS/DigitalOcean:** More control and scalability
- **Vercel:** For frontend deployment

### Deploy to Heroku Example
```bash
heroku create courtrules
git push heroku main
heroku config:set DATABASE_URL="your-db-url"
heroku run npm run prisma:migrate
```

## 📝 Future Enhancements

- [ ] User authentication and profiles
- [ ] Save notes on bookmarks
- [ ] Compare multiple sections side-by-side
- [ ] Print-friendly PDF export
- [ ] Case law references and judgments
- [ ] AI-powered legal assistant
- [ ] Multi-language support (Hindi, Regional languages)
- [ ] Mobile app (React Native)
- [ ] Admin dashboard for content management

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the ISC License - see package.json

## ⚖️ Legal Disclaimer

This website is for educational and reference purposes only. It does not provide legal advice. Always consult with qualified legal professionals for legal matters.

## 📞 Support

For issues, questions, or suggestions:
- Create an issue on GitHub
- Contact the development team
- Email: support@courtrules.in

## 🙏 Acknowledgments

- Indian Government's Legislative Department
- Legal professionals and law students who provided feedback
- Open-source community

---

**Happy Learning! 📚⚖️**
