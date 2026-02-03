# Quick Setup Guide

This guide will help you set up and run the Plagiarism Checker application in just a few minutes.

## Prerequisites Checklist

- [ ] Node.js (v18+) installed - [Download](https://nodejs.org/)
- [ ] XAMPP installed - [Download](https://www.apachefriends.org/)
- [ ] MySQL running in XAMPP

## Setup Steps

### 1. Start XAMPP MySQL (IMPORTANT!)

1. Open **XAMPP Control Panel**
2. Click **Start** next to **MySQL**
3. Wait until it shows "Running" (green highlight)

### 2. Install Dependencies

Open terminal in the project root directory and run:

```bash
npm run install:all
```

This installs dependencies for both backend and frontend.

### 3. Configure Backend

1. Navigate to the `backend` folder
2. Copy `.env.example` to `.env`:
   ```bash
   cd backend
   copy .env.example .env
   ```
3. The default settings work with XAMPP (no password for root user)

### 4. Setup Database

Run this command from the `backend` directory:

```bash
npm run setup-db
```

You should see:
```
✅ Database created/verified
✅ Documents table created/verified
🎉 Database setup completed successfully!
```

### 5. Start the Application

**Option A: Manual (2 separate terminals)**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

**Option B: Using root scripts (2 separate terminals)**

Terminal 1:
```bash
npm run dev:backend
```

Terminal 2:
```bash
npm run dev:frontend
```

### 6. Access the Application

Open your browser and go to:
```
http://localhost:3000
```

## Verification

If everything is working correctly, you should see:

**Backend (Terminal 1):**
```
✅ Database connected successfully
🚀 Plagiarism Checker API Server
📡 Server running on port 5000
```

**Frontend (Terminal 2):**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

**Browser:**
- A clean interface with "Plagiarism Checker" header
- An upload area to drag and drop files
- Navigation between "Upload Document" and "My Documents"

## Testing the Application

1. **Upload a Test Document:**
   - Find any PDF or DOCX file on your computer
   - Drag it to the upload area OR click to browse
   - Wait for upload and analysis

2. **Upload Another Document:**
   - Upload a similar or identical document
   - Check the plagiarism percentage
   - Review matched documents

3. **View All Documents:**
   - Click "My Documents" in the navigation
   - See all uploaded files
   - Click "Check Plagiarism" on any document

## Troubleshooting

### MySQL Not Starting
- Check if port 3306 is free
- Try stopping and starting MySQL in XAMPP
- Restart XAMPP as administrator

### Backend Won't Start
```bash
# Check if MySQL is running in XAMPP
# Verify .env file exists in backend folder
# Try deleting node_modules and reinstalling:
cd backend
rmdir /s /q node_modules
npm install
```

### Frontend Won't Start
```bash
# Try deleting node_modules and reinstalling:
cd frontend
rmdir /s /q node_modules
npm install
```

### Port Already in Use
- Backend (5000): Change `PORT` in `backend/.env`
- Frontend (3000): Change port in `frontend/vite.config.ts`

### Database Connection Error
1. Verify MySQL is running in XAMPP (green status)
2. Check credentials in `backend/.env`:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_PORT=3306
   ```
3. Try accessing phpMyAdmin: `http://localhost/phpmyadmin`

### File Upload Fails
- Check if `backend/uploads` folder exists (created automatically)
- Verify file is PDF or DOCX
- Ensure file is under 10MB

## File Structure Quick Reference

```
Plag_checker/
├── backend/           # Node.js + Express API
│   ├── src/          # Source code
│   ├── .env          # Configuration (create this!)
│   └── package.json
├── frontend/          # React application
│   ├── src/          # Source code
│   └── package.json
├── README.md         # Full documentation
└── package.json      # Root package with helper scripts
```

## Next Steps

Once the application is running:

1. **Test with Sample Documents:**
   - Create a simple text document and save as PDF
   - Upload it multiple times with slight modifications
   - Observe different plagiarism scores

2. **Explore Features:**
   - Upload different file types (PDF and DOCX)
   - View document history
   - Check plagiarism on previously uploaded files

3. **Customize:**
   - Modify risk level thresholds in `backend/src/utils/plagiarismDetector.ts`
   - Adjust similarity algorithm weights
   - Customize the UI styling in `frontend/src/index.css`

## Common Commands Reference

```bash
# Install all dependencies
npm run install:all

# Setup database
cd backend && npm run setup-db

# Start backend (development)
cd backend && npm run dev

# Start frontend (development)
cd frontend && npm run dev

# Build for production
npm run build:all
```

## Getting Help

1. Check the main `README.md` for detailed documentation
2. Review error messages in terminal
3. Check browser console for frontend errors (F12)
4. Verify all prerequisites are installed

---

**You're all set! Happy plagiarism checking!** 🎉
