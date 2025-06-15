// Application form functionality

let jobsData = [];
let selectedJob = null;

document.addEventListener('DOMContentLoaded', function() {
    loadJobsData();
    initializeApplicationForm();
    setupFormValidation();
    setupFileUploads();
    checkForPreselectedJob();
});

function loadJobsData() {
    // Load jobs data from localStorage (set by jobs.js)
    const storedJobs = localStorage.getItem('jobsData');
    if (storedJobs) {
        jobsData = JSON.parse(storedJobs);
    } else {
        // Fallback data if not available
        jobsData = [
            { id: 1, title: "High School Mathematics Teacher", department: "Mathematics" },
            { id: 2, title: "Elementary Science Teacher", department: "Science" },
            { id: 3, title: "English Language Arts Teacher", department: "English" },
            { id: 4, title: "Physical Education Teacher", department: "Physical Education" },
            { id: 5, title: "Art Teacher", department: "Arts" },
            { id: 6, title: "School Counselor", department: "Administration" },
            { id: 7, title: "Library Media Specialist", department: "Support Staff" },
            { id: 8, title: "Substitute Teacher", department: "Support Staff" }
        ];
    }
}

function initializeApplicationForm() {
    // Populate position dropdown
    const positionSelect = document.getElementById('position');
    if (positionSelect) {
        positionSelect.innerHTML = '<option value="">Select Position</option>';
        jobsData.forEach(job => {
            const option = document.createElement('option');
            option.value = job.id;
            option.textContent = job.title;
            positionSelect.appendChild(option);
        });
    }

    // Setup form submission
    const applicationForm = document.getElementById('applicationForm');
    if (applicationForm) {
        applicationForm.addEventListener('submit', handleFormSubmission);
    }

    // Setup modal close functionality
    const modal = document.getElementById('successModal');
    const closeBtn = modal?.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeSuccessModal);
    }

    // Close modal when clicking outside
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeSuccessModal();
            }
        });
    }
}

function checkForPreselectedJob() {
    // Check if a specific job was selected from the jobs page
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get('job');
    
    if (jobId) {
        const job = jobsData.find(j => j.id === parseInt(jobId));
        if (job) {
            selectedJob = job;
            
            // Update page title and position info
            const positionTitle = document.getElementById('positionTitle');
            if (positionTitle) {
                positionTitle.textContent = `Apply for ${job.title}`;
            }

            // Pre-select the position in the dropdown
            const positionSelect = document.getElementById('position');
            if (positionSelect) {
                positionSelect.value = jobId;
                positionSelect.dispatchEvent(new Event('change'));
            }

            // Show position details
            showPositionDetails(job);
        }
    }
}

function showPositionDetails(job) {
    const positionInfo = document.getElementById('positionInfo');
    const positionDetails = document.getElementById('positionDetails');
    
    if (positionInfo && positionDetails) {
        positionDetails.innerHTML = `
            <div class="position-detail-card">
                <h4>${job.title}</h4>
                <p><strong>Department:</strong> ${job.department}</p>
                <p><strong>Type:</strong> ${job.type || 'Full-time'}</p>
                <p><strong>Location:</strong> ${job.location || 'Seattle, WA'}</p>
                ${job.salaryRange ? `<p><strong>Salary Range:</strong> ${job.salaryRange}</p>` : ''}
                ${job.applicationDeadline ? `<p><strong>Application Deadline:</strong> ${new Date(job.applicationDeadline).toLocaleDateString()}</p>` : ''}
            </div>
        `;
        positionInfo.style.display = 'block';
    }
}

function setupFormValidation() {
    const form = document.getElementById('applicationForm');
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');

    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });

    // Position selection handler
    const positionSelect = document.getElementById('position');
    if (positionSelect) {
        positionSelect.addEventListener('change', function() {
            const jobId = parseInt(this.value);
            if (jobId) {
                const job = jobsData.find(j => j.id === jobId);
                if (job) {
                    selectedJob = job;
                    showPositionDetails(job);
                }
            } else {
                document.getElementById('positionInfo').style.display = 'none';
            }
        });
    }

    // Phone number formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', formatPhoneNumber);
    }

    // Email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
    }
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    const fieldName = field.id;

    clearFieldError(event);

    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }

    // Specific validations
    switch (fieldName) {
        case 'email':
            return validateEmail(event);
        case 'phone':
            return validatePhone(field, value);
        case 'firstName':
        case 'lastName':
            return validateName(field, value);
        case 'experience':
            return validateExperience(field, value);
    }

    return true;
}

function validateEmail(event) {
    const field = event.target;
    const email = field.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email && !emailRegex.test(email)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    }
    return true;
}

function validatePhone(field, phone) {
    const phoneRegex = /^\(\d{3}\) \d{3}-\d{4}$/;
    
    if (phone && !phoneRegex.test(phone)) {
        showFieldError(field, 'Please enter a valid phone number');
        return false;
    }
    return true;
}

function validateName(field, name) {
    if (name && name.length < 2) {
        showFieldError(field, 'Name must be at least 2 characters long');
        return false;
    }
    return true;
}

function validateExperience(field, experience) {
    const expNum = parseInt(experience);
    if (experience && (isNaN(expNum) || expNum < 0 || expNum > 50)) {
        showFieldError(field, 'Please enter a valid number of years (0-50)');
        return false;
    }
    return true;
}

function showFieldError(field, message) {
    const errorElement = field.parentElement.querySelector('.error-message');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    field.style.borderColor = '#ef4444';
}

