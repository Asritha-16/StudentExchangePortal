const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB Connection
const MONGODB_URI = 'mongodb+srv://kuntachinnaashrith_db_user:qwerty123@cluster0.fkyvzdc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('Connected to MongoDB Atlas');
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowedTypes.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, JPG, JPEG, PNG files are allowed.'));
        }
    }
});

// MongoDB Schemas

// File Schema
const fileSchema = new mongoose.Schema({
    filename: { type: String, required: true },
    original_name: { type: String, required: true },
    file_type: { type: String, required: true },
    subject: { type: String, required: true },
    semester: { type: String },
    year: { type: String },
    description: { type: String },
    file_path: { type: String, required: true },
    file_size: { type: Number },
    upload_date: { type: Date, default: Date.now }
});

// Search Log Schema
const searchLogSchema = new mongoose.Schema({
    search_term: { type: String, required: true },
    search_date: { type: Date, default: Date.now },
    results_count: { type: Number, default: 0 }
});

// Mock Test Schema
const mockTestSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subject: { type: String, required: true },
    semester: { type: String },
    year: { type: String },
    description: { type: String },
    total_questions: { type: Number, default: 0 },
    duration_minutes: { type: Number, default: 60 },
    created_date: { type: Date, default: Date.now },
    is_active: { type: Boolean, default: true }
});

// Mock Question Schema
const mockQuestionSchema = new mongoose.Schema({
    test_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
    question_text: { type: String, required: true },
    option_a: { type: String, required: true },
    option_b: { type: String, required: true },
    option_c: { type: String, required: true },
    option_d: { type: String, required: true },
    correct_answer: { type: String, required: true },
    explanation: { type: String },
    difficulty_level: { type: String, default: 'medium' },
    question_order: { type: Number, default: 1 }
});

// Test Attempt Schema
const testAttemptSchema = new mongoose.Schema({
    test_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
    student_name: { type: String, required: true },
    student_email: { type: String },
    score: { type: Number, default: 0 },
    total_questions: { type: Number, default: 0 },
    time_taken: { type: Number, default: 0 },
    answers: { type: String }, // JSON string
    attempt_date: { type: Date, default: Date.now }
});

// Doubt Schema
const doubtSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    subject: { type: String, required: true },
    semester: { type: String },
    student_name: { type: String, required: true },
    student_email: { type: String },
    status: { type: String, default: 'open' },
    created_date: { type: Date, default: Date.now },
    resolved_date: { type: Date }
});

// Doubt Response Schema
const doubtResponseSchema = new mongoose.Schema({
    doubt_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Doubt', required: true },
    responder_name: { type: String, required: true },
    responder_email: { type: String },
    response_text: { type: String, required: true },
    is_solution: { type: Boolean, default: false },
    created_date: { type: Date, default: Date.now }
});

// Create Models
const File = mongoose.model('File', fileSchema);
const SearchLog = mongoose.model('SearchLog', searchLogSchema);
const MockTest = mongoose.model('MockTest', mockTestSchema);
const MockQuestion = mongoose.model('MockQuestion', mockQuestionSchema);
const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);
const Doubt = mongoose.model('Doubt', doubtSchema);
const DoubtResponse = mongoose.model('DoubtResponse', doubtResponseSchema);

