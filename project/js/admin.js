// Admin dashboard functionality

// Mock admin credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Current admin session
let currentAdmin = null;
let currentSection = 'dashboard';

// Data storage keys
const STORAGE_KEYS = {
    ADMIN_SESSION: 'adminSession',
    JOBS: 'jobsData',
    APPLICATIONS: 'applications',
    MESSAGES: 'messages',
    SETTINGS: 'adminSettings'
};

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('login.html')) {
        initializeLogin();
    } else if (window.location.pathname.includes('dashboard.html')) {
        initializeDashboard();
    }
});

// Login Page Functions
function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Check if already logged in
    const session = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    if (session) {
        const sessionData = JSON.parse(session);
        if (sessionData.expires > Date.now()) {
            window.location.href = 'dashboard.html';
        }
    }
}

function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Clear previous errors
    clearLoginErrors();

    // Validate credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Show loading overlay
        showLoadingOverlay();

        // Simulate login delay
        setTimeout(() => {
            // Create session
            const sessionData = {
                username: username,
                loginTime: Date.now(),
                expires: Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000) // 7 days or 1 day
            };

            localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(sessionData));
            
            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        }, 2000);
    } else {
        // Show error messages
        if (username !== ADMIN_CREDENTIALS.username) {
            showLoginError('username', 'Invalid username');
        }
        if (password !== ADMIN_CREDENTIALS.password) {
            showLoginError('password', 'Invalid password');
        }
    }
}

function showLoginError(field, message) {
    const errorElement = document.getElementById(field + 'Error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function clearLoginErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
}

function showLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'flex';
    }
}

// Dashboard Functions
function initializeDashboard() {
    // Check authentication
    if (!checkAuthentication()) {
        window.location.href = 'login.html';
        return;
    }

    setupDashboardNavigation();
    setupEventListeners();
    loadDashboardData();
    showSection('dashboard');
}

function checkAuthentication() {
    const session = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    if (!session) return false;

    const sessionData = JSON.parse(session);
    if (sessionData.expires <= Date.now()) {
        localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
        return false;
    }

    currentAdmin = sessionData;
    return true;
}

function setupDashboardNavigation() {
    // Sidebar navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            if (section) {
                showSection(section);
                updateActiveNavItem(this);
            }
        });
    });

    // Mobile menu toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mainContent = document.querySelector('.main-content');
    
    if (sidebarToggle && sidebar && mainContent) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
        });
    }

    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

function setupEventListeners() {
    // Add Job Modal
    const addJobBtn = document.getElementById('addJobBtn');
    const addJobModal = document.getElementById('addJobModal');
    const addJobForm = document.getElementById('addJobForm');
    const cancelAddJob = document.getElementById('cancelAddJob');

    if (addJobBtn) {
        addJobBtn.addEventListener('click', () => showModal('addJobModal'));
    }

    if (addJobForm) {
        addJobForm.addEventListener('submit', handleAddJob);
    }

    if (cancelAddJob) {
        cancelAddJob.addEventListener('click', () => hideModal('addJobModal'));
    }

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                hideModal(modal.id);
            }
        });
    });

    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hideModal(modal.id);
            }
        });
    });

    // Filters
    const statusFilter = document.getElementById('statusFilter');
    const searchApplications = document.getElementById('searchApplications');
    const messageStatusFilter = document.getElementById('messageStatusFilter');

    if (statusFilter) {
        statusFilter.addEventListener('change', filterApplications);
    }

    if (searchApplications) {
        searchApplications.addEventListener('input', debounce(filterApplications, 300));
    }

    if (messageStatusFilter) {
        messageStatusFilter.addEventListener('change', filterMessages);
    }

    // Settings
    setupSettingsHandlers();
}

function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update page title
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        pageTitle.textContent = sectionName.charAt(0).toUpperCase() + sectionName.slice(1);
    }

    currentSection = sectionName;

    // Load section-specific data
    switch (sectionName) {
        case 'dashboard':
            loadDashboardStats();
            loadRecentApplications();
            break;
        case 'jobs':
            loadJobsTable();
            break;
        case 'applications':
            loadApplicationsTable();
            break;
        case 'messages':
            loadMessages();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

function updateActiveNavItem(activeItem) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    activeItem.classList.add('active');
}

