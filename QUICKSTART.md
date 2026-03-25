# 🚀 QUICK START GUIDE

## Prerequisites Installed ✅
- Node.js and npm are installed
- All dependencies have been installed for both backend and frontend

## Step-by-Step Instructions

### 1️⃣ Start the Backend Server

Open a terminal and run:

```bash
cd backend
npm start
```

**Expected Output:**
```
🚀 ========================================
🚀 Server running on port 3555
🚀 Cosmic Sync AI API is running
🚀 Environment: development
🚀 ========================================

✅ MongoDB Connected: cluster0.yfv01qb.mongodb.net
📊 Database Name: test
```

**Keep this terminal running!**

---

### 2️⃣ Start the Frontend Application

Open a **NEW** terminal (keep backend running) and run:

```bash
cd frontend
npm run dev
```

**Expected Output:**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

The browser should automatically open to `http://localhost:5173`

---

## 🎯 First Time Usage

### Create Your Account

1. Click **"Get Started"** or **"Register"**
2. Fill in:
   - Name: Your full name
   - Email: your@email.com
   - Password: At least 6 characters
   - Confirm Password: Same as above
3. Click **"Create Account"**
4. You'll be automatically logged in and redirected to Dashboard

### Upload Your First Book

1. Click **"Upload Book"** in the navigation
2. Enter:
   - **Book Title**: (Required) e.g., "The Great Gatsby"
   - **Author**: (Optional) e.g., "F. Scott Fitzgerald"
3. Click **"Choose PDF file"** and select a PDF (max 50MB)
4. Click **"Upload Book"**
5. You'll be redirected to Dashboard

### Wait for Processing

- The book status will show **"Processing..."**
- This typically takes **2-5 minutes** depending on book length
- The AI is:
  - Extracting text from PDF
  - Splitting into chapters
  - Generating summaries
  - Identifying characters
  - Creating audio summary

### View Your Book

1. Once status shows **"Completed"**, click **"View Details"**
2. Explore the tabs:
   - **📝 Summary**: Overall book summary
   - **📚 Chapters**: Chapter-wise summaries
   - **👥 Characters**: Character map with descriptions
   - **🔊 Audio**: Listen to audio summary

---

## 🌍 Try Multi-Language Translation

1. Go to the **Summary** tab
2. Select a language from the dropdown (Spanish, French, German, etc.)
3. Click **"Translate"**
4. View the translated summary

---

## 🔊 Listen to Audio Summary

1. Go to the **Audio** tab
2. Click **"Play Audio Summary"**
3. Use controls:
   - **Pause**: Pause playback
   - **Resume**: Continue playback
   - **Stop**: Stop and reset

---

## 🛠️ Troubleshooting

### Backend Won't Start

**Error: Port 3555 already in use**
```bash
# Find and kill the process
netstat -ano | findstr :3555
taskkill /PID <PID_NUMBER> /F
```

**Error: MongoDB connection failed**
- Check your internet connection
- The MongoDB Atlas cluster should be accessible
- IP whitelist is set to allow all (0.0.0.0/0)

### Frontend Won't Start

**Error: Cannot find module**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Upload Fails

**File too large**
- Maximum file size is 50MB
- Try a smaller PDF or compress it

**Invalid file type**
- Only PDF files are accepted
- Ensure file extension is `.pdf`

### Processing Stuck

**Book stays in "Processing" status**
- Check backend terminal for errors
- Gemini API might have rate limits
- Try uploading a smaller book first

---

## 📊 Test with Sample Books

For testing, you can use:
- Short stories (5-20 pages) - Process in ~1 minute
- Novellas (50-100 pages) - Process in ~2-3 minutes
- Full novels (200+ pages) - Process in ~5+ minutes

---

## 🎨 Features to Try

✅ Upload multiple books
✅ DWelcome to the COSMIC SYNC primary interface. 🪐 This system is engineered for meticulous study material analysis,
converting unstructured data into interactive 3D relationship matrices and high-performance syntheses.ummaries

---

## 📱 Responsive Design

The app works on:
- 💻 Desktop (best experience)
- 📱 Tablet
- 📱 Mobile phones

---

## 🔐 Security Notes

- Passwords are hashed with bcrypt
- JWT tokens expire after 30 days
- All routes are protected
- File uploads are validated

---

## 💡 Tips for Best Results

1. **Use high-quality PDFs** - Better text extraction
2. **Books with clear chapters** - Better chapter detection
3. **Fiction books** - Better character extraction
4. **English books** - Best AI performance (can translate after)

---

## 🎯 What's Next?

After successfully running the app:

1. ✅ Register and login
2. ✅ Upload a test PDF
3. ✅ Wait for processing
4. ✅ Explore all features
5. ✅ Try translations
6. ✅ Listen to audio
7. ✅ View character maps

---

## 📞 Need Help?

Check the main README.md for:
- Detailed API documentation
- Architecture explanation
- Deployment instructions
- Advanced troubleshooting

---

**Enjoy your AI-powered Cosmic Sync experience! 🌌✨**
