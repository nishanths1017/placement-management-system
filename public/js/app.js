// Component Loader
async function loadComponent(id, url) {
    try {
        const response = await fetch(url);
        const html = await response.text();
        document.getElementById(id).innerHTML = html;
    } catch (error) {
        console.error(`Error loading component ${url}:`, error);
    }
}

// Router for SPA navigation
async function navigateTo(page, event) {
    if (event) {
        event.preventDefault();
        // Update sidebar active state
        document.querySelectorAll('#sidebar ul li').forEach(li => li.classList.remove('active'));
        event.currentTarget.parentElement.classList.add('active');
    }

    showLoader();
    try {
        const response = await fetch(`pages/${page}.html`);
        if (!response.ok) throw new Error('Page not found');
        const html = await response.text();
        document.getElementById('main-content-area').innerHTML = html;
        
        // Update breadcrumb
        const title = page.charAt(0).toUpperCase() + page.slice(1);
        document.getElementById('current-page-title').innerText = title;
        document.getElementById('breadcrumb-current').innerText = title;

        // Initialize page specific scripts
        initPageScripts(page);
    } catch (error) {
        document.getElementById('main-content-area').innerHTML = `
            <div class="alert alert-danger">Error loading module: ${error.message}</div>
        `;
    }
    hideLoader();
}

// Page Specific Initializers
function initPageScripts(page) {
    if (page === 'dashboard') {
        initDashboardCharts();
        fetchDashboardData();
    } else if (page === 'students') {
        fetchStudents();
    } else if (page === 'companies') {
        fetchCompanies();
    } else if (page === 'drives') {
        fetchDrives();
    } else if (page === 'applications') {
        fetchApplications();
    } else if (page === 'trainings') {
        fetchTrainings();
    }
}

// App Initialization
document.addEventListener('DOMContentLoaded', async () => {
    // Check auth (Mock)
    if (!localStorage.getItem('auth_token') && window.location.pathname.endsWith('index.html')) {
        window.location.href = 'login.html';
        return;
    }

    // If on main layout
    if (document.getElementById('sidebar-container')) {
        showLoader();
        await loadComponent('sidebar-container', 'components/sidebar.html');
        await loadComponent('navbar-container', 'components/navbar.html');
        
        // Setup sidebar toggle
        document.getElementById('sidebarCollapse')?.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('active');
        });

        // Default route
        await navigateTo('dashboard');
        hideLoader();
    }
});

function showLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = 'flex';
}

function hideLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = 'none';
}

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;
    
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-white bg-${type} border-0 mb-2`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');
    
    toastEl.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    `;
    
    toastContainer.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { autohide: true, delay: 3000 });
    toast.show();
    
    toastEl.addEventListener('hidden.bs.toast', () => {
        toastEl.remove();
    });
}

function logout() {
    localStorage.removeItem('auth_token');
    window.location.href = 'login.html';
}

// ==========================================
// API Fetch Mocks & Integrations
// ==========================================

async function fetchDashboardData() {
    // Mocking or fetching from real API
    try {
        const [students, jobs, apps] = await Promise.all([
            fetch('/api/students').then(r => r.json()),
            fetch('/api/jobs').then(r => r.json()),
            fetch('/api/applications').then(r => r.json())
        ]);
        
        if(document.getElementById('count-students')) {
            document.getElementById('count-students').innerText = students.length || 0;
            document.getElementById('count-drives').innerText = jobs.length || 0;
            document.getElementById('count-apps').innerText = apps.length || 0;
            // Placed students mock
            const placed = apps.filter(a => a.status.toLowerCase() === 'offered').length;
            document.getElementById('count-placed').innerText = placed;
        }
    } catch(e) { console.error('Dashboard error', e); }
}