// Seed mock tests if none exist
async function seedMockTestsIfEmpty() {
    try {
        const testCount = await MockTest.countDocuments();
        if (testCount > 0) {
            return; // already seeded
        }

        console.log('Seeding chapter-wise mock tests...');

        const subjectsBySemester = {
            "1": ["M1", "Applied Physics", "PPS-1", "BEE"],
            "2": ["M2", "Chemistry", "English", "PPS-2"],
            "3": ["CS-1", "DS", "Python", "FSE", "P&S", "Java"],
            "4": ["DWV", "DAA", "FAI", "DBMS"],
            "5": ["EML", "CS2", "WPM", "ED"]
        };

        const topicalBank = {
            'M1': [
                ['Limits: lim x→0 (sin x)/x = ?', '0', '1', 'x', 'Does not exist', 'B'],
                ['Derivatives: d/dx (x^n) = ?', 'nx^(n-1)', 'x^n', 'n^x', 'ln x', 'A'],
                ['Integrals: ∫ x dx = ?', 'x^2', 'x^2/2 + C', '2x + C', 'ln x + C', 'B'],
                ['Continuity: f is continuous at a if?', 'lim f(x)=f(a)', 'f is differentiable', 'f(a)=0', 'f(x)=x', 'A']
            ],
            'Applied Physics': [
                ['Kinematics: Unit of acceleration?', 'm/s', 'm/s^2', 'N', 'kg', 'B'],
                ['Waves: v = fλ, increase f, λ?', 'Increases', 'Decreases', 'Same', 'Zero', 'B'],
                ['Optics: Lens forming real inverted image?', 'Concave', 'Convex', 'Plano', 'Cylindrical', 'B'],
                ['Thermo: Zeroth law defines?', 'Entropy', 'Temperature', 'Work', 'Heat', 'B']
            ],
            'PPS-1': [
                ['C: Which is valid identifier?', '2var', '_count', 'int', 'return', 'B'],
                ['C: Which header for printf?', 'stdlib.h', 'stdio.h', 'string.h', 'math.h', 'B'],
                ['C: Array index starts at?', '0', '1', '-1', 'Depends', 'A'],
                ['C: while loop runs until?', 'Condition true', 'Condition false', 'n times', 'Never', 'A']
            ],
            'BEE': [
                ['Ohm\'s Law: V = ?', 'IR', 'I/R', 'R/I', 'I+R', 'A'],
                ['Power: P = ?', 'VI', 'V/I', 'I/V', 'V+I', 'A'],
                ['Series resistors total?', 'Sum', 'Product', 'Average', 'Max', 'A'],
                ['AC frequency (India)?', '50 Hz', '60 Hz', '100 Hz', '10 Hz', 'A']
            ]
        };

        const sampleQuestions = (subject, chapterLabel) => {
            const bank = topicalBank[subject];
            if (bank) {
                return bank.slice(0, 4).map((b, i) => ({
                    question_text: `[${subject}] ${chapterLabel}: ${b[0]}`,
                    option_a: b[1], option_b: b[2], option_c: b[3], option_d: b[4],
                    correct_answer: b[5], explanation: `${subject} - ${chapterLabel} concept check`,
                    difficulty_level: i < 2 ? 'easy' : 'medium'
                }));
            }
            // Fallback generic
            return [
                {
                    question_text: `[${subject}] ${chapterLabel}: Concept check 1`,
                    option_a: 'A', option_b: 'B', option_c: 'C', option_d: 'D',
                    correct_answer: 'A', explanation: 'Sample explanation', difficulty_level: 'easy'
                },
                {
                    question_text: `[${subject}] ${chapterLabel}: Concept check 2`,
                    option_a: 'A1', option_b: 'B1', option_c: 'C1', option_d: 'D1',
                    correct_answer: 'B', explanation: 'Sample explanation', difficulty_level: 'medium'
                },
                {
                    question_text: `[${subject}] ${chapterLabel}: Concept check 3`,
                    option_a: 'True', option_b: 'False', option_c: 'Maybe', option_d: 'Never',
                    correct_answer: 'A', explanation: 'Sample explanation', difficulty_level: 'medium'
                },
                {
                    question_text: `[${subject}] ${chapterLabel}: Concept check 4`,
                    option_a: 'Opt1', option_b: 'Opt2', option_c: 'Opt3', option_d: 'Opt4',
                    correct_answer: 'C', explanation: 'Sample explanation', difficulty_level: 'easy'
                }
            ];
        };

        const tasks = [];
        Object.entries(subjectsBySemester).forEach(([semester, subjects]) => {
            subjects.forEach((subject) => {
                // Two chapter-wise tests per subject
                tasks.push({
                    data: {
                        title: `${subject} - Chapter 1 Basics`,
                        subject,
                        semester,
                        year: '2024',
                        description: `Fundamentals of ${subject} - Chapter 1`,
                        duration_minutes: 20
                    },
                    questions: sampleQuestions(subject, 'Chapter 1')
                });
                tasks.push({
                    data: {
                        title: `${subject} - Chapter 2 Practice`,
                        subject,
                        semester,
                        year: '2024',
                        description: `Practice questions for ${subject} - Chapter 2`,
                        duration_minutes: 25
                    },
                    questions: sampleQuestions(subject, 'Chapter 2')
                });
            });
        });

        // Insert all tests and questions
        for (const task of tasks) {
            const test = new MockTest({
                ...task.data,
                total_questions: task.questions.length
            });
            const savedTest = await test.save();

            // Insert questions for this test
            for (let i = 0; i < task.questions.length; i++) {
                const question = new MockQuestion({
                    test_id: savedTest._id,
                    ...task.questions[i],
                    question_order: i + 1
                });
                await question.save();
            }
        }

        console.log('Mock tests seeding completed');
    } catch (error) {
        console.error('Error seeding mock tests:', error);
    }
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload file endpoint
app.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { subject, semester, year, description } = req.body;
        
        if (!subject) {
            return res.status(400).json({ error: 'Subject is required' });
        }

        const fileData = {
            filename: req.file.filename,
            original_name: req.file.originalname,
            file_type: path.extname(req.file.originalname).toLowerCase(),
            subject: subject,
            semester: semester || null,
            year: year || null,
            description: description || null,
            file_path: req.file.path,
            file_size: req.file.size
        };

        const file = new File(fileData);
        const savedFile = await file.save();

        res.json({
            message: 'File uploaded successfully',
            fileId: savedFile._id,
            file: fileData
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// Search files endpoint
app.get('/search', async (req, res) => {
    try {
        const { q, subject, semester, year, type } = req.query;
        
        let query = {};

        if (q) {
            query.$or = [
                { original_name: { $regex: q, $options: 'i' } },
                { subject: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } }
            ];
        }

        if (subject) query.subject = subject;
        if (semester) query.semester = semester;
        if (year) query.year = year;
        if (type) query.file_type = type;

        const files = await File.find(query).sort({ upload_date: -1 });

        // Log search
        if (q) {
            const searchLog = new SearchLog({
                search_term: q,
                results_count: files.length
            });
            await searchLog.save();
        }

        res.json(files);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// Get all files endpoint
app.get('/files', async (req, res) => {
    try {
        const files = await File.find().sort({ upload_date: -1 });
        res.json(files);
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ error: 'Failed to fetch files' });
    }
});

// Get file by ID
app.get('/files/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const file = await File.findById(id);
        
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        res.json(file);
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ error: 'Failed to fetch file' });
    }
});

