# Student Exchange Portal

A modern web application that allows students to upload question papers and search for study notes to help with exam preparation.

## Features

- **File Upload**: Upload question papers, notes, and study materials (PDF, DOC, DOCX, TXT, JPG, PNG)
- **Advanced Search**: Search files by name, subject, semester, year, and file type
- **Browse Files**: Browse all uploaded files with filtering options
- **Responsive Design**: Modern, mobile-friendly interface
- **File Management**: Organize files by subject, semester, and year
- **Statistics**: View platform statistics and popular subjects
- **Download**: Easy file download functionality

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js with Express.js
- **Database**: SQLite
- **File Storage**: Local file system
- **Styling**: Custom CSS with modern design principles

## Installation

1. **Clone or download the project files**

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

## Project Structure

```
student-exchange-portal/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── student_portal.db      # SQLite database (created automatically)
├── uploads/               # Directory for uploaded files
├── public/                # Frontend files
│   ├── index.html         # Main HTML file
│   ├── styles.css         # CSS styles
│   └── script.js          # JavaScript functionality
└── README.md              # This file
```

## Usage

### Uploading Files

1. Click on the "Upload" section in the navigation
2. Drag and drop files or click to browse
3. Fill in the required information:
   - Subject (required)
   - Semester (optional)
   - Year (optional)
   - Description (optional)
4. Click "Upload File"

### Searching Files

1. Go to the "Search" section
2. Enter your search query
3. Use filters to narrow down results:
   - Subject
   - Semester
   - File type
4. Click search or press Enter

### Browsing Files

1. Visit the "Browse" section
2. Use filter tabs to view:
   - All files
   - Recent uploads
   - Popular files
3. Click on any file card to view details and download

## API Endpoints

- `GET /` - Serve the main application
- `POST /upload` - Upload a new file
- `GET /search` - Search files with filters
- `GET /files` - Get all files
- `GET /files/:id` - Get file by ID
- `GET /download/:id` - Download file by ID
- `GET /subjects` - Get all subjects
- `GET /stats` - Get platform statistics

## File Upload Limits

- Maximum file size: 10MB
- Supported formats: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG
- Files are stored in the `uploads/` directory

## Database Schema

### Files Table
- `id` - Primary key
- `filename` - Generated filename
- `original_name` - Original filename
- `file_type` - File extension
- `subject` - Subject name
- `semester` - Semester number
- `year` - Academic year
- `description` - File description
- `upload_date` - Upload timestamp
- `file_path` - File system path
- `file_size` - File size in bytes

### Search Logs Table
- `id` - Primary key
- `search_term` - Search query
- `search_date` - Search timestamp
- `results_count` - Number of results found

## Customization

### Adding New File Types

1. Update the `allowedTypes` array in `server.js`
2. Add corresponding CSS classes in `styles.css`
3. Update the `getFileIcon` function in `script.js`

### Styling

The application uses a modern design with:
- CSS Grid and Flexbox for layouts
- CSS custom properties for theming
- Responsive design for mobile devices
- Smooth animations and transitions

### Database

The application uses SQLite for simplicity. To use a different database:

1. Install the appropriate database driver
2. Update the database connection in `server.js`
3. Modify the SQL queries as needed

## Security Considerations

- File upload validation (type and size limits)
- SQL injection prevention with parameterized queries
- CORS configuration for API access
- Input sanitization for user data

## Development

### Adding New Features

1. **Frontend**: Add HTML structure, CSS styles, and JavaScript functionality
2. **Backend**: Add new routes in `server.js`
3. **Database**: Update schema if needed

### Testing

Test the application by:
1. Uploading various file types
2. Testing search functionality
3. Verifying responsive design on different devices
4. Checking file download functionality

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the PORT in `server.js` or kill the process using port 3000
2. **File upload fails**: Check file size and type restrictions
3. **Database errors**: Ensure SQLite is properly installed
4. **Styling issues**: Clear browser cache and check CSS file paths

### Logs

Check the console output for error messages and debugging information.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please create an issue in the project repository.

---

**Happy Studying! 📚**
