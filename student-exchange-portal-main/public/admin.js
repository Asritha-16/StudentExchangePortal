// Admin Dashboard JavaScript
let adminToken = null;
let currentPage = 1;
let currentTab = 'files';
let selectedFiles = new Set();

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Always require login on admin page open
    adminToken = null;
    localStorage.removeItem('adminToken');
    showLogin();
    
    // Setup event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Login form
    document.getElementById('adminLoginForm').addEventListener('submit', handleLogin);
    
    // Search inputs
    document.getElementById('fileSearch').addEventListener('input', debounce(loadFiles, 500));
    document.getElementById('fileSubject').addEventListener('change', loadFiles);
    document.getElementById('fileType').addEventListener('change', loadFiles);
    document.getElementById('testSubject').addEventListener('change', loadTests);
    document.getElementById('testSemester').addEventListener('change', loadTests);
    document.getElementById('doubtStatus').addEventListener('change', loadDoubts);
    document.getElementById('doubtSubject').addEventListener('change', loadDoubts);
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            adminToken = data.token;
            localStorage.setItem('adminToken', adminToken);
            showDashboard();
            loadStats();
            showToast('Login successful!', 'success');
        } else {
            showToast(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Network error. Please try again.', 'error');
    }
}

function logout() {
    adminToken = null;
    localStorage.removeItem('adminToken');
    showLogin();
    showToast('Logged out successfully', 'success');
}

function showLogin() {
    document.getElementById('loginScreen').style.display = 'block';
    document.getElementById('adminDashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
}

// Tab switching
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    currentTab = tabName;
    
    // Load data for the tab
    switch(tabName) {
        case 'files':
            loadFiles();
            break;
        case 'tests':
            loadTests();
            break;
        case 'doubts':
            loadDoubts();
            break;
        case 'attempts':
            loadAttempts();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

// Statistics loading
async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (response.ok) {
            document.getElementById('totalFiles').textContent = data.totalFiles;
            document.getElementById('totalSubjects').textContent = data.totalSubjects;
            document.getElementById('totalTests').textContent = data.totalTests;
            document.getElementById('totalDoubts').textContent = data.totalDoubts;
            document.getElementById('totalAttempts').textContent = data.totalAttempts;
        }
    } catch (error) {
        console.error('Stats loading error:', error);
    }
}

// Files management
async function loadFiles() {
    const search = document.getElementById('fileSearch').value;
    const subject = document.getElementById('fileSubject').value;
    const type = document.getElementById('fileType').value;
    
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 20,
            search,
            subject,
            type
        });
        
        const response = await fetch(`/api/admin/files?${params}`);
        const data = await response.json();
        
        if (response.ok) {
            displayFiles(data.files);
            updatePagination(data.page, data.totalPages, 'files');
            loadSubjects('fileSubject');
        } else {
            showToast('Failed to load files', 'error');
        }
    } catch (error) {
        console.error('Files loading error:', error);
        showToast('Network error loading files', 'error');
    }
}