function loadDashboardData() {
    // Initialize sample data if not exists
    initializeSampleData();
    updateNavigationBadges();
}

function initializeSampleData() {
    // Initialize jobs data if not exists
    if (!localStorage.getItem(STORAGE_KEYS.JOBS)) {
        const sampleJobs = [
            {
                id: 1,
                title: "High School Mathematics Teacher",
                department: "Mathematics",
                type: "Full-time",
                location: "Seattle, WA",
                postedDate: "2024-01-15",
                status: "Open",
                description: "We are seeking a passionate and dedicated Mathematics Teacher...",
                requirements: "Bachelor's degree in Mathematics or related field...",
                salaryRange: "$45,000 - $65,000",
                applicationDeadline: "2024-02-15",
                applicationsCount: 12
            },
            {
                id: 2,
                title: "Elementary Science Teacher",
                department: "Science",
                type: "Full-time",
                location: "Seattle, WA",
                postedDate: "2024-01-12",
                status: "Open",
                description: "Join our elementary team as a Science Teacher...",
                requirements: "Bachelor's degree in Science Education...",
                salaryRange: "$42,000 - $58,000",
                applicationDeadline: "2024-02-10",
                applicationsCount: 8
            }
        ];
        localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(sampleJobs));
    }

    // Initialize applications if not exists
    if (!localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) {
        const sampleApplications = [
            {
                applicationId: "APP-1705123456789-ABC123DEF",
                firstName: "Sarah",
                lastName: "Johnson",
                email: "sarah.johnson@email.com",
                phone: "(206) 555-0123",
                position: "1",
                jobTitle: "High School Mathematics Teacher",
                jobDepartment: "Mathematics",
                submissionDate: "2024-01-20T10:30:00.000Z",
                status: "new",
                experience: "5",
                availability: "2 weeks",
                resumeFileName: "sarah_johnson_resume.pdf"
            },
            {
                applicationId: "APP-1705123456790-XYZ789GHI",
                firstName: "Michael",
                lastName: "Chen",
                email: "michael.chen@email.com",
                phone: "(206) 555-0124",
                position: "2",
                jobTitle: "Elementary Science Teacher",
                jobDepartment: "Science",
                submissionDate: "2024-01-19T14:15:00.000Z",
                status: "reviewed",
                experience: "3",
                availability: "Immediately",
                resumeFileName: "michael_chen_resume.pdf"
            }
        ];
        localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(sampleApplications));
    }

    // Initialize messages if not exists
    if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
        const sampleMessages = [
            {
                id: 1,
                sender: "Emily Rodriguez",
                email: "emily.rodriguez@email.com",
                subject: "Question about Art Teacher Position",
                message: "Hello, I'm interested in the Art Teacher position. Could you provide more information about the art supplies budget and classroom facilities?",
                date: "2024-01-21T09:00:00.000Z",
                status: "unread"
            },
            {
                id: 2,
                sender: "David Wilson",
                email: "david.wilson@email.com",
                subject: "Application Status Inquiry",
                message: "Hi, I submitted my application for the Mathematics Teacher position last week. Could you please update me on the status?",
                date: "2024-01-20T16:30:00.000Z",
                status: "read"
            }
        ];
        localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(sampleMessages));
    }
}

function updateNavigationBadges() {
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]');

    // Update applications badge
    const newApplications = applications.filter(app => app.status === 'new').length;
    const applicationsBadge = document.getElementById('applicationsBadge');
    if (applicationsBadge) {
        applicationsBadge.textContent = newApplications;
        applicationsBadge.style.display = newApplications > 0 ? 'block' : 'none';
    }

    // Update messages badge
    const unreadMessages = messages.filter(msg => msg.status === 'unread').length;
    const messagesBadge = document.getElementById('messagesBadge');
    if (messagesBadge) {
        messagesBadge.textContent = unreadMessages;
        messagesBadge.style.display = unreadMessages > 0 ? 'block' : 'none';
    }
}