function initDashboardCharts() {
    const ctxBar = document.getElementById('placementBarChart');
    const ctxPie = document.getElementById('departmentPieChart');
    
    if (ctxBar) {
        new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Placements',
                    data: [12, 19, 3, 5, 2, 3],
                    backgroundColor: '#1e3a8a',
                    borderRadius: 4
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    if (ctxPie) {
        new Chart(ctxPie, {
            type: 'doughnut',
            data: {
                labels: ['CSE', 'IT', 'ECE', 'MECH'],
                datasets: [{
                    data: [300, 150, 100, 80],
                    backgroundColor: ['#1e3a8a', '#10b981', '#f59e0b', '#ef4444']
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }
}

// Stub functions for module fetches
async function fetchStudents() {
    try {
        const res = await fetch('/api/students');
        const data = await res.json();
        const tbody = document.getElementById('students-table-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        data.forEach(s => {
            // Encode the entire object as JSON in a data attribute
            const sJson = JSON.stringify(s).replace(/"/g, '&quot;');
            tbody.innerHTML += `
                <tr>
                    <td>${s.name}</td>
                    <td>${s.roll_number}</td>
                    <td>${s.branch}</td>
                    <td>${s.cgpa}</td>
                    <td>
                        <button class="btn btn-sm btn-warning text-white" onclick="openEditStudent(this)" data-student="${sJson}"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-danger" onclick="deleteRecord('students', ${s.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
    } catch(e) { console.error(e); }
}

async function fetchCompanies() {
    try {
        const res = await fetch('/api/companies');
        const data = await res.json();
        const tbody = document.getElementById('companies-table-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        data.forEach(c => {
            const cJson = JSON.stringify(c).replace(/"/g, '&quot;');
            tbody.innerHTML += `
                <tr>
                    <td>${c.name}</td>
                    <td>${c.industry}</td>
                    <td>${c.location}</td>
                    <td>${c.contact_email}</td>
                    <td>
                        <button class="btn btn-sm btn-warning text-white" onclick="openEditCompany(this)" data-company="${cJson}"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-danger" onclick="deleteRecord('companies', ${c.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
    } catch(e) { console.error(e); }
}

async function fetchDrives() {
    try {
        const res = await fetch('/api/jobs');
        const data = await res.json();
        const tbody = document.getElementById('drives-table-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        data.forEach(d => {
            const dJson = JSON.stringify(d).replace(/"/g, '&quot;');
            tbody.innerHTML += `
                <tr>
                    <td>${d.company_name}</td>
                    <td>${d.job_role}</td>
                    <td>${d.package_lpa} LPA</td>
                    <td>${d.eligibility_cgpa}</td>
                    <td>${new Date(d.drive_date).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-info text-white" onclick="openApplyJob(${d.id}, '${d.job_role}')">Apply</button>
                        <button class="btn btn-sm btn-warning text-white" onclick="openEditDrive(this)" data-drive="${dJson}"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-danger" onclick="deleteRecord('jobs', ${d.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
        
        // Also populate the company dropdown in the Add Drive modal
        const companiesRes = await fetch('/api/companies');
        const companies = await companiesRes.json();
        const select = document.getElementById('d_company_id');
        if(select) {
            select.innerHTML = '<option value="" disabled selected>Select Company</option>';
            companies.forEach(c => {
                select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
            });
        }
    } catch(e) { console.error(e); }
}

async function fetchApplications() {
    try {
        const res = await fetch('/api/applications');
        const data = await res.json();
        const tbody = document.getElementById('apps-table-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        data.forEach(a => {
            let badgeClass = 'badge-info';
            if (a.status === 'Offered') badgeClass = 'badge-success';
            if (a.status === 'Rejected') badgeClass = 'badge-danger';
            if (a.status === 'Shortlisted') badgeClass = 'badge-warning';

            tbody.innerHTML += `
                <tr>
                    <td>${a.student_name}</td>
                    <td>${a.company_name}</td>
                    <td>${a.job_role}</td>
                    <td><span class="badge ${badgeClass}">${a.status}</span></td>
                    <td>${new Date(a.application_date).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-warning text-white" onclick="openEditApp(${a.id}, '${a.status}')"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-danger" onclick="deleteRecord('applications', ${a.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
    } catch(e) { console.error(e); }
}

async function fetchTrainings() {
    try {
        const res = await fetch('/api/trainings');
        const data = await res.json();
        const tbody = document.getElementById('trainings-table-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        data.forEach(t => {
            const tJson = JSON.stringify(t).replace(/"/g, '&quot;');
            tbody.innerHTML += `
                <tr>
                    <td>${t.topic}</td>
                    <td>${t.trainer_name}</td>
                    <td>${new Date(t.training_date).toLocaleDateString()}</td>
                    <td>${t.duration_hours} hrs</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteRecord('trainings', ${t.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
    } catch(e) { console.error(e); }
}

// Global Event Delegation for Dynamic Forms
document.addEventListener('submit', async (e) => {
    // Add Student
    if (e.target && e.target.id === 'addStudentForm') {
        e.preventDefault();
        const payload = {
            name: document.getElementById('s_name').value,
            roll_number: document.getElementById('s_roll').value,
            branch: document.getElementById('s_branch').value,
            cgpa: document.getElementById('s_cgpa').value,
            email: document.getElementById('s_email').value
        };
        try {
            const res = await fetch('/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Student added successfully!');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addStudentModal'));
                modal.hide();
                e.target.reset();
                fetchStudents();
            } else {
                showToast('Failed to add student', 'danger');
            }
        } catch(err) { showToast('Error', 'danger'); }
    }
    
    // Add Company
    if (e.target && e.target.id === 'addCompanyForm') {
        e.preventDefault();
        const payload = {
            name: document.getElementById('c_name').value,
            industry: document.getElementById('c_industry').value,
            location: 'Unknown', // Mocked missing fields
            contact_email: 'hr@example.com' 
        };
        try {
            const res = await fetch('/api/companies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Company added successfully!');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addCompanyModal'));
                modal.hide();
                e.target.reset();
                fetchCompanies();
            } else {
                showToast('Failed to add company', 'danger');
            }
        } catch(err) { showToast('Error', 'danger'); }
    }
    
    // Add Drive
    if (e.target && e.target.id === 'addDriveForm') {
        e.preventDefault();
        const payload = {
            company_id: document.getElementById('d_company_id').value,
            job_role: document.getElementById('d_role').value,
            package_lpa: document.getElementById('d_package').value,
            eligibility_cgpa: 7.0, // Mocked for now
            drive_date: document.getElementById('d_date').value
        };
        try {
            const res = await fetch('/api/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Drive created successfully!');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addDriveModal'));
                modal.hide();
                e.target.reset();
                fetchDrives();
            } else {
                showToast('Failed to create drive', 'danger');
            }
        } catch(err) { showToast('Error', 'danger'); }
    }

    // Edit Student
    if (e.target && e.target.id === 'editStudentForm') {
        e.preventDefault();
        const id = document.getElementById('edit_s_id').value;
        const payload = {
            name: document.getElementById('edit_s_name').value,
            roll_number: document.getElementById('edit_s_roll').value,
            branch: document.getElementById('edit_s_branch').value,
            cgpa: document.getElementById('edit_s_cgpa').value,
            email: document.getElementById('edit_s_email').value,
            phone: '', skills: ''
        };
        try {
            const res = await fetch(`/api/students/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Student updated successfully!');
                bootstrap.Modal.getInstance(document.getElementById('editStudentModal')).hide();
                fetchStudents();
            } else showToast('Failed to update student', 'danger');
        } catch(err) { showToast('Error', 'danger'); }
    }

    // Edit Company
    if (e.target && e.target.id === 'editCompanyForm') {
        e.preventDefault();
        const id = document.getElementById('edit_c_id').value;
        const payload = {
            name: document.getElementById('edit_c_name').value,
            industry: document.getElementById('edit_c_industry').value,
            location: 'Unknown', contact_email: 'hr@example.com'
        };
        try {
            const res = await fetch(`/api/companies/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Company updated!');
                bootstrap.Modal.getInstance(document.getElementById('editCompanyModal')).hide();
                fetchCompanies();
            } else showToast('Failed to update', 'danger');
        } catch(err) { showToast('Error', 'danger'); }
    }

    // Edit Drive
    if (e.target && e.target.id === 'editDriveForm') {
        e.preventDefault();
        const id = document.getElementById('edit_d_id').value;
        const payload = {
            company_id: document.getElementById('edit_d_company_id').value,
            job_role: document.getElementById('edit_d_role').value,
            package_lpa: document.getElementById('edit_d_package').value,
            eligibility_cgpa: 7.0,
            drive_date: document.getElementById('edit_d_date').value
        };
        try {
            const res = await fetch(`/api/jobs/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Drive updated!');
                bootstrap.Modal.getInstance(document.getElementById('editDriveModal')).hide();
                fetchDrives();
            } else showToast('Failed to update', 'danger');
        } catch(err) { showToast('Error', 'danger'); }
    }

    // Apply Job
    if (e.target && e.target.id === 'applyJobForm') {
        e.preventDefault();
        const payload = {
            job_id: document.getElementById('apply_job_id').value,
            student_id: document.getElementById('apply_student_id').value
        };
        try {
            const res = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Application Submitted!');
                bootstrap.Modal.getInstance(document.getElementById('applyJobModal')).hide();
                e.target.reset();
            } else {
                const text = await res.json();
                showToast(text.error || 'Failed to apply', 'danger');
            }
        } catch(err) { showToast('Error', 'danger'); }
    }

    // Edit Application Status
    if (e.target && e.target.id === 'editAppForm') {
        e.preventDefault();
        const id = document.getElementById('edit_a_id').value;
        const payload = { status: document.getElementById('edit_a_status').value };
        try {
            const res = await fetch(`/api/applications/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Status Updated!');
                bootstrap.Modal.getInstance(document.getElementById('editAppModal')).hide();
                fetchApplications();
            } else showToast('Failed to update', 'danger');
        } catch(err) { showToast('Error', 'danger'); }
    }

    // Add Training
    if (e.target && e.target.id === 'addTrainingForm') {
        e.preventDefault();
        const payload = {
            topic: document.getElementById('t_topic').value,
            trainer_name: document.getElementById('t_trainer').value,
            training_date: document.getElementById('t_date').value,
            duration_hours: document.getElementById('t_duration').value
        };
        try {
            const res = await fetch('/api/trainings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if(res.ok) {
                showToast('Training Scheduled!');
                bootstrap.Modal.getInstance(document.getElementById('addTrainingModal')).hide();
                e.target.reset();
                fetchTrainings();
            } else showToast('Failed to schedule', 'danger');
        } catch(err) { showToast('Error', 'danger'); }
    }
});

// UI Modal Openers
function openEditStudent(btn) {
    const s = JSON.parse(btn.getAttribute('data-student'));
    document.getElementById('edit_s_id').value = s.id;
    document.getElementById('edit_s_name').value = s.name;
    document.getElementById('edit_s_roll').value = s.roll_number;
    document.getElementById('edit_s_branch').value = s.branch;
    document.getElementById('edit_s_cgpa').value = s.cgpa;
    document.getElementById('edit_s_email').value = s.email;
    new bootstrap.Modal(document.getElementById('editStudentModal')).show();
}

function openEditCompany(btn) {
    const c = JSON.parse(btn.getAttribute('data-company'));
    document.getElementById('edit_c_id').value = c.id;
    document.getElementById('edit_c_name').value = c.name;
    document.getElementById('edit_c_industry').value = c.industry;
    new bootstrap.Modal(document.getElementById('editCompanyModal')).show();
}

function openEditDrive(btn) {
    const d = JSON.parse(btn.getAttribute('data-drive'));
    document.getElementById('edit_d_id').value = d.id;
    // Assume options are populated
    document.getElementById('edit_d_role').value = d.job_role;
    document.getElementById('edit_d_package').value = d.package_lpa;
    document.getElementById('edit_d_date').value = d.drive_date.split('T')[0];
    new bootstrap.Modal(document.getElementById('editDriveModal')).show();
}

function openApplyJob(jobId, jobRole) {
    document.getElementById('apply_job_id').value = jobId;
    document.getElementById('apply_job_id_display').innerText = jobRole;
    
    // Fetch students to populate dropdown
    fetch('/api/students').then(r=>r.json()).then(data => {
        const select = document.getElementById('apply_student_id');
        select.innerHTML = '<option value="" disabled selected>Select Student</option>';
        data.forEach(s => {
            select.innerHTML += `<option value="${s.id}">${s.name} (${s.roll_number})</option>`;
        });
    });
    
    new bootstrap.Modal(document.getElementById('applyJobModal')).show();
}

function openEditApp(id, currentStatus) {
    document.getElementById('edit_a_id').value = id;
    document.getElementById('edit_a_status').value = currentStatus;
    new bootstrap.Modal(document.getElementById('editAppModal')).show();
}

// Universal Delete Helper
async function deleteRecord(endpoint, id) {
    if(!confirm('Are you sure you want to delete this record?')) return;
    try {
        const res = await fetch(`/api/${endpoint}/${id}`, { method: 'DELETE' });
        if(res.ok) {
            showToast('Record deleted successfully');
            if(endpoint === 'students') fetchStudents();
            if(endpoint === 'companies') fetchCompanies();
            if(endpoint === 'jobs') fetchDrives();
            if(endpoint === 'applications') fetchApplications();
            if(endpoint === 'trainings') fetchTrainings();
        } else {
            showToast('Failed to delete record', 'danger');
        }
    } catch(err) { showToast('Error', 'danger'); }
}
