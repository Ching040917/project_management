// ========================================
// AutoAssess - Firebase Integration
// ========================================

import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    query,
    where,
    orderBy,
    onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

import {
    ref,
    uploadBytes,
    getDownloadURL
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

// Global state management
const state = {
    submissions: [],
    filteredSubmissions: [],
    unsubscribe: null
};

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Wait for Firebase to initialize
    const checkFirebase = setInterval(() => {
        if (window.db && window.storage) {
            clearInterval(checkFirebase);
            initializeApp();
            attachEventListeners();
            loadSubmissions();
        }
    }, 100);
});

function initializeApp() {
    console.log('AutoAssess initialized with Firebase');
    updateStats();
}

// ========================================
// EVENT LISTENERS
// ========================================

function attachEventListeners() {
    // Sync button - now used for upload
    document.getElementById('sync-button').addEventListener('click', showUploadModal);

    // Filter and search
    document.getElementById('status-filter').addEventListener('change', handleFilter);
    document.getElementById('search-input').addEventListener('input', handleSearch);

    // Report generation buttons
    document.getElementById('generate-individual-btn').addEventListener('click', generateIndividualReports);
    document.getElementById('generate-spreadsheet-btn').addEventListener('click', generateSpreadsheet);
    document.getElementById('view-analytics-btn').addEventListener('click', viewAnalytics);

    // Modal controls
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-cancel').addEventListener('click', closeModal);
}

// ========================================
// FILE UPLOAD (REPLACES ONEDRIVE SYNC)
// ========================================