function loadDashboardStats() {
    const jobs = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');

    // Calculate stats
    const totalJobs = jobs.filter(job => job.status === 'Open').length;
    const totalApplications = applications.length;
    const newApplications = applications.filter(app => {
        const submissionDate = new Date(app.submissionDate);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return submissionDate >= weekAgo;
    }).length;
    const pendingReviews = applications.filter(app => app.status === 'new').length;

    // Update stats display
    document.getElementById('totalJobs').textContent = totalJobs;
    document.getElementById('totalApplications').textContent = totalApplications;
    document.getElementById('newApplications').textContent = newApplications;
    document.getElementById('pendingReviews').textContent = pendingReviews;
}

function loadRecentApplications() {
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    const recentApplications = applications
        .sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate))
        .slice(0, 5);

    const container = document.getElementById('recentApplications');
    if (container) {
        if (recentApplications.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #64748b; padding: 2rem;">No recent applications</p>';
            return;
        }

        container.innerHTML = recentApplications.map(app => `
            <div class="application-item">
                <div class="applicant-avatar">${app.firstName.charAt(0)}${app.lastName.charAt(0)}</div>
                <div class="applicant-info">
                    <div class="applicant-name">${app.firstName} ${app.lastName}</div>
                    <div class="applicant-position">${app.jobTitle}</div>
                </div>
                <span class="application-status status-${app.status}">${app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span>
            </div>
        `).join('');
    }
}