function displayFiles(files) {
    const tbody = document.getElementById('filesTableBody');
    
    if (files.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No files found</td></tr>';
        return;
    }
    
    tbody.innerHTML = files.map(file => `
        <tr>
            <td>
                <input type="checkbox" class="file-checkbox" value="${file.id}" 
                       onchange="toggleFileSelection(${file.id})">
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-file-${getFileIcon(file.file_type)}"></i>
                    <div>
                        <div style="font-weight: 500;">${file.original_name}</div>
                        <div style="font-size: 0.8rem; color: #666;">${file.description || 'No description'}</div>
                    </div>
                </div>
            </td>
            <td>${file.subject}</td>
            <td>${file.file_type.toUpperCase()}</td>
            <td>${formatFileSize(file.file_size)}</td>
            <td>${formatDate(file.upload_date)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-admin btn-view" onclick="viewFile(${file.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-admin btn-delete" onclick="deleteFile(${file.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Mock tests management
async function loadTests() {
    const subject = document.getElementById('testSubject').value;
    const semester = document.getElementById('testSemester').value;
    
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 20,
            subject,
            semester
        });
        
        const response = await fetch(`/api/admin/tests?${params}`);
        const data = await response.json();
        
        if (response.ok) {
            displayTests(data);
            loadSubjects('testSubject');
        } else {
            showToast('Failed to load tests', 'error');
        }
    } catch (error) {
        console.error('Tests loading error:', error);
        showToast('Network error loading tests', 'error');
    }
}

function displayTests(tests) {
    const tbody = document.getElementById('testsTableBody');
    
    if (tests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No tests found</td></tr>';
        return;
    }
    
    tbody.innerHTML = tests.map(test => `
        <tr>
            <td>${test.title}</td>
            <td>${test.subject}</td>
            <td>${test.semester || 'N/A'}</td>
            <td>${test.total_questions}</td>
            <td>${test.duration_minutes} min</td>
            <td>${formatDate(test.created_date)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-admin btn-view" onclick="viewTest(${test.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-admin btn-delete" onclick="deleteTest(${test.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Doubts management
async function loadDoubts() {
    const status = document.getElementById('doubtStatus').value;
    const subject = document.getElementById('doubtSubject').value;
    
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 20,
            status,
            subject
        });
        
        const response = await fetch(`/api/admin/doubts?${params}`);
        const data = await response.json();
        
        if (response.ok) {
            displayDoubts(data);
            loadSubjects('doubtSubject');
        } else {
            showToast('Failed to load doubts', 'error');
        }
    } catch (error) {
        console.error('Doubts loading error:', error);
        showToast('Network error loading doubts', 'error');
    }
}

function displayDoubts(doubts) {
    const tbody = document.getElementById('doubtsTableBody');
    
    if (doubts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No doubts found</td></tr>';
        return;
    }
    
    tbody.innerHTML = doubts.map(doubt => `
        <tr>
            <td>
                <div style="font-weight: 500;">${doubt.title}</div>
                <div style="font-size: 0.8rem; color: #666; margin-top: 5px;">
                    ${doubt.description.substring(0, 100)}${doubt.description.length > 100 ? '...' : ''}
                </div>
            </td>
            <td>${doubt.student_name}</td>
            <td>${doubt.subject}</td>
            <td>
                <span class="status-badge ${doubt.status}">${doubt.status}</span>
            </td>
            <td>${doubt.response_count}</td>
            <td>${formatDate(doubt.created_date)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-admin btn-view" onclick="viewDoubt(${doubt.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-admin btn-delete" onclick="deleteDoubt(${doubt.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Test attempts management
async function loadAttempts() {
    try {
        const response = await fetch('/api/admin/attempts');
        const data = await response.json();
        
        if (response.ok) {
            displayAttempts(data);
        } else {
            showToast('Failed to load attempts', 'error');
        }
    } catch (error) {
        console.error('Attempts loading error:', error);
        showToast('Network error loading attempts', 'error');
    }
}

function displayAttempts(attempts) {
    const tbody = document.getElementById('attemptsTableBody');
    
    if (attempts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading">No attempts found</td></tr>';
        return;
    }
    
    tbody.innerHTML = attempts.map(attempt => `
        <tr>
            <td>${attempt.student_name}</td>
            <td>${attempt.test_title}</td>
            <td>${attempt.subject}</td>
            <td>${attempt.score}/${attempt.total_questions}</td>
            <td>${Math.round((attempt.score / attempt.total_questions) * 100)}%</td>
            <td>${attempt.time_taken} min</td>
            <td>${formatDate(attempt.attempt_date)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-admin btn-delete" onclick="deleteAttempt(${attempt.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Analytics
async function loadAnalytics() {
    try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (response.ok) {
            displayFileTypesChart(data.fileTypes);
            displayTopSubjectsChart(data.topSubjects);
            displayRecentUploadsChart(data.recentUploads);
        }
    } catch (error) {
        console.error('Analytics loading error:', error);
    }
}

function displayFileTypesChart(fileTypes) {
    const container = document.getElementById('fileTypesChart');
    
    if (fileTypes.length === 0) {
        container.innerHTML = '<p>No data available</p>';
        return;
    }
    
    const total = fileTypes.reduce((sum, item) => sum + item.count, 0);
    
    container.innerHTML = fileTypes.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 10px; background: #f8f9ff; border-radius: 5px;">
            <span>${item.file_type.toUpperCase()}</span>
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 200px; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden;">
                    <div style="width: ${(item.count / total) * 100}%; height: 100%; background: #667eea; transition: width 0.3s ease;"></div>
                </div>
                <span style="font-weight: 600;">${item.count}</span>
            </div>
        </div>
    `).join('');
}

function displayTopSubjectsChart(subjects) {
    const container = document.getElementById('topSubjectsChart');
    
    if (subjects.length === 0) {
        container.innerHTML = '<p>No data available</p>';
        return;
    }
    
    const maxCount = Math.max(...subjects.map(s => s.count));
    
    container.innerHTML = subjects.map(subject => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 10px; background: #f8f9ff; border-radius: 5px;">
            <span>${subject.subject}</span>
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 200px; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden;">
                    <div style="width: ${(subject.count / maxCount) * 100}%; height: 100%; background: #667eea; transition: width 0.3s ease;"></div>
                </div>
                <span style="font-weight: 600;">${subject.count}</span>
            </div>
        </div>
    `).join('');
}

function displayRecentUploadsChart(uploads) {
    const container = document.getElementById('recentUploadsChart');
    
    if (uploads.length === 0) {
        container.innerHTML = '<p>No data available</p>';
        return;
    }
    
    const maxCount = Math.max(...uploads.map(u => u.count));
    
    container.innerHTML = uploads.map(upload => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 10px; background: #f8f9ff; border-radius: 5px;">
            <span>${formatDate(upload.date)}</span>
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 200px; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden;">
                    <div style="width: ${(upload.count / maxCount) * 100}%; height: 100%; background: #667eea; transition: width 0.3s ease;"></div>
                </div>
                <span style="font-weight: 600;">${upload.count}</span>
            </div>
        </div>
    `).join('');
}

// Delete functions
async function deleteFile(id) {
    if (!confirm('Are you sure you want to delete this file?')) return;
    
    try {
        const response = await fetch(`/api/admin/files/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('File deleted successfully', 'success');
            loadFiles();
            loadStats();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to delete file', 'error');
        }
    } catch (error) {
        console.error('Delete file error:', error);
        showToast('Network error deleting file', 'error');
    }
}

async function deleteTest(id) {
    if (!confirm('Are you sure you want to delete this test?')) return;
    
    try {
        const response = await fetch(`/api/admin/tests/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Test deleted successfully', 'success');
            loadTests();
            loadStats();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to delete test', 'error');
        }
    } catch (error) {
        console.error('Delete test error:', error);
        showToast('Network error deleting test', 'error');
    }
}

async function deleteDoubt(id) {
    if (!confirm('Are you sure you want to delete this doubt?')) return;
    
    try {
        const response = await fetch(`/api/admin/doubts/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Doubt deleted successfully', 'success');
            loadDoubts();
            loadStats();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to delete doubt', 'error');
        }
    } catch (error) {
        console.error('Delete doubt error:', error);
        showToast('Network error deleting doubt', 'error');
    }
}

async function deleteAttempt(id) {
    if (!confirm('Are you sure you want to delete this attempt?')) return;
    
    try {
        const response = await fetch(`/api/admin/attempts/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Attempt deleted successfully', 'success');
            loadAttempts();
            loadStats();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to delete attempt', 'error');
        }
    } catch (error) {
        console.error('Delete attempt error:', error);
        showToast('Network error deleting attempt', 'error');
    }
}

// Bulk operations
function toggleFileSelection(fileId) {
    if (selectedFiles.has(fileId)) {
        selectedFiles.delete(fileId);
    } else {
        selectedFiles.add(fileId);
    }
    
    updateBulkDeleteButton();
}

function toggleSelectAll() {
    const selectAll = document.getElementById('selectAllFiles').checked;
    const checkboxes = document.querySelectorAll('.file-checkbox');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll;
        const fileId = parseInt(checkbox.value);
        if (selectAll) {
            selectedFiles.add(fileId);
        } else {
            selectedFiles.delete(fileId);
        }
    });
    
    updateBulkDeleteButton();
}

function updateBulkDeleteButton() {
    const bulkDeleteBtn = document.getElementById('bulkDeleteBtn');
    bulkDeleteBtn.disabled = selectedFiles.size === 0;
    bulkDeleteBtn.textContent = `Delete Selected (${selectedFiles.size})`;
}

async function bulkDeleteFiles() {
    if (selectedFiles.size === 0) return;
    
    if (!confirm(`Are you sure you want to delete ${selectedFiles.size} files?`)) return;
    
    try {
        const response = await fetch('/api/admin/files/bulk-delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fileIds: Array.from(selectedFiles) })
        });
        
        if (response.ok) {
            const data = await response.json();
            showToast(data.message, 'success');
            selectedFiles.clear();
            document.getElementById('selectAllFiles').checked = false;
            loadFiles();
            loadStats();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to delete files', 'error');
        }
    } catch (error) {
        console.error('Bulk delete error:', error);
        showToast('Network error deleting files', 'error');
    }
}

// Utility functions
async function loadSubjects(selectId) {
    try {
        const response = await fetch('/subjects');
        const subjects = await response.json();
        
        const select = document.getElementById(selectId);
        const currentValue = select.value;
        
        select.innerHTML = '<option value="">All Subjects</option>' + 
            subjects.map(subject => `<option value="${subject}">${subject}</option>`).join('');
        
        select.value = currentValue;
    } catch (error) {
        console.error('Error loading subjects:', error);
    }
}

function getFileIcon(fileType) {
    const icons = {
        '.pdf': 'pdf',
        '.doc': 'word',
        '.docx': 'word',
        '.txt': 'alt',
        '.jpg': 'image',
        '.jpeg': 'image',
        '.png': 'image'
    };
    return icons[fileType] || 'file';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function updatePagination(page, totalPages, type) {
    const container = document.getElementById(type + 'Pagination');
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `<button ${page === 1 ? 'disabled' : ''} onclick="changePage(${page - 1}, '${type}')">
        <i class="fas fa-chevron-left"></i> Previous
    </button>`;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === page || i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
            paginationHTML += `<button class="${i === page ? 'active' : ''}" onclick="changePage(${i}, '${type}')">${i}</button>`;
        } else if (i === page - 3 || i === page + 3) {
            paginationHTML += '<span>...</span>';
        }
    }
    
    // Next button
    paginationHTML += `<button ${page === totalPages ? 'disabled' : ''} onclick="changePage(${page + 1}, '${type}')">
        Next <i class="fas fa-chevron-right"></i>
    </button>`;
    
    container.innerHTML = paginationHTML;
}

function changePage(page, type) {
    currentPage = page;
    
    switch(type) {
        case 'files':
            loadFiles();
            break;
        case 'tests':
            loadTests();
            break;
        case 'doubts':
            loadDoubts();
            break;
        case 'attempts':
            loadAttempts();
            break;
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// View functions (placeholder for now)
function viewFile(id) {
    showToast('View file functionality coming soon', 'info');
}

function viewTest(id) {
    showToast('View test functionality coming soon', 'info');
}

function viewDoubt(id) {
    showToast('View doubt functionality coming soon', 'info');
}
