# 🌌 Cosmic Sync

A next-gen full-stack web application that uses AI to generate comprehensive study material summaries, character maps, and multi-language translations with an immersive 3D Black Hole theme.

## ✨ Features

- 🔐 **User Authentication** - Secure JWT-based registration and login
- 📤 **PDF Upload** - Upload PDF books (up to 50MB)
- 📖 **Chapter-wise Summaries** - AI-generated summaries for each chapter
- 📝 **Overall Summary** - Comprehensive book overview
- 👥 **Character Mapping** - Automatic character extraction with descriptions
- 🌍 **Multi-language Support** - Translate summaries to 10+ languages
- 🔊 **Audio Summaries** - Text-to-speech for listening to summaries
- 📊 **Dashboard** - Manage all your books in one place
- 🎨 **Modern UI** - Beautiful, responsive design with animations

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (MongoDB Atlas)
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Multer** - File upload handling
- **pdf-parse** - PDF text extraction
- **Google Gemini AI** - AI-powered summaries and analysis
- **gTTS** - Text-to-speech conversion

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **React Router** - Navigation
- **Axios** - HTTP client
- **Context API** - State management

## 📁 Project Structure

```
Cosmic-Sync/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Book.js               # Book schema
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   └── book.js               # Book routes
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   └── bookController.js     # Book logic
│   ├── services/
│   │   ├── geminiService.js      # AI integration
│   │   ├── pdfService.js         # PDF processing
│   │   └── audioService.js       # Audio generation
│   ├── uploads/                  # Uploaded PDFs
│   ├── .env                      # Environment variables
│   ├── server.js                 # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── PrivateRoute.jsx
│   │   │   └── AudioPlayer.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── UploadBook.jsx
│   │   │   ├── BookDetails.jsx
│   │   │   └── CharacterMap.jsx
│   │   ├── services/
│   │   │   └── api.js            # API service
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth context
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB Atlas account** (or local MongoDB)
- **Google Gemini API key**

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment variables are already configured in `.env`:**
   ```
   DB_URL=mongodb+srv://abhii16377_db_user:Abhiii16377@cluster0.yfv01qb.mongodb.net/?appName=Cluster0
   JWT_SECRET=Abhiii@16377
   JWT_ACCESS_SECRET=Abhiii@16377
   GEMINI_API_KEY=AIzaSyCBHol2P36BfqnL6nga79K3xW0pexMBn0o
   PORT=3555
   ```

4. **Start the backend server:**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:3555`

### Frontend Setup

1. **Open a new terminal and navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The app will open at `http://localhost:5173`

## 📋 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| PUT | `/api/auth/update` | Update profile | Yes |

### Books

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/books/upload` | Upload PDF book | Yes |
| GET | `/api/books` | Get all user books | Yes |
| GET | `/api/books/:id` | Get single book | Yes |
| DELETE | `/api/books/:id` | Delete book | Yes |
| POST | `/api/books/:id/translate` | Translate summary | Yes |
| GET | `/api/books/:id/audio` | Get audio summary | Yes |

## 🎯 How to Use

### 1. Register/Login
- Visit `http://localhost:5173`
- Click "Get Started" or "Register"
- Fill in your details and create an account
- Or login if you already have an account

### 2. Upload a Book
- Click "Upload Book" in the navigation
- Enter book title and author (optional)
- Select a PDF file (max 50MB)
- Click "Upload Book"
- Processing will start automatically

### 3. View Book Details
- Go to Dashboard
- Wait for processing to complete (status will show "Completed")
- Click "View Details" on any completed book
- Explore different tabs:
  - **Summary**: Overall book summary with translation options
  - **Chapters**: Chapter-wise summaries
  - **Characters**: Character map with descriptions
  - **Audio**: Listen to audio summary

### 4. Translate Summaries
- In the Summary tab, select a language from dropdown
- Click "Translate"
- View the translated summary

### 5. Listen to Audio
- Go to the Audio tab
- Click "Play Audio Summary"
- Use pause/resume/stop controls

## 🔧 Common Issues & Fixes

### Backend Issues

**Issue: MongoDB connection failed**
```
Solution: Check if MongoDB Atlas URL is correct and your IP is whitelisted
```