function loadJobsTable() {
    const jobs = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    
    const tbody = document.getElementById('jobsTableBody');
    if (tbody) {
        if (jobs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem; color: #64748b;">No jobs posted yet</td></tr>';
            return;
        }

        tbody.innerHTML = jobs.map(job => {
            const jobApplications = applications.filter(app => app.position == job.id).length;
            const postedDate = new Date(job.postedDate).toLocaleDateString();
            
            return `
                <tr>
                    <td>${job.title}</td>
                    <td>${job.department}</td>
                    <td>${job.type}</td>
                    <td>${postedDate}</td>
                    <td><span class="application-status status-${job.status.toLowerCase()}">${job.status}</span></td>
                    <td>${jobApplications}</td>
                    <td>
                        <div class="table-actions">
                            <button class="action-btn edit" onclick="editJob(${job.id})">Edit</button>
                            <button class="action-btn delete" onclick="deleteJob(${job.id})">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

function loadApplicationsTable() {
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    
    const tbody = document.getElementById('applicationsTableBody');
    if (tbody) {
        if (applications.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">No applications received yet</td></tr>';
            return;
        }

        tbody.innerHTML = applications.map(app => {
            const submissionDate = new Date(app.submissionDate).toLocaleDateString();
            
            return `
                <tr>
                    <td>${app.firstName} ${app.lastName}</td>
                    <td>${app.jobTitle}</td>
                    <td>${app.email}</td>
                    <td>${submissionDate}</td>
                    <td><span class="application-status status-${app.status}">${app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span></td>
                    <td>
                        <div class="table-actions">
                            <button class="action-btn view" onclick="viewApplication('${app.applicationId}')">View</button>
                            <button class="action-btn edit" onclick="updateApplicationStatus('${app.applicationId}')">Update</button>
                            <button class="action-btn delete" onclick="deleteApplication('${app.applicationId}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

function loadMessages() {
    const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]');
    
    const container = document.getElementById('messagesContainer');
    if (container) {
        if (messages.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 4rem; color: #64748b;"><h3>No messages</h3><p>No inquiries have been received yet.</p></div>';
            return;
        }

        container.innerHTML = messages.map(message => {
            const messageDate = new Date(message.date).toLocaleDateString();
            
            return `
                <div class="message-item ${message.status}">
                    <div class="message-header">
                        <span class="message-sender">${message.sender}</span>
                        <span class="message-date">${messageDate}</span>
                    </div>
                    <div class="message-subject">${message.subject}</div>
                    <div class="message-preview">${message.message}</div>
                    <div class="message-actions">
                        <button class="btn btn-small btn-primary" onclick="markAsRead('${message.id}')">
                            ${message.status === 'unread' ? 'Mark as Read' : 'Mark as Unread'}
                        </button>
                        <button class="btn btn-small btn-secondary" onclick="replyToMessage('${message.id}')">Reply</button>
                        <button class="btn btn-small btn-secondary" onclick="deleteMessage('${message.id}')">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function handleAddJob(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const jobData = {
        id: Date.now(),
        title: formData.get('jobTitle'),
        department: formData.get('jobDepartment'),
        type: formData.get('jobType'),
        location: formData.get('jobLocation'),
        description: formData.get('jobDescription'),
        requirements: formData.get('jobRequirements'),
        salaryRange: formData.get('salaryRange'),
        applicationDeadline: formData.get('applicationDeadline'),
        postedDate: new Date().toISOString().split('T')[0],
        status: 'Open',
        applicationsCount: 0
    };

    // Save to localStorage
    const jobs = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
    jobs.push(jobData);
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));

    // Update jobs data for public site
    localStorage.setItem('jobsData', JSON.stringify(jobs));

    // Close modal and refresh table
    hideModal('addJobModal');
    loadJobsTable();
    loadDashboardStats();
    
    // Reset form
    event.target.reset();
    
    showToast('Job position added successfully!', 'success');
}

function filterApplications() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchTerm = document.getElementById('searchApplications').value.toLowerCase();
    
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    
    const filteredApplications = applications.filter(app => {
        const matchesStatus = !statusFilter || app.status === statusFilter;
        const matchesSearch = !searchTerm || 
            app.firstName.toLowerCase().includes(searchTerm) ||
            app.lastName.toLowerCase().includes(searchTerm) ||
            app.jobTitle.toLowerCase().includes(searchTerm) ||
            app.email.toLowerCase().includes(searchTerm);
        
        return matchesStatus && matchesSearch;
    });

    // Update table with filtered results
    const tbody = document.getElementById('applicationsTableBody');
    if (tbody) {
        if (filteredApplications.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">No applications match your criteria</td></tr>';
            return;
        }

        tbody.innerHTML = filteredApplications.map(app => {
            const submissionDate = new Date(app.submissionDate).toLocaleDateString();
            
            return `
                <tr>
                    <td>${app.firstName} ${app.lastName}</td>
                    <td>${app.jobTitle}</td>
                    <td>${app.email}</td>
                    <td>${submissionDate}</td>
                    <td><span class="application-status status-${app.status}">${app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span></td>
                    <td>
                        <div class="table-actions">
                            <button class="action-btn view" onclick="viewApplication('${app.applicationId}')">View</button>
                            <button class="action-btn edit" onclick="updateApplicationStatus('${app.applicationId}')">Update</button>
                            <button class="action-btn delete" onclick="deleteApplication('${app.applicationId}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

function filterMessages() {
    const statusFilter = document.getElementById('messageStatusFilter').value;
    const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]');
    
    const filteredMessages = messages.filter(message => {
        return !statusFilter || message.status === statusFilter;
    });

    const container = document.getElementById('messagesContainer');
    if (container) {
        if (filteredMessages.length === 0) {
            container.innerHTML = '<div style="text-align: center; padding: 4rem; color: #64748b;"><h3>No messages</h3><p>No messages match your criteria.</p></div>';
            return;
        }

        container.innerHTML = filteredMessages.map(message => {
            const messageDate = new Date(message.date).toLocaleDateString();
            
            return `
                <div class="message-item ${message.status}">
                    <div class="message-header">
                        <span class="message-sender">${message.sender}</span>
                        <span class="message-date">${messageDate}</span>
                    </div>
                    <div class="message-subject">${message.subject}</div>
                    <div class="message-preview">${message.message}</div>
                    <div class="message-actions">
                        <button class="btn btn-small btn-primary" onclick="markAsRead('${message.id}')">
                            ${message.status === 'unread' ? 'Mark as Read' : 'Mark as Unread'}
                        </button>
                        <button class="btn btn-small btn-secondary" onclick="replyToMessage('${message.id}')">Reply</button>
                        <button class="btn btn-small btn-secondary" onclick="deleteMessage('${message.id}')">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function setupSettingsHandlers() {
    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            showToast('Profile updated successfully!', 'success');
        });
    }

    // Password form
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            if (newPassword !== confirmPassword) {
                showToast('New passwords do not match!', 'error');
                return;
            }

            if (currentPassword !== ADMIN_CREDENTIALS.password) {
                showToast('Current password is incorrect!', 'error');
                return;
            }

            showToast('Password changed successfully!', 'success');
            this.reset();
        });
    }

    // Settings toggles
    const darkModeToggle = document.getElementById('darkMode');
    const maintenanceModeToggle = document.getElementById('maintenanceMode');
    const emailNotificationsToggle = document.getElementById('emailNotifications');

    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            if (this.checked) {
                document.body.classList.add('dark-mode');
                showToast('Dark mode enabled', 'info');
            } else {
                document.body.classList.remove('dark-mode');
                showToast('Dark mode disabled', 'info');
            }
        });
    }

    if (maintenanceModeToggle) {
        maintenanceModeToggle.addEventListener('change', function() {
            if (this.checked) {
                showToast('Maintenance mode enabled - Public job board is now disabled', 'warning');
            } else {
                showToast('Maintenance mode disabled - Public job board is now active', 'success');
            }
        });
    }

    if (emailNotificationsToggle) {
        emailNotificationsToggle.addEventListener('change', function() {
            if (this.checked) {
                showToast('Email notifications enabled', 'success');
            } else {
                showToast('Email notifications disabled', 'info');
            }
        });
    }
}

function loadSettings() {
    // Load saved settings
    const settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}');
    
    // Apply settings to form
    if (settings.darkMode) {
        document.getElementById('darkMode').checked = true;
        document.body.classList.add('dark-mode');
    }
    
    if (settings.maintenanceMode) {
        document.getElementById('maintenanceMode').checked = true;
    }
    
    if (settings.emailNotifications !== false) {
        document.getElementById('emailNotifications').checked = true;
    }
}

// Action Functions
function editJob(jobId) {
    showToast('Edit job functionality would be implemented here', 'info');
}

function deleteJob(jobId) {
    if (confirm('Are you sure you want to delete this job posting?')) {
        const jobs = JSON.parse(localStorage.getItem(STORAGE_KEYS.JOBS) || '[]');
        const updatedJobs = jobs.filter(job => job.id !== jobId);
        localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(updatedJobs));
        localStorage.setItem('jobsData', JSON.stringify(updatedJobs));
        
        loadJobsTable();
        loadDashboardStats();
        showToast('Job posting deleted successfully', 'success');
    }
}

function viewApplication(applicationId) {
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    const application = applications.find(app => app.applicationId === applicationId);
    
    if (!application) return;

    const modal = document.getElementById('viewApplicationModal');
    const detailsContainer = document.getElementById('applicationDetails');
    
    if (modal && detailsContainer) {
        detailsContainer.innerHTML = `
            <div style="padding: 2rem;">
                <div class="application-header">
                    <h3>${application.firstName} ${application.lastName}</h3>
                    <span class="application-status status-${application.status}">${application.status.charAt(0).toUpperCase() + application.status.slice(1)}</span>
                </div>
                
                <div class="application-details-grid">
                    <div class="detail-section">
                        <h4>Contact Information</h4>
                        <p><strong>Email:</strong> ${application.email}</p>
                        <p><strong>Phone:</strong> ${application.phone}</p>
                        <p><strong>Address:</strong> ${application.address || 'Not provided'}</p>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Position Information</h4>
                        <p><strong>Position:</strong> ${application.jobTitle}</p>
                        <p><strong>Department:</strong> ${application.jobDepartment}</p>
                        <p><strong>Experience:</strong> ${application.experience} years</p>
                        <p><strong>Availability:</strong> ${application.availability}</p>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Application Details</h4>
                        <p><strong>Submitted:</strong> ${new Date(application.submissionDate).toLocaleDateString()}</p>
                        <p><strong>Application ID:</strong> ${application.applicationId}</p>
                        ${application.resumeFileName ? `<p><strong>Resume:</strong> ${application.resumeFileName}</p>` : ''}
                        ${application.coverLetterFileName ? `<p><strong>Cover Letter:</strong> ${application.coverLetterFileName}</p>` : ''}
                    </div>
                    
                    ${application.additionalInfo ? `
                        <div class="detail-section full-width">
                            <h4>Additional Information</h4>
                            <p>${application.additionalInfo}</p>
                        </div>
                    ` : ''}
                </div>
                
                <div class="application-actions">
                    <button class="btn btn-primary" onclick="updateApplicationStatus('${application.applicationId}', 'reviewed')">Mark as Reviewed</button>
                    <button class="btn btn-secondary" onclick="updateApplicationStatus('${application.applicationId}', 'interview')">Schedule Interview</button>
                    <button class="btn btn-secondary" onclick="updateApplicationStatus('${application.applicationId}', 'rejected')">Reject</button>
                </div>
            </div>
        `;
        
        showModal('viewApplicationModal');
    }
}

function updateApplicationStatus(applicationId, newStatus = null) {
    if (!newStatus) {
        // Show status selection modal
        const statuses = ['new', 'reviewed', 'interview', 'rejected'];
        const statusOptions = statuses.map(status => 
            `<option value="${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</option>`
        ).join('');
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Update Application Status</h2>
                    <span class="modal-close">&times;</span>
                </div>
                <div style="padding: 2rem;">
                    <select id="newStatus" class="form-control">
                        ${statusOptions}
                    </select>
                </div>
                <div class="modal-actions">
                    <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Cancel</button>
                    <button class="btn btn-primary" onclick="confirmStatusUpdate('${applicationId}')">Update Status</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'block';
        
        modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
        return;
    }

    // Update the status
    const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
    const applicationIndex = applications.findIndex(app => app.applicationId === applicationId);
    
    if (applicationIndex !== -1) {
        applications[applicationIndex].status = newStatus;
        localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(applications));
        
        loadApplicationsTable();
        updateNavigationBadges();
        hideModal('viewApplicationModal');
        showToast(`Application status updated to ${newStatus}`, 'success');
    }
}

function confirmStatusUpdate(applicationId) {
    const newStatus = document.getElementById('newStatus').value;
    document.querySelector('.modal').remove();
    updateApplicationStatus(applicationId, newStatus);
}

function deleteApplication(applicationId) {
    if (confirm('Are you sure you want to delete this application?')) {
        const applications = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS) || '[]');
        const updatedApplications = applications.filter(app => app.applicationId !== applicationId);
        localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(updatedApplications));
        
        loadApplicationsTable();
        updateNavigationBadges();
        showToast('Application deleted successfully', 'success');
    }
}

function markAsRead(messageId) {
    const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]');
    const messageIndex = messages.findIndex(msg => msg.id == messageId);
    
    if (messageIndex !== -1) {
        messages[messageIndex].status = messages[messageIndex].status === 'read' ? 'unread' : 'read';
        localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
        
        loadMessages();
        updateNavigationBadges();
        showToast('Message status updated', 'success');
    }
}

function replyToMessage(messageId) {
    showToast('Reply functionality would be implemented here', 'info');
}

function deleteMessage(messageId) {
    if (confirm('Are you sure you want to delete this message?')) {
        const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.MESSAGES) || '[]');
        const updatedMessages = messages.filter(msg => msg.id != messageId);
        localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(updatedMessages));
        
        loadMessages();
        updateNavigationBadges();
        showToast('Message deleted successfully', 'success');
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to sign out?')) {
        localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
        window.location.href = 'login.html';
    }
}

// Utility Functions
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <div class="toast-content">
            <div class="toast-message">${message}</div>
        </div>
        <span class="toast-close">&times;</span>
    `;

    toastContainer.appendChild(toast);

    // Close button functionality
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, 5000);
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

// Add styles for application details
const style = document.createElement('style');
style.textContent = `
    .application-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e2e8f0;
    }

    .application-details-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }

    .detail-section {
        background-color: #f8fafc;
        padding: 1.5rem;
        border-radius: 8px;
        border-left: 4px solid #2563eb;
    }

    .detail-section.full-width {
        grid-column: 1 / -1;
    }

    .detail-section h4 {
        color: #1e293b;
        margin-bottom: 1rem;
        font-size: 1.125rem;
    }

    .detail-section p {
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
        color: #64748b;
    }

    .detail-section strong {
        color: #374151;
    }

    .application-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
        padding-top: 1rem;
        border-top: 1px solid #e2e8f0;
    }

    @media (max-width: 768px) {
        .application-details-grid {
            grid-template-columns: 1fr;
        }
        
        .application-actions {
            flex-direction: column;
        }
    }
`;
document.head.appendChild(style);