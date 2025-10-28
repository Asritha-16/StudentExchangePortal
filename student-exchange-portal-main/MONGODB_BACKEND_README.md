# Student Exchange Portal - MongoDB Backend

## 🚀 Overview

This is a complete Express.js backend implementation for the Student Exchange Portal using MongoDB Atlas as the database. All application data is now stored in MongoDB instead of SQLite.

## 📋 Features

### 🗄️ Database Models (MongoDB Schemas)

1. **File Model** - Stores uploaded files metadata
   - filename, original_name, file_type
   - subject, semester, year, description
   - file_path, file_size, upload_date

2. **MockTest Model** - Mock test information
   - title, subject, semester, year
   - description, total_questions, duration_minutes
   - is_active, created_date

3. **MockQuestion Model** - Individual test questions
   - test_id (reference to MockTest)
   - question_text, option_a, option_b, option_c, option_d
   - correct_answer, explanation, difficulty_level
   - question_order

4. **TestAttempt Model** - Student test submissions
   - test_id (reference to MockTest)
   - student_name, student_email
   - score, total_questions, time_taken
   - answers (JSON string), attempt_date

5. **Doubt Model** - Student questions/doubts
   - title, description, subject, semester
   - student_name, student_email
   - status, created_date, resolved_date

6. **DoubtResponse Model** - Responses to doubts
   - doubt_id (reference to Doubt)
   - responder_name, responder_email
   - response_text, is_solution
   - created_date

7. **SearchLog Model** - Search analytics
   - search_term, search_date, results_count

## 🔧 Setup & Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- npm or yarn

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Database Connection**
   - MongoDB URI is already configured in `server-mongodb.js`
   - Connection string: `mongodb+srv://kuntachinnaashrith_db_user:qwerty123@cluster0.fkyvzdc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`

3. **Start the Server**
   ```bash
   # Start MongoDB backend
   npm start
   
   # Or for development with auto-reload
   npm run dev
   
   # Start SQLite backend (if needed)
   npm run start:sqlite
   ```

## 🌐 API Endpoints

### File Management
- `POST /upload` - Upload files
- `GET /files` - Get all files
- `GET /files/:id` - Get file by ID
- `GET /download/:id` - Download file
- `GET /search` - Search files with filters
- `GET /subjects` - Get all subjects
- `GET /stats` - Get statistics

### Mock Tests
- `GET /api/mock-tests` - Get all mock tests
- `GET /api/mock-tests/:id` - Get test with questions
- `POST /api/mock-tests` - Create new test
- `POST /api/mock-tests/:id/attempt` - Submit test attempt

### Doubt Clarification
- `GET /api/doubts` - Get all doubts
- `GET /api/doubts/:id` - Get doubt with responses
- `POST /api/doubts` - Create new doubt
- `POST /api/doubts/:id/responses` - Add response to doubt

## 🗃️ Database Structure

### Collections in MongoDB Atlas:
- `files` - File metadata
- `mocktests` - Mock test information
- `mockquestions` - Test questions
- `testattempts` - Student submissions
- `doubts` - Student questions
- `doubtresponses` - Responses to questions
- `searchlogs` - Search analytics

## 🔄 Data Migration

The system automatically seeds mock tests on first startup:
- 44 mock tests across 5 semesters
- 4 questions per test (2 chapters × 2 tests per subject)
- Subjects: M1, Applied Physics, PPS-1, BEE, M2, Chemistry, English, etc.

## 🚀 Key Improvements

### From SQLite to MongoDB:
1. **Scalability** - Cloud-based database with horizontal scaling
2. **Performance** - Better indexing and query optimization
3. **Reliability** - Automated backups and high availability
4. **Flexibility** - Schema-less design for easy modifications
5. **Analytics** - Better aggregation and analytics capabilities

### Technical Features:
- **Mongoose ODM** - Object Document Mapping for MongoDB
- **Async/Await** - Modern JavaScript patterns
- **Error Handling** - Comprehensive error handling
- **Data Validation** - Schema validation with Mongoose
- **Relationships** - Proper references between collections

## 🔧 Configuration

### Environment Variables (Optional)
Create a `.env` file:
```
PORT=3000
MONGODB_URI=mongodb+srv://kuntachinnaashrith_db_user:qwerty123@cluster0.fkyvzdc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

### File Upload Settings
- **Max file size**: 10MB
- **Allowed types**: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG
- **Storage**: Local `uploads/` directory

## 📊 Usage Examples

### Upload a File
```bash
curl -X POST http://localhost:3000/upload \
  -F "file=@document.pdf" \
  -F "subject=Mathematics" \
  -F "semester=1" \
  -F "year=2024"
```

### Search Files
```bash
curl "http://localhost:3000/search?q=mathematics&semester=1"
```

### Get Mock Tests
```bash
curl "http://localhost:3000/api/mock-tests?subject=M1&semester=1"
```

### Submit Test Attempt
```bash
curl -X POST http://localhost:3000/api/mock-tests/123/attempt \
  -H "Content-Type: application/json" \
  -d '{"student_name":"John Doe","answers":["A","B","C","D"]}'
```

## 🔍 Monitoring & Analytics

The system tracks:
- File uploads and downloads
- Search queries and results
- Test attempts and scores
- Doubt postings and responses

All data is stored in MongoDB Atlas and can be accessed through the API endpoints.

## 🛠️ Development

### Scripts Available:
- `npm start` - Start MongoDB backend
- `npm run dev` - Development mode with nodemon
- `npm run start:sqlite` - Start SQLite backend
- `npm run dev:sqlite` - Development mode for SQLite

### Database Connection:
The application automatically connects to MongoDB Atlas on startup and seeds initial data if the database is empty.

## 🔒 Security Notes

- File uploads are validated for type and size
- MongoDB connection uses secure connection string
- CORS is enabled for cross-origin requests
- Input validation on all API endpoints

## 📈 Performance

- MongoDB Atlas provides automatic scaling
- Indexed queries for fast searches
- Efficient aggregation pipelines
- Connection pooling for better performance

---

**Note**: This backend is fully compatible with the existing frontend. All API endpoints maintain the same interface as the SQLite version.
