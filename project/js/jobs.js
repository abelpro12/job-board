// Jobs page functionality

// Sample job data - in a real application, this would come from a backend API
const jobsData = [
    {
        id: 1,
        title: "High School Mathematics Teacher",
        department: "Mathematics",
        type: "Full-time",
        location: "Seattle, WA",
        postedDate: "2024-01-15",
        status: "Open",
        description: "We are seeking a passionate and dedicated Mathematics Teacher to join our high school faculty. The ideal candidate will have experience teaching algebra, geometry, and calculus to students grades 9-12.",
        requirements: "Bachelor's degree in Mathematics or related field, Teaching certification, 2+ years of classroom experience preferred",
        salaryRange: "$45,000 - $65,000",
        applicationDeadline: "2024-02-15"
    },
    {
        id: 2,
        title: "Elementary Science Teacher",
        department: "Science",
        type: "Full-time",
        location: "Seattle, WA",
        postedDate: "2024-01-12",
        status: "Open",
        description: "Join our elementary team as a Science Teacher! You'll inspire young minds to explore the wonders of science through hands-on experiments and engaging lessons.",
        requirements: "Bachelor's degree in Science Education or related field, Elementary teaching certification, Experience with hands-on science instruction",
        salaryRange: "$42,000 - $58,000",
        applicationDeadline: "2024-02-10"
    },
    {
        id: 3,
        title: "English Language Arts Teacher",
        department: "English",
        type: "Full-time",
        location: "Seattle, WA",
        postedDate: "2024-01-10",
        status: "Open",
        description: "We're looking for an enthusiastic English Language Arts Teacher to help students develop strong reading, writing, and communication skills.",
        requirements: "Bachelor's degree in English or Education, Teaching certification, Strong communication skills, Experience with diverse learning styles",
        salaryRange: "$44,000 - $62,000",
        applicationDeadline: "2024-02-08"
    },
    {
        id: 4,
        title: "Physical Education Teacher",
        department: "Physical Education",
        type: "Part-time",
        location: "Seattle, WA",
        postedDate: "2024-01-08",
        status: "Open",
        description: "Promote health and fitness among our students as a Physical Education Teacher. You'll design engaging activities that encourage active lifestyles.",
        requirements: "Bachelor's degree in Physical Education or Kinesiology, Teaching certification, CPR/First Aid certification, Experience in sports coaching preferred",
        salaryRange: "$25,000 - $35,000",
        applicationDeadline: "2024-02-05"
    },
    {
        id: 5,
        title: "Art Teacher",
        department: "Arts",
        type: "Full-time",
        location: "Seattle, WA",
        postedDate: "2024-01-05",
        status: "Open",
        description: "Inspire creativity and artistic expression as our Art Teacher. You'll work with students across all grade levels to develop their artistic skills and appreciation.",
        requirements: "Bachelor's degree in Art Education or Fine Arts, Teaching certification, Portfolio of artistic work, Experience with various art mediums",
        salaryRange: "$43,000 - $60,000",
        applicationDeadline: "2024-02-01"
    },
    {
        id: 6,
        title: "School Counselor",
        department: "Administration",
        type: "Full-time",
        location: "Seattle, WA",
        postedDate: "2024-01-03",
        status: "Open",
        description: "Support student success as our School Counselor. You'll provide academic, career, and personal counseling to help students reach their full potential.",
        requirements: "Master's degree in School Counseling, Licensed Professional Counselor (LPC) or equivalent, Experience in educational settings, Strong interpersonal skills",
        salaryRange: "$50,000 - $70,000",
        applicationDeadline: "2024-01-30"
    },
    {
        id: 7,
        title: "Library Media Specialist",
        department: "Support Staff",
        type: "Full-time",
        location: "Seattle, WA",
        postedDate: "2024-01-01",
        status: "Open",
        description: "Manage our school library and support student research and literacy as our Library Media Specialist. You'll help students develop information literacy skills.",
        requirements: "Master's degree in Library Science or Information Studies, Teaching certification preferred, Experience with digital resources and databases, Strong organizational skills",
        salaryRange: "$46,000 - $64,000",
        applicationDeadline: "2024-01-28"
    },
    {
        id: 8,
        title: "Substitute Teacher",
        department: "Support Staff",
        type: "Substitute",
        location: "Seattle, WA",
        postedDate: "2023-12-28",
        status: "Open",
        description: "Join our substitute teacher pool to provide coverage when regular teachers are absent. Flexible scheduling and opportunity to work across different grade levels.",
        requirements: "Bachelor's degree in any field, Substitute teaching permit, Flexibility and adaptability, Strong classroom management skills",
        salaryRange: "$120 - $150 per day",
        applicationDeadline: "Ongoing"
    }
];