// Download file endpoint
app.get('/download/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const file = await File.findById(id);
        
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        const filePath = path.join(__dirname, file.file_path);
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found on disk' });
        }
        
        res.download(filePath, file.original_name);
    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({ error: 'Download failed' });
    }
});

// Get subjects endpoint
app.get('/subjects', async (req, res) => {
    try {
        const subjects = await File.distinct('subject');
        res.json(subjects.sort());
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ error: 'Failed to fetch subjects' });
    }
});

// Get statistics endpoint
app.get('/stats', async (req, res) => {
    try {
        const totalFiles = await File.countDocuments();
        const totalSubjects = await File.distinct('subject').then(subjects => subjects.length);
        const fileTypes = await File.aggregate([
            { $group: { _id: '$file_type', count: { $sum: 1 } } }
        ]);
        const topSubjects = await File.aggregate([
            { $group: { _id: '$subject', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        res.json({
            totalFiles,
            totalSubjects,
            fileTypes,
            topSubjects
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Mock Tests API Endpoints

// Get all mock tests
app.get('/api/mock-tests', async (req, res) => {
    try {
        const { subject, semester } = req.query;
        
        let query = { is_active: true };
        if (subject) query.subject = subject;
        if (semester) query.semester = semester;
        
        const tests = await MockTest.find(query).sort({ created_date: -1 });
        res.json(tests);
    } catch (error) {
        console.error('Error fetching mock tests:', error);
        res.status(500).json({ error: 'Failed to fetch mock tests' });
    }
});

// Get mock test by ID with questions
app.get('/api/mock-tests/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validate ObjectId format
        if (!id || id === 'undefined' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid test ID' });
        }
        
        const test = await MockTest.findById(id);
        if (!test || !test.is_active) {
            return res.status(404).json({ error: 'Mock test not found' });
        }
        
        const questions = await MockQuestion.find({ test_id: id }).sort({ question_order: 1 });
        
        res.json({
            ...test.toObject(),
            questions: questions
        });
    } catch (error) {
        console.error('Error fetching mock test:', error);
        res.status(500).json({ error: 'Failed to fetch mock test' });
    }
});

// Create new mock test
app.post('/api/mock-tests', async (req, res) => {
    try {
        const { title, subject, semester, year, description, duration_minutes, questions } = req.body;
        
        if (!title || !subject) {
            return res.status(400).json({ error: 'Title and subject are required' });
        }
        
        const test = new MockTest({
            title,
            subject,
            semester: semester || null,
            year: year || null,
            description: description || null,
            duration_minutes: duration_minutes || 60,
            total_questions: questions ? questions.length : 0
        });
        
        const savedTest = await test.save();
        
        // Insert questions if provided
        if (questions && questions.length > 0) {
            for (let i = 0; i < questions.length; i++) {
                const question = new MockQuestion({
                    test_id: savedTest._id,
                    ...questions[i],
                    question_order: i + 1
                });
                await question.save();
            }
        }
        
        res.json({ message: 'Mock test created successfully', testId: savedTest._id });
    } catch (error) {
        console.error('Error creating mock test:', error);
        res.status(500).json({ error: 'Failed to create mock test' });
    }
});

// Submit test attempt
app.post('/api/mock-tests/:id/attempt', async (req, res) => {
    try {
        const { id } = req.params;
        const { student_name, student_email, answers, time_taken } = req.body;
        
        if (!student_name || !answers) {
            return res.status(400).json({ error: 'Student name and answers are required' });
        }
        
        const test = await MockTest.findById(id);
        if (!test) {
            return res.status(404).json({ error: 'Test not found' });
        }
        
        const questions = await MockQuestion.find({ test_id: id }).sort({ question_order: 1 });
        
        let score = 0;
        questions.forEach((question, index) => {
            if (answers[index] === question.correct_answer) {
                score++;
            }
        });
        
        const attempt = new TestAttempt({
            test_id: id,
            student_name,
            student_email: student_email || null,
            score,
            total_questions: questions.length,
            time_taken: time_taken || 0,
            answers: JSON.stringify(answers)
        });
        
        await attempt.save();
        
        res.json({
            message: 'Test submitted successfully',
            attemptId: attempt._id,
            score: score,
            totalQuestions: questions.length,
            percentage: Math.round((score / questions.length) * 100)
        });
    } catch (error) {
        console.error('Error saving attempt:', error);
        res.status(500).json({ error: 'Failed to save attempt' });
    }
});

// Doubt Clarification API Endpoints

// Get all doubts
app.get('/api/doubts', async (req, res) => {
    try {
        const { subject, status } = req.query;
        
        let query = {};
        if (subject) query.subject = subject;
        if (status) query.status = status;
        
        const doubts = await Doubt.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: 'doubtresponses',
                    localField: '_id',
                    foreignField: 'doubt_id',
                    as: 'responses'
                }
            },
            {
                $addFields: {
                    response_count: { $size: '$responses' }
                }
            },
            {
                $project: {
                    responses: 0
                }
            },
            { $sort: { created_date: -1 } }
        ]);
        
        res.json(doubts);
    } catch (error) {
        console.error('Error fetching doubts:', error);
        res.status(500).json({ error: 'Failed to fetch doubts' });
    }
});

// Get doubt by ID with responses
app.get('/api/doubts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Validate ObjectId format
        if (!id || id === 'undefined' || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid doubt ID' });
        }
        
        const doubt = await Doubt.findById(id);
        if (!doubt) {
            return res.status(404).json({ error: 'Doubt not found' });
        }
        
        const responses = await DoubtResponse.find({ doubt_id: id }).sort({ created_date: 1 });
        
        res.json({
            ...doubt.toObject(),
            responses: responses
        });
    } catch (error) {
        console.error('Error fetching doubt:', error);
        res.status(500).json({ error: 'Failed to fetch doubt' });
    }
});

// Create new doubt
app.post('/api/doubts', async (req, res) => {
    try {
        const { title, description, subject, semester, student_name, student_email } = req.body;
        
        if (!title || !description || !subject || !student_name) {
            return res.status(400).json({ error: 'Title, description, subject, and student name are required' });
        }
        
        const doubt = new Doubt({
            title,
            description,
            subject,
            semester: semester || null,
            student_name,
            student_email: student_email || null
        });
        
        const savedDoubt = await doubt.save();
        res.json({ message: 'Doubt posted successfully', doubtId: savedDoubt._id });
    } catch (error) {
        console.error('Error creating doubt:', error);
        res.status(500).json({ error: 'Failed to create doubt' });
    }
});

// Add response to doubt
app.post('/api/doubts/:id/responses', async (req, res) => {
    try {
        const { id } = req.params;
        const { responder_name, responder_email, response_text, is_solution } = req.body;
        
        if (!responder_name || !response_text) {
            return res.status(400).json({ error: 'Responder name and response text are required' });
        }
        
        const response = new DoubtResponse({
            doubt_id: id,
            responder_name,
            responder_email: responder_email || null,
            response_text,
            is_solution: is_solution || false
        });
        
        const savedResponse = await response.save();
        
        // If this is marked as a solution, update the doubt status
        if (is_solution) {
            await Doubt.findByIdAndUpdate(id, {
                status: 'resolved',
                resolved_date: new Date()
            });
        }
        
        res.json({ message: 'Response added successfully', responseId: savedResponse._id });
    } catch (error) {
        console.error('Error adding response:', error);
        res.status(500).json({ error: 'Failed to add response' });
    }
});

// Admin Authentication Middleware
const adminCredentials = {
    username: 'admin',
    password: 'admin123',
    token: 'admin_token_2024'
};

// Simple admin authentication
const authenticateAdmin = (req, res, next) => {
    const { username, password, token } = req.body;
    
    if (token === adminCredentials.token || 
        (username === adminCredentials.username && password === adminCredentials.password)) {
        req.admin = { username: adminCredentials.username };
        next();
    } else {
        res.status(401).json({ error: 'Invalid admin credentials' });
    }
};

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === adminCredentials.username && password === adminCredentials.password) {
        res.json({ 
            message: 'Admin login successful', 
            token: adminCredentials.token,
            admin: { username: adminCredentials.username }
        });
    } else {
        res.status(401).json({ error: 'Invalid admin credentials' });
    }
});