function showUploadModal() {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class="upload-section">
            <h3>📤 Upload Student Assignment</h3>
            <form id="upload-form">
                <div class="form-group">
                    <label>Student Name:</label>
                    <input type="text" id="student-name" required placeholder="e.g. John Doe">
                </div>
                <div class="form-group">
                    <label>Student ID:</label>
                    <input type="text" id="student-id" required placeholder="e.g. TP12345">
                </div>
                <div class="form-group">
                    <label>Assignment File:</label>
                    <input type="file" id="file-input" accept=".pdf,.doc,.docx,.jpg,.png" required>
                    <small>Accepted: PDF, Word, Images</small>
                </div>
                <button type="submit" class="btn btn-primary" style="margin-top: 1rem;">Upload</button>
            </form>
        </div>
    `;

    document.getElementById('upload-form').addEventListener('submit', handleFileUpload);
    document.getElementById('modal-evaluate').style.display = 'none';
    openModal();
}

async function handleFileUpload(e) {
    e.preventDefault();

    const studentName = document.getElementById('student-name').value;
    const studentId = document.getElementById('student-id').value;
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];

    if (!file) {
        showNotification('Please select a file', 'error');
        return;
    }

    showLoading(true);
    closeModal();

    try {
        // Upload file to Firebase Storage
        const storageRef = ref(window.storage, `submissions/${studentId}/${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const fileUrl = await getDownloadURL(snapshot.ref);

        // Save submission data to Firestore
        const submissionData = {
            studentName: studentName,
            studentId: studentId,
            fileName: file.name,
            fileUrl: fileUrl,
            fileSize: file.size,
            fileType: file.type,
            submittedDate: new Date().toISOString(),
            status: 'pending',
            score: null,
            evaluation: null,
            createdAt: new Date()
        };

        await addDoc(collection(window.db, 'submissions'), submissionData);

        showNotification('✅ File uploaded successfully!', 'success');

    } catch (error) {
        console.error('Upload error:', error);
        showNotification('❌ Upload failed: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

// ========================================
// LOAD SUBMISSIONS FROM FIRESTORE
// ========================================

function loadSubmissions() {
    // Real-time listener for submissions
    const q = query(
        collection(window.db, 'submissions'),
        orderBy('createdAt', 'desc')
    );

    state.unsubscribe = onSnapshot(q, (snapshot) => {
        state.submissions = [];
        snapshot.forEach((doc) => {
            state.submissions.push({
                id: doc.id,
                ...doc.data()
            });
        });

        state.filteredSubmissions = [...state.submissions];
        updateSubmissionsTable();
        updateStats();

        console.log(`📊 Loaded ${state.submissions.length} submissions`);
    }, (error) => {
        console.error('Error loading submissions:', error);
        showNotification('Failed to load submissions', 'error');
    });
}

// ========================================
// SUBMISSIONS TABLE & FILTERING
// ========================================

function updateSubmissionsTable() {
    const tbody = document.getElementById('submissions-tbody');
    tbody.innerHTML = '';

    if (state.filteredSubmissions.length === 0) {
        tbody.innerHTML = `
            <tr class="no-data">
                <td colspan="7">No submissions found. Click "Sync Now" button to upload assignments.</td>
            </tr>
        `;
        return;
    }

    state.filteredSubmissions.forEach(submission => {
        const row = createSubmissionRow(submission);
        tbody.appendChild(row);
    });
}

function createSubmissionRow(submission) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${submission.studentName}</td>
        <td>${submission.studentId}</td>
        <td>${submission.fileName}</td>
        <td>${formatDate(submission.submittedDate)}</td>
        <td>${createStatusBadge(submission.status)}</td>
        <td>${createScoreDisplay(submission.score)}</td>
        <td>${createActionButtons(submission)}</td>
    `;
    return row;
}

function createStatusBadge(status) {
    const statusClass = `status-${status}`;
    const statusText = status.charAt(0).toUpperCase() + status.slice(1);
    return `<span class="status-badge ${statusClass}">${statusText}</span>`;
}

function createScoreDisplay(score) {
    if (score === null || score === undefined) {
        return '<span class="text-secondary">—</span>';
    }

    let scoreClass = 'score-low';
    if (score >= 70) scoreClass = 'score-high';
    else if (score >= 50) scoreClass = 'score-medium';

    return `<span class="score-display ${scoreClass}">${score}%</span>`;
}

function createActionButtons(submission) {
    return `
        <div class="action-buttons">
            <button class="action-btn btn-primary" onclick="window.viewSubmission('${submission.id}')">View</button>
            ${submission.status === 'pending'
            ? `<button class="action-btn btn-success" onclick="window.evaluateNow('${submission.id}')">Evaluate</button>`
            : `<button class="action-btn btn-secondary" onclick="window.downloadReport('${submission.id}')">Report</button>`
        }
        </div>
    `;
}

function handleFilter() {
    const filterValue = document.getElementById('status-filter').value;

    if (filterValue === 'all') {
        state.filteredSubmissions = [...state.submissions];
    } else {
        state.filteredSubmissions = state.submissions.filter(
            sub => sub.status === filterValue
        );
    }

    updateSubmissionsTable();
}

function handleSearch() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();

    if (!searchTerm) {
        state.filteredSubmissions = [...state.submissions];
    } else {
        state.filteredSubmissions = state.submissions.filter(sub =>
            sub.studentName.toLowerCase().includes(searchTerm) ||
            sub.studentId.toLowerCase().includes(searchTerm) ||
            sub.fileName.toLowerCase().includes(searchTerm)
        );
    }

    updateSubmissionsTable();
}

// ========================================
// SUBMISSION ACTIONS
// ========================================

window.viewSubmission = function (submissionId) {
    const submission = state.submissions.find(s => s.id === submissionId);
    if (!submission) return;

    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class="submission-details">
            <h3>${submission.studentName} (${submission.studentId})</h3>
            <p><strong>File:</strong> ${submission.fileName}</p>
            <p><strong>Submitted:</strong> ${formatDateTime(submission.submittedDate)}</p>
            <p><strong>Status:</strong> ${createStatusBadge(submission.status)}</p>
            ${submission.score ? `<p><strong>Score:</strong> ${createScoreDisplay(submission.score)}</p>` : ''}
            
            <hr style="margin: 1rem 0;">
            
            <h4>File Preview</h4>
            <div style="padding: 1rem; background: var(--light-bg); border-radius: 5px; margin-top: 0.5rem;">
                <a href="${submission.fileUrl}" target="_blank" class="btn btn-primary">📄 Open File</a>
            </div>
            
            ${submission.evaluation ? `
                <hr style="margin: 1rem 0;">
                <h4>Evaluation Details</h4>
                <div style="background: var(--light-bg); padding: 1rem; border-radius: 5px;">
                    <p><strong>Logic:</strong> ${submission.evaluation.logic?.score}/${submission.evaluation.logic?.maxScore}</p>
                    <p><strong>Flowchart:</strong> ${submission.evaluation.flowchart?.score}/${submission.evaluation.flowchart?.maxScore}</p>
                    <p><strong>Pseudocode:</strong> ${submission.evaluation.pseudocode?.score}/${submission.evaluation.pseudocode?.maxScore}</p>
                    <p><strong>Formatting:</strong> ${submission.evaluation.formatting?.score}/${submission.evaluation.formatting?.maxScore}</p>
                    <p><strong>Comments:</strong> ${submission.evaluation.comments?.score}/${submission.evaluation.comments?.maxScore}</p>
                </div>
            ` : ''}
        </div>
    `;

    document.getElementById('modal-evaluate').style.display = submission.status === 'pending' ? 'inline-flex' : 'none';
    document.getElementById('modal-evaluate').onclick = () => {
        closeModal();
        window.evaluateNow(submissionId);
    };
    openModal();
}

window.evaluateNow = async function (submissionId) {
    showLoading(true);

    try {
        // Simulated evaluation (replace with AI evaluation later)
        const evaluation = {
            logic: { score: Math.floor(Math.random() * 10) + 15, maxScore: 25 },
            flowchart: { score: Math.floor(Math.random() * 5) + 15, maxScore: 20 },
            pseudocode: { score: Math.floor(Math.random() * 8) + 17, maxScore: 25 },
            formatting: { score: Math.floor(Math.random() * 5) + 10, maxScore: 15 },
            comments: { score: Math.floor(Math.random() * 5) + 10, maxScore: 15 }
        };

        const totalScore = Math.round(
            (evaluation.logic.score + evaluation.flowchart.score +
                evaluation.pseudocode.score + evaluation.formatting.score +
                evaluation.comments.score)
        );

        // Update in Firestore
        const submissionRef = doc(window.db, 'submissions', submissionId);
        await updateDoc(submissionRef, {
            status: 'evaluated',
            score: totalScore,
            evaluation: evaluation,
            evaluatedDate: new Date().toISOString()
        });

        showNotification('✅ Evaluation completed!', 'success');

    } catch (error) {
        console.error('Evaluation error:', error);
        showNotification('❌ Evaluation failed: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
}

window.downloadReport = function (submissionId) {
    const submission = state.submissions.find(s => s.id === submissionId);
    if (!submission) return;

    // Generate simple text report
    let report = `AUTOASSESS EVALUATION REPORT\n`;
    report += `================================\n\n`;
    report += `Student Name: ${submission.studentName}\n`;
    report += `Student ID: ${submission.studentId}\n`;
    report += `File: ${submission.fileName}\n`;
    report += `Submitted: ${formatDateTime(submission.submittedDate)}\n`;
    report += `Evaluated: ${formatDateTime(submission.evaluatedDate)}\n\n`;
    report += `SCORE: ${submission.score}/100\n\n`;

    if (submission.evaluation) {
        report += `DETAILED BREAKDOWN:\n`;
        report += `- Logic Design: ${submission.evaluation.logic.score}/${submission.evaluation.logic.maxScore}\n`;
        report += `- Flowchart: ${submission.evaluation.flowchart.score}/${submission.evaluation.flowchart.maxScore}\n`;
        report += `- Pseudocode: ${submission.evaluation.pseudocode.score}/${submission.evaluation.pseudocode.maxScore}\n`;
        report += `- Formatting: ${submission.evaluation.formatting.score}/${submission.evaluation.formatting.maxScore}\n`;
        report += `- Comments: ${submission.evaluation.comments.score}/${submission.evaluation.comments.maxScore}\n`;
    }

    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Report_${submission.studentId}_${submission.studentName.replace(/\s+/g, '_')}.txt`;
    a.click();

    showNotification('✅ Report downloaded!', 'success');
}

// ========================================
// REPORT GENERATION
// ========================================

async function generateIndividualReports() {
    const evaluatedCount = state.submissions.filter(s => s.status === 'evaluated').length;

    if (evaluatedCount === 0) {
        showNotification('⚠️ No evaluated submissions to generate reports for', 'warning');
        return;
    }

    showNotification(`📄 Generating ${evaluatedCount} reports...`, 'info');

    // Generate reports for all evaluated submissions
    state.submissions
        .filter(s => s.status === 'evaluated')
        .forEach(sub => window.downloadReport(sub.id));
}

async function generateSpreadsheet() {
    if (state.submissions.length === 0) {
        showNotification('⚠️ No submissions to export', 'warning');
        return;
    }

    // Simple CSV export
    let csv = 'Student Name,Student ID,File Name,Submitted Date,Status,Score\n';

    state.submissions.forEach(sub => {
        csv += `"${sub.studentName}","${sub.studentId}","${sub.fileName}","${sub.submittedDate}","${sub.status}","${sub.score || 'N/A'}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AutoAssess_Submissions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();

    showNotification('✅ Spreadsheet exported!', 'success');
}

function viewAnalytics() {
    if (state.submissions.length === 0) {
        showNotification('⚠️ No data for analytics', 'warning');
        return;
    }

    const evaluated = state.submissions.filter(s => s.status === 'evaluated');
    const avgScore = evaluated.length > 0
        ? Math.round(evaluated.reduce((sum, s) => sum + s.score, 0) / evaluated.length)
        : 0;

    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div class="analytics-view">
            <h3>📊 Class Analytics</h3>
            <div class="stats-grid" style="margin-top: 1rem;">
                <div style="background: var(--light-bg); padding: 1rem; border-radius: 5px;">
                    <h4>Total Submissions</h4>
                    <p style="font-size: 2rem; font-weight: bold;">${state.submissions.length}</p>
                </div>
                <div style="background: var(--light-bg); padding: 1rem; border-radius: 5px;">
                    <h4>Average Score</h4>
                    <p style="font-size: 2rem; font-weight: bold; color: var(--primary-color);">${avgScore}%</p>
                </div>
            </div>
            <div style="margin-top: 1rem;">
                <h4>Score Distribution</h4>
                <p>90-100: ${evaluated.filter(s => s.score >= 90).length} students</p>
                <p>80-89: ${evaluated.filter(s => s.score >= 80 && s.score < 90).length} students</p>
                <p>70-79: ${evaluated.filter(s => s.score >= 70 && s.score < 80).length} students</p>
                <p>60-69: ${evaluated.filter(s => s.score >= 60 && s.score < 70).length} students</p>
                <p>Below 60: ${evaluated.filter(s => s.score < 60).length} students</p>
            </div>
        </div>
    `;

    document.getElementById('modal-evaluate').style.display = 'none';
    openModal();
}

// ========================================
// STATISTICS
// ========================================

function updateStats() {
    const total = state.submissions.length;
    const evaluated = state.submissions.filter(s => s.status === 'evaluated').length;
    const pending = state.submissions.filter(s => s.status === 'pending').length;

    const evaluatedWithScores = state.submissions.filter(s => s.score !== null);
    const avgScore = evaluatedWithScores.length > 0
        ? Math.round(evaluatedWithScores.reduce((sum, s) => sum + s.score, 0) / evaluatedWithScores.length)
        : 0;

    document.getElementById('total-submissions').textContent = total;
    document.getElementById('evaluated-count').textContent = evaluated;
    document.getElementById('pending-count').textContent = pending;
    document.getElementById('avg-score').textContent = `${avgScore}%`;
}

// ========================================
// UI HELPERS
// ========================================

function showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    if (show) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

function openModal() {
    document.getElementById('submission-modal').classList.add('active');
}

function closeModal() {
    document.getElementById('submission-modal').classList.remove('active');
}

function showNotification(message, type = 'info') {
    const colors = {
        success: '#50c878',
        error: '#e74c3c',
        warning: '#f39c12',
        info: '#4a90e2'
    };

    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .form-group {
        margin-bottom: 1rem;
    }
    
    .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
    }
    
    .form-group input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid var(--border-color);
        border-radius: 5px;
        font-size: 1rem;
    }
    
    .form-group small {
        display: block;
        margin-top: 0.25rem;
        color: var(--text-secondary);
        font-size: 0.85rem;
    }
`;
document.head.appendChild(style);
