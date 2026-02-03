# 📝 Plagiarism Checker

A modern full-stack plagiarism detection application built with React, Node.js, Express, MySQL, and TypeScript.

## ✨ Features

### Core Features
- 📄 **Document Upload** - Support for PDF and DOCX files
- 🔍 **Plagiarism Detection** - Advanced similarity algorithms (Cosine, Jaccard, N-gram)
- 📊 **Dashboard** - Overview statistics and analytics
- 🎯 **Risk Assessment** - Low/Medium/High plagiarism levels
- 📈 **Detailed Reports** - Export results as CSV, JSON, or HTML

### Advanced Features
- 🌗 **Dark/Light Mode** - Modern theme switching
- 📄 **Pagination** - 10 items per page with smart navigation
- 🔍 **Similarity Highlighting** - View exact matching text passages
- 👁️ **Document Viewer** - Preview documents with search
- 📦 **Batch Upload** - Upload multiple files at once
- 🏷️ **Tags & Categories** - Organize documents with custom tags
- ⚙️ **Settings Page** - Customize thresholds and preferences
- 🔎 **Search & Filter** - Find documents quickly
- 📊 **Sortable Columns** - Sort by any column
- 📥 **Export Reports** - Multiple export formats

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Build tool
- **React Router** - Navigation
- **Axios** - HTTP client
- **Modern CSS** - Custom styling with CSS variables

### Backend
- **Node.js** with TypeScript
- **Express.js** - Web framework
- **MySQL** - Database (via XAMPP)
- **Multer** - File upload handling
- **PDF-Parse** - PDF text extraction
- **Mammoth** - DOCX text extraction
- **Natural** - NLP for TF-IDF calculations

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- XAMPP (for MySQL)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR-USERNAME/plagiarism-checker.git
cd plagiarism-checker
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup XAMPP MySQL**
- Start Apache and MySQL in XAMPP Control Panel
- MySQL should run on port 3306

4. **Configure environment variables**
```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
```

5. **Setup database**
```bash
cd backend
npm run setup-db      # Create database and tables
npm run migrate-tags  # Add tags feature
```

6. **Start the application**

**Backend (Terminal 1):**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Frontend (Terminal 2):**
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

7. **Open browser**
Navigate to: http://localhost:5173

## 📖 Usage

### Upload Documents
1. Go to **Upload** page
2. Drag & drop or click to select PDF/DOCX files
3. Document is automatically checked for plagiarism

### Batch Upload
1. Go to **Batch Upload** page
2. Select multiple files
3. Click "Upload" and monitor progress

### View Documents
1. Go to **Documents** page
2. See all uploaded documents
3. Use filters, search, and sorting

### Check Plagiarism
1. Click ✓ icon on any document
2. View plagiarism score and risk level
3. Expand to see matched documents
4. Click "🔍 View Details" to see highlighted text

### Customize Settings
1. Go to **Settings** page
2. Adjust plagiarism thresholds
3. Configure algorithm weights
4. Manage tags

## 🗂️ Project Structure

```
plagiarism-checker/
├── backend/
│   ├── src/
│   │   ├── controllers/    # API controllers
│   │   ├── routes/         # Express routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utilities
│   │   ├── db/             # Database config
│   │   └── app.ts          # Main app
│   ├── uploads/            # Uploaded files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── contexts/       # React contexts
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utilities
│   └── package.json
└── README.md
```

## 🎯 Features in Detail

### Plagiarism Detection
- **Cosine Similarity** (50% weight) - TF-IDF based semantic similarity
- **Jaccard Similarity** (30% weight) - Set-based word overlap
- **N-gram Similarity** (20% weight) - Consecutive word matching

### Customizable Thresholds
- **Low Risk:** 0-30% similarity
- **Medium Risk:** 30-60% similarity
- **High Risk:** 60-100% similarity
- All thresholds are configurable in Settings

## 🌟 Screenshots

*Add screenshots here*

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the my License.

## 👨‍💻 Author

Andrei Justine Sales - [GitHub Profile](https://github.com/Andrei-Sales)

## 🙏 Acknowledgments

- Natural library for NLP algorithms
- PDF-Parse for PDF extraction
- Mammoth for DOCX extraction
- React community for inspiration