// Admin Dashboard Stats
app.get('/api/admin/stats', async (req, res) => {
    try {
        const totalFiles = await File.countDocuments();
        const totalSubjects = await File.distinct('subject').then(subjects => subjects.length);
        const totalTests = await MockTest.countDocuments();
        const totalDoubts = await Doubt.countDocuments();
        const totalAttempts = await TestAttempt.countDocuments();
        
        const fileTypes = await File.aggregate([
            { $group: { _id: '$file_type', count: { $sum: 1 } } }
        ]);
        
        const topSubjects = await File.aggregate([
            { $group: { _id: '$subject', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);
        
        const recentUploads = await File.aggregate([
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$upload_date" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: -1 } },
            { $limit: 7 }
        ]);

        res.json({
            totalFiles,
            totalSubjects,
            totalTests,
            totalDoubts,
            totalAttempts,
            fileTypes,
            topSubjects,
            recentUploads
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({ error: 'Failed to fetch admin statistics' });
    }
});

// Get all files for admin
app.get('/api/admin/files', async (req, res) => {
    try {
        const { page = 1, limit = 20, search = '', subject = '', type = '' } = req.query;
        const offset = (page - 1) * limit;
        
        let query = {};
        
        if (search) {
            query.$or = [
                { original_name: { $regex: search, $options: 'i' } },
                { subject: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }
        
        if (subject) query.subject = subject;
        if (type) query.file_type = type;
        
        const files = await File.find(query)
            .sort({ upload_date: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(offset));
        
        const total = await File.countDocuments(query);
        
        res.json({
            files,
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error('Admin files error:', error);
        res.status(500).json({ error: 'Failed to fetch files' });
    }
});

// Delete file (admin only)
app.delete('/api/admin/files/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const file = await File.findById(id);
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        // Delete from database
        await File.findByIdAndDelete(id);
        
        // Delete physical file
        const filePath = path.join(__dirname, file.file_path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        res.json({ message: 'File deleted successfully' });
    } catch (error) {
        console.error('Admin delete file error:', error);
        res.status(500).json({ error: 'Failed to delete file' });
    }
});

// Get all mock tests for admin
app.get('/api/admin/tests', async (req, res) => {
    try {
        const { page = 1, limit = 20, subject = '', semester = '' } = req.query;
        const offset = (page - 1) * limit;
        
        let query = {};
        if (subject) query.subject = subject;
        if (semester) query.semester = semester;
        
        const tests = await MockTest.find(query)
            .sort({ created_date: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(offset));
        
        res.json(tests);
    } catch (error) {
        console.error('Admin tests error:', error);
        res.status(500).json({ error: 'Failed to fetch tests' });
    }
});

// Delete mock test (admin only)
app.delete('/api/admin/tests/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await MockTest.findByIdAndDelete(id);
        await MockQuestion.deleteMany({ test_id: id });
        await TestAttempt.deleteMany({ test_id: id });
        
        res.json({ message: 'Test deleted successfully' });
    } catch (error) {
        console.error('Admin delete test error:', error);
        res.status(500).json({ error: 'Failed to delete test' });
    }
});

// Get all doubts for admin
app.get('/api/admin/doubts', async (req, res) => {
    try {
        const { page = 1, limit = 20, status = '', subject = '' } = req.query;
        const offset = (page - 1) * limit;
        
        let query = {};
        if (status) query.status = status;
        if (subject) query.subject = subject;
        
        const doubts = await Doubt.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: 'doubtresponses',
                    localField: '_id',
                    foreignField: 'doubt_id',
                    as: 'responses'
                }
            },
            {
                $addFields: {
                    response_count: { $size: '$responses' }
                }
            },
            {
                $project: {
                    responses: 0
                }
            },
            { $sort: { created_date: -1 } },
            { $limit: parseInt(limit) },
            { $skip: parseInt(offset) }
        ]);
        
        res.json(doubts);
    } catch (error) {
        console.error('Admin doubts error:', error);
        res.status(500).json({ error: 'Failed to fetch doubts' });
    }
});

// Delete doubt (admin only)
app.delete('/api/admin/doubts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await Doubt.findByIdAndDelete(id);
        await DoubtResponse.deleteMany({ doubt_id: id });
        
        res.json({ message: 'Doubt deleted successfully' });
    } catch (error) {
        console.error('Admin delete doubt error:', error);
        res.status(500).json({ error: 'Failed to delete doubt' });
    }
});

// Get all test attempts for admin
app.get('/api/admin/attempts', async (req, res) => {
    try {
        const { page = 1, limit = 20, test_id = '' } = req.query;
        const offset = (page - 1) * limit;
        
        let query = {};
        if (test_id) query.test_id = test_id;
        
        const attempts = await TestAttempt.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: 'mocktests',
                    localField: 'test_id',
                    foreignField: '_id',
                    as: 'test'
                }
            },
            {
                $unwind: '$test'
            },
            {
                $project: {
                    test_title: '$test.title',
                    subject: '$test.subject',
                    student_name: 1,
                    student_email: 1,
                    score: 1,
                    total_questions: 1,
                    time_taken: 1,
                    attempt_date: 1
                }
            },
            { $sort: { attempt_date: -1 } },
            { $limit: parseInt(limit) },
            { $skip: parseInt(offset) }
        ]);
        
        res.json(attempts);
    } catch (error) {
        console.error('Admin attempts error:', error);
        res.status(500).json({ error: 'Failed to fetch attempts' });
    }
});