let filteredJobs = [...jobsData];
let currentView = 'grid';
let jobsPerPage = 6;
let currentPage = 1;

document.addEventListener('DOMContentLoaded', function() {
    initializeJobsPage();
    setupEventListeners();
    renderJobs();
    updateResultsCount();
});

function initializeJobsPage() {
    // Store jobs data in localStorage for other pages to access
    localStorage.setItem('jobsData', JSON.stringify(jobsData));
    
    // Check if there's a specific job to highlight from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get('job');
    if (jobId) {
        highlightJob(parseInt(jobId));
    }
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterJobs, 300));
    }

    // Filter dropdowns
    const departmentFilter = document.getElementById('department');
    const jobTypeFilter = document.getElementById('jobType');
    
    if (departmentFilter) {
        departmentFilter.addEventListener('change', filterJobs);
    }
    
    if (jobTypeFilter) {
        jobTypeFilter.addEventListener('change', filterJobs);
    }

    // Clear filters button
    const clearFiltersBtn = document.getElementById('clearFilters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearFilters);
    }

    // View toggle buttons
    const gridViewBtn = document.getElementById('gridView');
    const listViewBtn = document.getElementById('listView');
    
    if (gridViewBtn) {
        gridViewBtn.addEventListener('click', () => setView('grid'));
    }
    
    if (listViewBtn) {
        listViewBtn.addEventListener('click', () => setView('list'));
    }

    // Load more button
    const loadMoreBtn = document.getElementById('loadMore');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreJobs);
    }
}

function filterJobs() {
    const searchTerm = document.getElementById('search').value.toLowerCase();
    const departmentFilter = document.getElementById('department').value;
    const jobTypeFilter = document.getElementById('jobType').value;

    filteredJobs = jobsData.filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm) ||
                            job.description.toLowerCase().includes(searchTerm) ||
                            job.requirements.toLowerCase().includes(searchTerm);
        
        const matchesDepartment = !departmentFilter || job.department === departmentFilter;
        const matchesJobType = !jobTypeFilter || job.type === jobTypeFilter;

        return matchesSearch && matchesDepartment && matchesJobType;
    });

    currentPage = 1;
    renderJobs();
    updateResultsCount();
}

function clearFilters() {
    document.getElementById('search').value = '';
    document.getElementById('department').value = '';
    document.getElementById('jobType').value = '';
    
    filteredJobs = [...jobsData];
    currentPage = 1;
    renderJobs();
    updateResultsCount();
}

function setView(view) {
    currentView = view;
    
    const gridBtn = document.getElementById('gridView');
    const listBtn = document.getElementById('listView');
    const container = document.getElementById('jobsContainer');
    
    if (view === 'grid') {
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
        container.className = 'jobs-grid';
    } else {
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
        container.className = 'jobs-list';
    }
    
    renderJobs();
}

function renderJobs() {
    const container = document.getElementById('jobsContainer');
    const startIndex = 0;
    const endIndex = currentPage * jobsPerPage;
    const jobsToShow = filteredJobs.slice(startIndex, endIndex);

    if (jobsToShow.length === 0) {
        container.innerHTML = `
            <div class="no-jobs">
                <div class="no-jobs-icon">🔍</div>
                <h3>No positions found</h3>
                <p>Try adjusting your search criteria or check back later for new opportunities.</p>
            </div>
        `;
        document.getElementById('loadMore').style.display = 'none';
        return;
    }

    container.innerHTML = jobsToShow.map(job => createJobCard(job)).join('');
    
    // Show/hide load more button
    const loadMoreBtn = document.getElementById('loadMore');
    if (endIndex < filteredJobs.length) {
        loadMoreBtn.style.display = 'block';
    } else {
        loadMoreBtn.style.display = 'none';
    }

    // Add click event listeners to job cards
    document.querySelectorAll('.job-card').forEach(card => {
        card.addEventListener('click', function() {
            const jobId = this.dataset.jobId;
            showJobDetails(parseInt(jobId));
        });
    });
}