**Issue: Port 3555 already in use**
```
Solution: Change PORT in .env file or kill the process using port 3555
```

**Issue: PDF upload fails**
```
Solution: Ensure file is a valid PDF and under 50MB
```

### Frontend Issues

**Issue: Cannot connect to backend**
```
Solution: Ensure backend is running on port 3555
Check API_BASE_URL in frontend/src/services/api.js
```

**Issue: Login/Register not working**
```
Solution: Check browser console for errors
Ensure backend is running and MongoDB is connected
```

**Issue: Audio not playing**
```
Solution: Check browser compatibility (Chrome/Edge recommended)
Ensure text-to-speech is enabled in browser settings
```

## 🌟 Features Explained

### AI Processing Pipeline

When you upload a book, the following happens:

1. **PDF Upload** - File is saved to server
2. **Text Extraction** - PDF content is extracted using pdf-parse
3. **Chapter Detection** - Text is split into chapters using pattern matching
4. **AI Summary Generation** - Google Gemini generates:
   - Overall book summary
   - Chapter-wise summaries (first 10 chapters)
   - Character extraction with descriptions
5. **Audio Generation** - Audio-friendly summary is created
6. **Status Update** - Book status changes to "Completed"

### Character Extraction

The AI analyzes the book text and identifies:
- Character names
- Physical and personality descriptions
- Character roles (protagonist, antagonist, supporting)
- Chapter appearances

### Multi-language Translation

Supports translation to:
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Hindi (hi)
- Chinese (zh)
- Japanese (ja)
- Arabic (ar)
- And more...

## 🎨 Design Features

- **Dark Theme** - Modern dark UI with vibrant gradients
- **Glassmorphism** - Frosted glass effect on cards
- **Animations** - Smooth transitions and hover effects
- **Responsive** - Works on desktop, tablet, and mobile
- **Custom Scrollbar** - Styled scrollbars matching the theme
- **Loading States** - Spinners and progress indicators
- **Error Handling** - User-friendly error messages

## 🔐 Security Features

- **Password Hashing** - bcrypt with salt rounds
- **JWT Tokens** - Secure authentication tokens
- **Protected Routes** - Frontend and backend route protection
- **Input Validation** - Server-side validation
- **File Type Validation** - Only PDFs accepted
- **File Size Limits** - 50MB maximum

## 📝 Environment Variables

The `.env` file is already configured with working credentials:

```env
DB_URL=mongodb+srv://abhii16377_db_user:Abhiii16377@cluster0.yfv01qb.mongodb.net/?appName=Cluster0
JWT_SECRET=Abhiii@16377
JWT_ACCESS_SECRET=Abhiii@16377
GEMINI_API_KEY=AIzaSyCBHol2P36BfqnL6nga79K3xW0pexMBn0o
PORT=3555
```

**⚠️ Important:** These are demo credentials. For production, use your own:
- MongoDB Atlas connection string
- Secure JWT secrets
- Your own Gemini API key

## 🚀 Production Deployment

### Backend Deployment (e.g., Heroku, Railway, Render)

1. Set environment variables on hosting platform
2. Ensure MongoDB Atlas allows connections from anywhere (0.0.0.0/0)
3. Update CORS origin in `server.js` to your frontend URL
4. Deploy backend

### Frontend Deployment (e.g., Vercel, Netlify)

1. Update `API_BASE_URL` in `frontend/src/services/api.js` to your backend URL
2. Build the frontend: `npm run build`
3. Deploy the `dist` folder

## 📚 Additional Notes

- **Processing Time**: Depends on book length (typically 2-5 minutes)
- **API Rate Limits**: Gemini API has rate limits; large books may take longer
- **Browser Compatibility**: Best on Chrome, Edge, Firefox (latest versions)
- **PDF Quality**: Better quality PDFs produce better results
- **Chapter Detection**: Works best with books that have clear chapter markers

## 🤝 Support

For issues or questions:
1. Check the "Common Issues & Fixes" section
2. Review browser console for error messages
3. Ensure all dependencies are installed correctly
4. Verify environment variables are set correctly

## 📄 License

This project is open source and available for educational purposes.

---

**Built with ❤️ using React, Node.js, and Google Gemini AI**
