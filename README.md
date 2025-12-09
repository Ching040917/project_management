# AutoAssess - Autonomous Programming Assignment Evaluation System

## Project Overview
AutoAssess is a web-based system designed to help lecturers evaluate programming logic design assignments submitted by Foundation students. The system automates file monitoring, data extraction, rubric-based evaluation, and report generation.

## 📁 Project Structure

```
Project_Management_ass/
│
├── frontend/                 # Frontend web application
│   ├── index.html           # Main dashboard page
│   ├── css/
│   │   └── styles.css       # Application styling
│   ├── js/
│   │   └── app.js           # Application logic
│   └── assets/              # Images, icons, etc.
│
├── backend/                 # Backend API (to be implemented)
│   └── API_ENDPOINTS.md     # Backend API documentation
│
└── README.md               # This file
```

## 🎯 System Features

1. **File Monitoring**: Automatically detects new submissions in OneDrive
2. **Data Extraction**: Extracts student name and ID from filenames or document content
3. **Rubric-Based Evaluation**: Assesses logic, flowchart, pseudocode, and formatting
4. **Report Generation**: Creates individual assessment reports and spreadsheet exports
5. **Lecturer Dashboard**: View submissions, scores, and download reports

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge)
- Backend server (to be set up with your preferred framework)
- Azure account for OneDrive integration

### Running the Frontend

1. Open the project folder:
   ```bash
   cd Project_Management_ass
   ```

2. Open `frontend/index.html` in your web browser, or use a local server:
   
   **Using Python:**
   ```bash
   cd frontend
   python -m http.server 8000
   ```
   Then visit: http://localhost:8000

   **Using Node.js (http-server):**
   ```bash
   cd frontend
   npx http-server -p 8000
   ```
   Then visit: http://localhost:8000

3. The dashboard will load with demo functionality. Backend integration is needed for full features.

## 💻 Technology Stack

### Frontend
- **HTML5**: Structure and markup
- **CSS3**: Modern, responsive styling
- **Vanilla JavaScript**: Interactive functionality
- **No dependencies**: Pure frontend implementation

### Backend (To Be Implemented)
Choose one of these options:
- **Python + Flask**: Simple and quick to set up
- **Node.js + Express**: JavaScript full-stack
- **ASP.NET Core**: Microsoft ecosystem integration

### Cloud Platform
- **Azure**: OneDrive integration via Microsoft Graph API
- **Azure AD**: Authentication
- **Azure Storage**: File and report storage
- **Azure SQL/Cosmos DB**: Database

## 📋 Current Status

### ✅ Completed
- Frontend HTML structure
- Complete CSS styling with responsive design
- JavaScript application logic with all UI interactions
- Demo functionality for testing UI/UX
- Backend API endpoint documentation

### 🔨 To Do
- Backend framework setup
- Azure AD app registration
- Microsoft Graph API integration
- Database schema design
- API endpoint implementation
- File extraction logic
- Evaluation/rubric implementation
- Report generation (PDF/Excel)
- Authentication system

## 🔗 Backend Integration

The frontend is ready for backend integration. All API calls are marked with `TODO: Backend Integration` comments in `frontend/js/app.js`.

See `backend/API_ENDPOINTS.md` for complete backend API specifications.

### Key Integration Points:
1. **Sync with OneDrive**: `POST /api/sync`
2. **Get Submissions**: `GET /api/submissions`
3. **Evaluate Submission**: `POST /api/evaluate/:id`
4. **Generate Reports**: `GET /api/reports/individual/:id`
5. **Export Spreadsheet**: `GET /api/reports/spreadsheet`

## 📊 Dashboard Features

### Overview Section
- Total submissions count
- Evaluated submissions count
- Pending submissions count
- Average score across all submissions

### File Monitoring
- OneDrive folder path configuration
- Real-time sync status
- Manual sync button
- Last sync timestamp

### Submissions Table
- Student name and ID
- File name and submission date
- Status badges (Pending, Evaluated, Error)
- Score display with color coding
- Action buttons (View, Evaluate, Download Report)

### Filtering & Search
- Filter by status (All, Pending, Evaluated, Error)
- Search by student name, ID, or filename

### Report Generation
- Individual assessment reports (PDF)
- Summary spreadsheet export (Excel/CSV)
- Class analytics (coming soon)

## 🎨 UI Features

- **Modern Design**: Clean, professional interface
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Color-Coded Status**: Easy visual identification
- **Interactive Elements**: Smooth transitions and hover effects
- **Modal Dialogs**: For detailed submission viewing
- **Loading States**: Clear feedback during operations
- **Notifications**: Toast messages for user actions

## 📝 File Naming Convention

Students should submit files with this naming pattern:
```
Assignment[Number]_[StudentName]_[StudentID].[extension]
```

Example: `Assignment1_JohnDoe_S12345.pdf`

The system will automatically extract:
- Student Name: John Doe
- Student ID: S12345

## 🔧 Configuration

### OneDrive Folder Path
Default: `/Assignments/Foundation`

You can change this in the dashboard or configure it in the backend.

### Evaluation Rubric
Default criteria (customize in backend):
- Logic Design (25 points)
- Flowchart Quality (20 points)
- Pseudocode Structure (25 points)
- Formatting & Presentation (15 points)
- Comments & Documentation (15 points)

**Total: 100 points**

## 🚧 Development Roadmap

### Phase 1: Frontend (✅ Complete)
- Dashboard UI
- Submissions table
- Filtering and search
- Report generation UI
- Responsive design

### Phase 2: Backend Setup (Next)
1. Choose and set up backend framework
2. Set up Azure AD authentication
3. Configure OneDrive access
4. Create database schema
5. Implement basic API endpoints

### Phase 3: Core Features
1. File monitoring and sync
2. Data extraction from files
3. Evaluation logic implementation
4. Report generation (PDF)
5. Spreadsheet export

### Phase 4: Advanced Features
1. Authentication system
2. Analytics dashboard
3. Batch operations
4. File preview
5. Custom rubrics

### Phase 5: Deployment
1. Deploy to Azure App Service
2. Configure CI/CD pipeline
3. Set up monitoring and logging
4. User documentation
5. Testing and bug fixes

## 📖 Documentation

- `frontend/index.html` - Main dashboard interface
- `frontend/css/styles.css` - Complete styling documentation
- `frontend/js/app.js` - JavaScript with inline comments
- `backend/API_ENDPOINTS.md` - Backend API specifications

## 🤝 Contributing

When implementing the backend:
1. Follow the API specification in `backend/API_ENDPOINTS.md`
2. Test each endpoint before integration
3. Update documentation as needed
4. Ensure proper error handling

## 📧 Support

For questions or issues during development, refer to:
- Microsoft Graph API documentation
- Azure AD authentication guides
- Your chosen backend framework documentation

## 📄 License

This project is for educational purposes as part of the Foundation programming course.

---

**Last Updated**: December 8, 2025  
**Status**: Frontend Complete, Backend Pending