function clearFieldError(event) {
    const field = event.target;
    const errorElement = field.parentElement.querySelector('.error-message');
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
    field.style.borderColor = '';
}

function formatPhoneNumber(event) {
    const input = event.target;
    const value = input.value.replace(/\D/g, '');
    
    if (value.length >= 6) {
        input.value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
    } else if (value.length >= 3) {
        input.value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
    } else {
        input.value = value;
    }
}

function setupFileUploads() {
    const fileInputs = document.querySelectorAll('input[type="file"]');
    
    fileInputs.forEach(input => {
        input.addEventListener('change', handleFileUpload);
    });
}

function handleFileUpload(event) {
    const input = event.target;
    const file = input.files[0];
    const label = input.parentElement.querySelector('.file-text');
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (file) {
        // Check file size
        if (file.size > maxSize) {
            showFieldError(input, 'File size must be less than 5MB');
            input.value = '';
            return;
        }

        // Check file type
        const allowedTypes = ['.pdf', '.doc', '.docx'];
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        
        if (!allowedTypes.includes(fileExtension)) {
            showFieldError(input, 'Please upload a PDF, DOC, or DOCX file');
            input.value = '';
            return;
        }

        // Update label text
        if (label) {
            label.textContent = file.name;
        }

        clearFieldError(event);
    } else {
        // Reset label text
        if (label) {
            const isResume = input.id === 'resume';
            label.textContent = isResume ? 'Upload Resume *' : 'Upload Cover Letter';
        }
    }
}

function handleFormSubmission(event) {
    event.preventDefault();
    
    // Validate all fields
    const form = event.target;
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        const fieldEvent = { target: input };
        if (!validateField(fieldEvent)) {
            isValid = false;
        }
    });

    // Check terms and conditions
    const termsCheckbox = document.getElementById('terms');
    if (!termsCheckbox.checked) {
        showFieldError(termsCheckbox, 'You must agree to the terms and conditions');
        isValid = false;
    }

    if (!isValid) {
        showNotification('Please correct the errors in the form before submitting.', 'error');
        return;
    }

    // Collect form data
    const formData = collectFormData(form);
    
    // Simulate form submission
    submitApplication(formData);
}

function collectFormData(form) {
    const formData = new FormData(form);
    const data = {};

    // Collect text inputs
    for (let [key, value] of formData.entries()) {
        if (key !== 'resume' && key !== 'coverLetter') {
            data[key] = value;
        }
    }

    // Handle file uploads (in a real app, these would be uploaded to a server)
    const resumeFile = document.getElementById('resume').files[0];
    const coverLetterFile = document.getElementById('coverLetter').files[0];

    if (resumeFile) {
        data.resumeFileName = resumeFile.name;
        data.resumeSize = resumeFile.size;
    }

    if (coverLetterFile) {
        data.coverLetterFileName = coverLetterFile.name;
        data.coverLetterSize = coverLetterFile.size;
    }

    // Add metadata
    data.submissionDate = new Date().toISOString();
    data.applicationId = generateApplicationId();
    data.status = 'new';

    if (selectedJob) {
        data.jobTitle = selectedJob.title;
        data.jobDepartment = selectedJob.department;
    }

    return data;
}

function submitApplication(applicationData) {
    // Show loading state
    const submitBtn = document.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    // Simulate API call delay
    setTimeout(() => {
        // Store application in localStorage (in a real app, this would go to a server)
        storeApplication(applicationData);
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Show success modal
        showSuccessModal();
        
        // Reset form
        document.getElementById('applicationForm').reset();
        document.getElementById('positionInfo').style.display = 'none';
        
        // Reset file upload labels
        document.querySelectorAll('.file-text').forEach(label => {
            if (label.textContent.includes('Resume')) {
                label.textContent = 'Upload Resume *';
            } else {
                label.textContent = 'Upload Cover Letter';
            }
        });

    }, 2000);
}

function storeApplication(applicationData) {
    // Get existing applications
    const existingApplications = JSON.parse(localStorage.getItem('applications') || '[]');
    
    // Add new application
    existingApplications.push(applicationData);
    
    // Store back to localStorage
    localStorage.setItem('applications', JSON.stringify(existingApplications));
    
    console.log('Application submitted:', applicationData);
}

function generateApplicationId() {
    return 'APP-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.style.display = 'block';
        
        // Add animation
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.animation = 'modalSlideIn 0.3s ease-out';
    }
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.animation = 'modalSlideOut 0.3s ease-in';
        
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

// Utility function for notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${getNotificationIcon(type)}</span>
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        border-left: 4px solid ${getNotificationColor(type)};
        z-index: 9999;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    return icons[type] || icons.info;
}

function getNotificationColor(type) {
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    return colors[type] || colors.info;
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes modalSlideIn {
        from {
            opacity: 0;
            transform: translateY(-50px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @keyframes modalSlideOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-50px);
        }
    }

    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }

    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .notification-icon {
        font-size: 1.25rem;
    }

    .notification-message {
        color: #374151;
        font-weight: 500;
    }

    .position-detail-card {
        padding: 1rem;
        background-color: #f8fafc;
        border-radius: 8px;
        border-left: 4px solid #2563eb;
    }

    .position-detail-card h4 {
        color: #1e293b;
        margin-bottom: 0.75rem;
    }

    .position-detail-card p {
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
        color: #64748b;
    }

    .position-detail-card strong {
        color: #374151;
    }
`;
document.head.appendChild(style);