function createJobCard(job) {
    const postedDate = new Date(job.postedDate).toLocaleDateString();
    
    return `
        <div class="job-card" data-job-id="${job.id}">
            <div class="job-header">
                <div>
                    <h3 class="job-title">${job.title}</h3>
                    <p class="job-department">${job.department}</p>
                </div>
                <span class="job-type">${job.type}</span>
            </div>
            <div class="job-meta">
                <span>📍 ${job.location}</span>
                <span>📅 Posted ${postedDate}</span>
                <span>💰 ${job.salaryRange}</span>
            </div>
            <p class="job-description">${job.description}</p>
            <div class="job-actions">
                <button class="btn btn-primary btn-small" onclick="applyForJob(${job.id}); event.stopPropagation();">
                    Apply Now
                </button>
                <button class="btn btn-secondary btn-small" onclick="showJobDetails(${job.id}); event.stopPropagation();">
                    View Details
                </button>
            </div>
        </div>
    `;
}

function loadMoreJobs() {
    currentPage++;
    renderJobs();
}

function updateResultsCount() {
    const resultsCount = document.getElementById('resultsCount');
    const total = filteredJobs.length;
    const showing = Math.min(currentPage * jobsPerPage, total);
    
    if (total === 0) {
        resultsCount.textContent = 'No positions found';
    } else if (total === 1) {
        resultsCount.textContent = '1 position found';
    } else {
        resultsCount.textContent = `Showing ${showing} of ${total} positions`;
    }
}

function showJobDetails(jobId) {
    const job = jobsData.find(j => j.id === jobId);
    if (!job) return;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content large">
            <div class="modal-header">
                <h2>${job.title}</h2>
                <span class="modal-close">&times;</span>
            </div>
            <div style="padding: 2rem;">
                <div class="job-details">
                    <div class="job-meta-detailed">
                        <div class="meta-item">
                            <strong>Department:</strong> ${job.department}
                        </div>
                        <div class="meta-item">
                            <strong>Type:</strong> ${job.type}
                        </div>
                        <div class="meta-item">
                            <strong>Location:</strong> ${job.location}
                        </div>
                        <div class="meta-item">
                            <strong>Salary Range:</strong> ${job.salaryRange}
                        </div>
                        <div class="meta-item">
                            <strong>Application Deadline:</strong> ${new Date(job.applicationDeadline).toLocaleDateString()}
                        </div>
                        <div class="meta-item">
                            <strong>Posted:</strong> ${new Date(job.postedDate).toLocaleDateString()}
                        </div>
                    </div>
                    
                    <div class="job-section">
                        <h3>Job Description</h3>
                        <p>${job.description}</p>
                    </div>
                    
                    <div class="job-section">
                        <h3>Requirements</h3>
                        <p>${job.requirements}</p>
                    </div>
                </div>
            </div>
            <div class="modal-actions">
                <button class="btn btn-secondary" onclick="closeModal()">Close</button>
                <button class="btn btn-primary" onclick="applyForJob(${job.id})">Apply for this Position</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    modal.style.display = 'block';

    // Close modal functionality
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => closeModal());
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Add styles for job details
    const style = document.createElement('style');
    style.textContent = `
        .job-meta-detailed {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 2rem;
            padding: 1.5rem;
            background-color: #f8fafc;
            border-radius: 8px;
        }
        
        .meta-item {
            font-size: 0.875rem;
        }
        
        .meta-item strong {
            color: #374151;
            display: block;
            margin-bottom: 0.25rem;
        }
        
        .job-section {
            margin-bottom: 2rem;
        }
        
        .job-section h3 {
            color: #1e293b;
            margin-bottom: 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 2px solid #2563eb;
        }
        
        .no-jobs {
            text-align: center;
            padding: 4rem 2rem;
            color: #64748b;
        }
        
        .no-jobs-icon {
            font-size: 4rem;
            margin-bottom: 1rem;
        }
        
        .no-jobs h3 {
            margin-bottom: 1rem;
            color: #374151;
        }
    `;
    document.head.appendChild(style);
}

function applyForJob(jobId) {
    // Close any open modals
    closeModal();
    
    // Redirect to application page with job ID
    window.location.href = `apply.html?job=${jobId}`;
}

function closeModal() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.remove();
    });
}

function highlightJob(jobId) {
    // Scroll to and highlight a specific job
    setTimeout(() => {
        const jobCard = document.querySelector(`[data-job-id="${jobId}"]`);
        if (jobCard) {
            jobCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            jobCard.style.border = '2px solid #2563eb';
            jobCard.style.boxShadow = '0 0 20px rgba(37, 99, 235, 0.3)';
            
            setTimeout(() => {
                jobCard.style.border = '';
                jobCard.style.boxShadow = '';
            }, 3000);
        }
    }, 500);
}

// Utility function for debouncing search input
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