// Delete test attempt (admin only)
app.delete('/api/admin/attempts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await TestAttempt.findByIdAndDelete(id);
        
        res.json({ message: 'Attempt deleted successfully' });
    } catch (error) {
        console.error('Admin delete attempt error:', error);
        res.status(500).json({ error: 'Failed to delete attempt' });
    }
});

// Bulk delete files (admin only)
app.post('/api/admin/files/bulk-delete', async (req, res) => {
    try {
        const { fileIds } = req.body;
        
        if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
            return res.status(400).json({ error: 'No file IDs provided' });
        }
        
        // Get files to delete for physical file removal
        const files = await File.find({ _id: { $in: fileIds } });
        
        // Delete from database
        const result = await File.deleteMany({ _id: { $in: fileIds } });
        
        // Delete physical files
        for (const file of files) {
            const filePath = path.join(__dirname, file.file_path);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        
        res.json({ message: `${result.deletedCount} files deleted successfully` });
    } catch (error) {
        console.error('Admin bulk delete error:', error);
        res.status(500).json({ error: 'Failed to delete files' });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
        }
    }
    res.status(500).json({ error: error.message });
});

// Start server
app.listen(PORT, async () => {
    console.log(`Student Exchange Portal MongoDB server running on http://localhost:${PORT}`);
    await seedMockTestsIfEmpty();
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down server...');
    try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
    } catch (error) {
        console.error('Error closing MongoDB connection:', error);
    }
    process.exit(0);
});
