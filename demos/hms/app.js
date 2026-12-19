// Hospital Management System JavaScript Application

// Global state management
let currentUser = null;
let users = [];
let doctors = [];
let patients = [];
let appointments = [];
let treatments = [];
let departments = [];

// Make functions globally accessible for HTML onclick handlers
window.showLoginForm = showLoginForm;
window.showRegisterForm = showRegisterForm;
window.showLandingPage = showLandingPage;
window.logout = logout;
window.showAddDoctorForm = showAddDoctorForm;
window.addDoctor = addDoctor;
window.editDoctor = editDoctor;
window.deleteDoctor = deleteDoctor;
window.viewDoctorDetails = viewDoctorDetails;
window.completeAppointment = completeAppointment;
window.showTreatmentForm = showTreatmentForm;
window.saveTreatment = saveTreatment;
window.showAvailabilityForm = showAvailabilityForm;
window.showPatientHistory = showPatientHistory;
window.showDoctorsByDepartment = showDoctorsByDepartment;
window.showBookAppointment = showBookAppointment;
window.selectDoctor = selectDoctor;
window.selectTimeSlot = selectTimeSlot;
window.bookAppointment = bookAppointment;
window.cancelAppointment = cancelAppointment;

// Navigation functions
function showLoginForm() {
    console.log('showLoginForm called');
    hideAllPages();
    document.getElementById('loginForm').style.display = 'block';
    const form = document.getElementById('loginFormElement');
    if (form) {
        form.reset();
    }
}

function showRegisterForm() {
    console.log('showRegisterForm called');
    hideAllPages();
    document.getElementById('registerForm').style.display = 'block';
    const form = document.getElementById('registerFormElement');
    if (form) {
        form.reset();
    }
}

function showLandingPage() {
    console.log('showLandingPage called');
    hideAllPages();
    document.getElementById('landingPage').style.display = 'block';
    document.getElementById('mainNavbar').style.display = 'none';
    currentUser = null;
}

function logout() {
    console.log('logout called');
    currentUser = null;
    showLandingPage();
    showAlert('Logged out successfully!', 'info');
}

function hideAllPages() {
    const pages = ['landingPage', 'loginForm', 'registerForm', 'adminDashboard', 'doctorDashboard', 'patientDashboard'];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) {
            element.style.display = 'none';
        }
    });
}

function showDashboard(role) {
    console.log('showDashboard called with role:', role);
    hideAllPages();
    document.getElementById('mainNavbar').style.display = 'block';
    document.getElementById('userWelcome').textContent = `Welcome, ${currentUser.name}`;
    
    switch(role) {
        case 'admin':
            document.getElementById('adminDashboard').style.display = 'block';
            loadAdminDashboard();
            break;
        case 'doctor':
            document.getElementById('doctorDashboard').style.display = 'block';
            loadDoctorDashboard();
            break;
        case 'patient':
            document.getElementById('patientDashboard').style.display = 'block';
            loadPatientDashboard();
            break;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');
    initializeData();
    showLandingPage();
    setupEventListeners();
});

// Initialize sample data
function initializeData() {
    // Initialize departments
    departments = [
        { id: 1, name: "Cardiology", description: "Heart and cardiovascular system treatment" },
        { id: 2, name: "Neurology", description: "Brain and nervous system disorders" },
        { id: 3, name: "Orthopedics", description: "Bone, joint, and muscle treatments" },
        { id: 4, name: "Pediatrics", description: "Children's health and medical care" },
        { id: 5, name: "General Medicine", description: "General health checkups and treatments" }
    ];

    // Initialize admin user
    users.push({
        id: 1,
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Hospital Administrator",
        email: "admin@hospital.com",
        phone: "1234567890",
        created_at: new Date()
    });

    // Initialize sample doctors
    const sampleDoctors = [
        { name: "Dr. Rajesh Kumar", specialization: "Cardiology", experience: 15, qualification: "MD Cardiology" },
        { name: "Dr. Priya Sharma", specialization: "Neurology", experience: 12, qualification: "MD Neurology" },
        { name: "Dr. Amit Patel", specialization: "Orthopedics", experience: 8, qualification: "MS Orthopedics" }
    ];

    sampleDoctors.forEach((doc, index) => {
        const userId = users.length + 1;
        users.push({
            id: userId,
            username: `doctor${index + 1}`,
            password: "doctor123",
            role: "doctor",
            name: doc.name,
            email: `doctor${index + 1}@hospital.com`,
            phone: `987654321${index}`,
            created_at: new Date()
        });

        doctors.push({
            id: index + 1,
            user_id: userId,
            name: doc.name,
            specialization: doc.specialization,
            experience: doc.experience,
            qualification: doc.qualification,
            availability: generateAvailability()
        });
    });

    // Initialize sample patients
    users.push({
        id: 5,
        username: "patient1",
        password: "patient123",
        role: "patient",
        name: "John Doe",
        email: "john@email.com",
        phone: "1111111111",
        created_at: new Date()
    });

    patients.push({
        id: 1,
        user_id: 5,
        name: "John Doe",
        age: 35,
        gender: "male",
        blood_group: "A+",
        address: "123 Main St, City",
        emergency_contact: "9999999999"
    });

    // Initialize sample appointments
    const today = new Date();
    appointments.push({
        id: 1,
        patient_id: 1,
        doctor_id: 1,
        appointment_date: formatDate(today),
        appointment_time: "10:00",
        status: "booked",
        reason: "Chest pain checkup",
        created_at: new Date()
    });

    // Initialize sample treatments
    treatments.push({
        id: 1,
        appointment_id: 1,
        diagnosis: "Mild hypertension",
        prescription: "Amlodipine 5mg once daily",
        notes: "Monitor blood pressure regularly",
        treatment_date: new Date()
    });

    console.log('Data initialized:', { users: users.length, doctors: doctors.length, patients: patients.length });
}

// Generate availability for doctors (next 7 days)
function generateAvailability() {
    const availability = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        // Morning slots (9:00 - 12:00)
        for (let hour = 9; hour < 12; hour++) {
            availability.push({
                date: formatDate(date),
                time: `${hour.toString().padStart(2, '0')}:00`,
                is_booked: Math.random() < 0.3 // 30% chance of being booked
            });
        }
        
        // Evening slots (14:00 - 17:00)
        for (let hour = 14; hour < 17; hour++) {
            availability.push({
                date: formatDate(date),
                time: `${hour.toString().padStart(2, '0')}:00`,
                is_booked: Math.random() < 0.3 // 30% chance of being booked
            });
        }
    }
    
    return availability;
}

// Utility functions
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

function formatDateTime(date) {
    return date.toLocaleString();
}

function generateId(array) {
    return array.length > 0 ? Math.max(...array.map(item => item.id)) + 1 : 1;
}

// Event listeners setup
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginFormElement');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    const registerForm = document.getElementById('registerFormElement');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    console.log('Event listeners setup complete');
}

// Authentication functions
function handleLogin(e) {
    e.preventDefault();
    console.log('handleLogin called');
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    console.log('Login attempt:', { username, role });
    
    const user = users.find(u => u.username === username && u.password === password && u.role === role);
    
    if (user) {
        currentUser = user;
        console.log('Login successful:', user);
        showDashboard(role);
        showAlert('Login successful!', 'success');
    } else {
        console.log('Login failed');
        showAlert('Invalid credentials!', 'danger');
    }
}

function handleRegister(e) {
    e.preventDefault();
    console.log('handleRegister called');
    
    const formData = {
        name: document.getElementById('regName').value,
        username: document.getElementById('regUsername').value,
        password: document.getElementById('regPassword').value,
        email: document.getElementById('regEmail').value,
        age: parseInt(document.getElementById('regAge').value),
        gender: document.getElementById('regGender').value,
        blood_group: document.getElementById('regBloodGroup').value,
        phone: document.getElementById('regPhone').value,
        address: document.getElementById('regAddress').value
    };
    
    console.log('Registration data:', formData);
    
    // Check if username already exists
    if (users.find(u => u.username === formData.username)) {
        showAlert('Username already exists!', 'danger');
        return;
    }
    
    // Create user
    const userId = generateId(users);
    const newUser = {
        id: userId,
        username: formData.username,
        password: formData.password,
        role: 'patient',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        created_at: new Date()
    };
    users.push(newUser);
    
    // Create patient record
    const patientId = generateId(patients);
    const newPatient = {
        id: patientId,
        user_id: userId,
        name: formData.name,
        age: formData.age,
        gender: formData.gender,
        blood_group: formData.blood_group,
        address: formData.address,
        emergency_contact: formData.phone
    };
    patients.push(newPatient);
    
    console.log('Registration successful');
    showAlert('Registration successful! Please login.', 'success');
    showLoginForm();
}

// Admin dashboard functions
function loadAdminDashboard() {
    console.log('loadAdminDashboard called');
    updateAdminStats();
    loadDoctorsTable();
    loadRecentAppointments();
}

function updateAdminStats() {
    document.getElementById('totalDoctors').textContent = doctors.length;
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('todayAppointments').textContent = getTodayAppointments().length;
    document.getElementById('totalDepartments').textContent = departments.length;
}

function loadDoctorsTable() {
    const tbody = document.getElementById('doctorsTable');
    tbody.innerHTML = '';
    
    doctors.forEach(doctor => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${doctor.name}</td>
            <td>${doctor.specialization}</td>
            <td>${doctor.experience} years</td>
            <td>
                <button class="btn btn-sm btn-primary me-1" onclick="editDoctor(${doctor.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-sm btn-danger me-1" onclick="deleteDoctor(${doctor.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
                <button class="btn btn-sm btn-info" onclick="viewDoctorDetails(${doctor.id})">
                    <i class="fas fa-eye"></i> Details
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function loadRecentAppointments() {
    const container = document.getElementById('recentAppointments');
    const recentAppointments = appointments.slice(-5).reverse();
    
    if (recentAppointments.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>No recent appointments</p></div>';
        return;
    }
    
    container.innerHTML = recentAppointments.map(appointment => {
        const patient = patients.find(p => p.id === appointment.patient_id);
        const doctor = doctors.find(d => d.id === appointment.doctor_id);
        
        return `
            <div class="appointment-card ${appointment.status}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>${patient?.name || 'Unknown Patient'}</strong><br>
                        <small class="text-muted">Dr. ${doctor?.name || 'Unknown Doctor'}</small><br>
                        <small>${appointment.appointment_date} ${appointment.appointment_time}</small>
                    </div>
                    <span class="badge bg-${getStatusColor(appointment.status)}">${appointment.status}</span>
                </div>
            </div>
        `;
    }).join('');
}

function getTodayAppointments() {
    const today = formatDate(new Date());
    return appointments.filter(app => app.appointment_date === today);
}

function getStatusColor(status) {
    switch(status) {
        case 'booked': return 'primary';
        case 'completed': return 'success';
        case 'cancelled': return 'danger';
        default: return 'secondary';
    }
}

function showAddDoctorForm() {
    console.log('showAddDoctorForm called');
    const modal = new bootstrap.Modal(document.getElementById('addDoctorModal'));
    modal.show();
    document.getElementById('addDoctorForm').reset();
}

function addDoctor() {
    console.log('addDoctor called');
    const formData = {
        name: document.getElementById('doctorName').value,
        username: document.getElementById('doctorUsername').value,
        password: document.getElementById('doctorPassword').value,
        specialization: document.getElementById('doctorSpecialization').value,
        experience: parseInt(document.getElementById('doctorExperience').value),
        qualification: document.getElementById('doctorQualification').value,
        email: document.getElementById('doctorEmail').value,
        phone: document.getElementById('doctorPhone').value
    };
    
    // Validate form
    if (!formData.name || !formData.username || !formData.specialization) {
        showAlert('Please fill all required fields!', 'danger');
        return;
    }
    
    // Check if username exists
    if (users.find(u => u.username === formData.username)) {
        showAlert('Username already exists!', 'danger');
        return;
    }
    
    // Create user account
    const userId = generateId(users);
    users.push({
        id: userId,
        username: formData.username,
        password: formData.password,
        role: 'doctor',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        created_at: new Date()
    });
    
    // Create doctor record
    const doctorId = generateId(doctors);
    doctors.push({
        id: doctorId,
        user_id: userId,
        name: formData.name,
        specialization: formData.specialization,
        experience: formData.experience,
        qualification: formData.qualification,
        availability: generateAvailability()
    });
    
    // Hide modal and refresh
    bootstrap.Modal.getInstance(document.getElementById('addDoctorModal')).hide();
    loadAdminDashboard();
    showAlert('Doctor added successfully!', 'success');
}

function editDoctor(doctorId) {
    showAlert('Edit functionality would be implemented here', 'info');
}

function deleteDoctor(doctorId) {
    if (confirm('Are you sure you want to delete this doctor?')) {
        const doctor = doctors.find(d => d.id === doctorId);
        if (doctor) {
            doctors = doctors.filter(d => d.id !== doctorId);
            users = users.filter(u => u.id !== doctor.user_id);
            loadAdminDashboard();
            showAlert('Doctor deleted successfully!', 'success');
        }
    }
}

function viewDoctorDetails(doctorId) {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
        const details = `Name: ${doctor.name}\nSpecialization: ${doctor.specialization}\nExperience: ${doctor.experience} years\nQualification: ${doctor.qualification}`;
        alert(details);
    }
}

// Doctor dashboard functions
function loadDoctorDashboard() {
    console.log('loadDoctorDashboard called');
    const doctor = doctors.find(d => d.user_id === currentUser.id);
    if (doctor) {
        document.getElementById('doctorWelcome').textContent = `Welcome, ${doctor.name} - ${doctor.specialization}`;
        loadDoctorAppointments(doctor.id);
    }
}

function loadDoctorAppointments(doctorId) {
    const container = document.getElementById('doctorAppointments');
    const doctorAppointments = appointments.filter(app => app.doctor_id === doctorId && app.appointment_date === formatDate(new Date()));
    
    if (doctorAppointments.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>No appointments for today</p></div>';
        return;
    }
    
    container.innerHTML = doctorAppointments.map(appointment => {
        const patient = patients.find(p => p.id === appointment.patient_id);
        const treatment = treatments.find(t => t.appointment_id === appointment.id);
        
        return `
            <div class="appointment-card ${appointment.status}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>${patient?.name || 'Unknown Patient'}</strong><br>
                        <small class="text-muted">${appointment.appointment_time}</small><br>
                        <small>Reason: ${appointment.reason || 'General checkup'}</small>
                    </div>
                    <div>
                        <span class="badge bg-${getStatusColor(appointment.status)} mb-2">${appointment.status}</span><br>
                        ${appointment.status === 'booked' ? `
                            <button class="btn btn-sm btn-success me-1" onclick="completeAppointment(${appointment.id})">
                                <i class="fas fa-check"></i> Complete
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="showTreatmentForm(${appointment.id})">
                                <i class="fas fa-notes-medical"></i> Treatment
                            </button>
                        ` : ''}
                        ${treatment ? `<br><small class="text-success">Treatment recorded</small>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function completeAppointment(appointmentId) {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (appointment) {
        appointment.status = 'completed';
        loadDoctorDashboard();
        showAlert('Appointment marked as completed!', 'success');
    }
}

function showTreatmentForm(appointmentId) {
    const appointment = appointments.find(a => a.id === appointmentId);
    const patient = patients.find(p => p.id === appointment.patient_id);
    
    if (appointment && patient) {
        document.getElementById('treatmentAppointmentId').value = appointmentId;
        document.getElementById('treatmentPatientName').value = patient.name;
        
        // Pre-fill if treatment exists
        const existingTreatment = treatments.find(t => t.appointment_id === appointmentId);
        if (existingTreatment) {
            document.getElementById('treatmentDiagnosis').value = existingTreatment.diagnosis || '';
            document.getElementById('treatmentPrescription').value = existingTreatment.prescription || '';
            document.getElementById('treatmentNotes').value = existingTreatment.notes || '';
        } else {
            document.getElementById('treatmentForm').reset();
            document.getElementById('treatmentAppointmentId').value = appointmentId;
            document.getElementById('treatmentPatientName').value = patient.name;
        }
        
        const modal = new bootstrap.Modal(document.getElementById('treatmentModal'));
        modal.show();
    }
}

function saveTreatment() {
    const appointmentId = parseInt(document.getElementById('treatmentAppointmentId').value);
    const diagnosis = document.getElementById('treatmentDiagnosis').value;
    const prescription = document.getElementById('treatmentPrescription').value;
    const notes = document.getElementById('treatmentNotes').value;
    
    if (!diagnosis.trim()) {
        showAlert('Diagnosis is required!', 'danger');
        return;
    }
    
    // Check if treatment already exists
    let treatment = treatments.find(t => t.appointment_id === appointmentId);
    
    if (treatment) {
        // Update existing treatment
        treatment.diagnosis = diagnosis;
        treatment.prescription = prescription;
        treatment.notes = notes;
        treatment.treatment_date = new Date();
    } else {
        // Create new treatment
        const treatmentId = generateId(treatments);
        treatments.push({
            id: treatmentId,
            appointment_id: appointmentId,
            diagnosis: diagnosis,
            prescription: prescription,
            notes: notes,
            treatment_date: new Date()
        });
    }
    
    // Mark appointment as completed
    const appointment = appointments.find(a => a.id === appointmentId);
    if (appointment) {
        appointment.status = 'completed';
    }
    
    bootstrap.Modal.getInstance(document.getElementById('treatmentModal')).hide();
    loadDoctorDashboard();
    showAlert('Treatment saved successfully!', 'success');
}

function showAvailabilityForm() {
    showAlert('Availability management would be implemented here', 'info');
}

function showPatientHistory() {
    showAlert('Patient history view would be implemented here', 'info');
}

// Patient dashboard functions
function loadPatientDashboard() {
    console.log('loadPatientDashboard called');
    const patient = patients.find(p => p.user_id === currentUser.id);
    if (patient) {
        document.getElementById('patientWelcome').textContent = `Welcome, ${patient.name}`;
        loadDepartmentsList();
        loadPatientAppointments(patient.id);
        loadPatientMedicalHistory(patient.id);
    }
}

function loadDepartmentsList() {
    const container = document.getElementById('departmentsList');
    container.innerHTML = departments.map(dept => `
        <div class="department-card" onclick="showDoctorsByDepartment('${dept.name}')">
            <h6>${dept.name}</h6>
            <p class="text-muted small">${dept.description}</p>
        </div>
    `).join('');
}

function loadPatientAppointments(patientId) {
    const container = document.getElementById('patientAppointments');
    const patientAppointments = appointments.filter(app => app.patient_id === patientId);
    
    if (patientAppointments.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>No appointments found</p></div>';
        return;
    }
    
    container.innerHTML = patientAppointments.map(appointment => {
        const doctor = doctors.find(d => d.id === appointment.doctor_id);
        const isPast = new Date(appointment.appointment_date) < new Date();
        
        return `
            <div class="appointment-card ${appointment.status}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>Dr. ${doctor?.name || 'Unknown Doctor'}</strong><br>
                        <small class="text-muted">${doctor?.specialization}</small><br>
                        <small>${appointment.appointment_date} ${appointment.appointment_time}</small>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-${getStatusColor(appointment.status)}">${appointment.status}</span><br>
                        ${appointment.status === 'booked' && !isPast ? `
                            <button class="btn btn-sm btn-danger mt-2" onclick="cancelAppointment(${appointment.id})">
                                <i class="fas fa-times"></i> Cancel
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function loadPatientMedicalHistory(patientId) {
    const container = document.getElementById('patientMedicalHistory');
    const patientTreatments = treatments.filter(treatment => {
        const appointment = appointments.find(app => app.id === treatment.appointment_id);
        return appointment && appointment.patient_id === patientId;
    });
    
    if (patientTreatments.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-history"></i><p>No medical history found</p></div>';
        return;
    }
    
    container.innerHTML = patientTreatments.map(treatment => {
        const appointment = appointments.find(app => app.id === treatment.appointment_id);
        const doctor = doctors.find(d => d.id === appointment.doctor_id);
        
        return `
            <div class="history-item">
                <div class="date">${formatDateTime(treatment.treatment_date)}</div>
                <div class="diagnosis"><strong>Diagnosis:</strong> ${treatment.diagnosis}</div>
                ${treatment.prescription ? `<div class="prescription"><strong>Prescription:</strong> ${treatment.prescription}</div>` : ''}
                ${treatment.notes ? `<div><strong>Notes:</strong> ${treatment.notes}</div>` : ''}
                <small class="text-muted">Treated by: Dr. ${doctor?.name}</small>
            </div>
        `;
    }).join('');
}

function showDoctorsByDepartment(specialization) {
    const departmentDoctors = doctors.filter(doc => doc.specialization === specialization);
    showBookAppointment(departmentDoctors);
}

function showBookAppointment(filteredDoctors = null) {
    const modal = new bootstrap.Modal(document.getElementById('bookAppointmentModal'));
    const container = document.getElementById('availableDoctors');
    const doctorsToShow = filteredDoctors || doctors;
    
    container.innerHTML = doctorsToShow.map(doctor => `
        <div class="doctor-card" onclick="selectDoctor(${doctor.id})">
            <h6>${doctor.name}</h6>
            <p class="text-muted small">${doctor.specialization}</p>
            <p class="small"><strong>Experience:</strong> ${doctor.experience} years</p>
            <p class="small"><strong>Qualification:</strong> ${doctor.qualification}</p>
        </div>
    `).join('');
    
    document.getElementById('availableSlots').innerHTML = '<p class="text-muted">Select a doctor to view available slots</p>';
    document.getElementById('appointmentForm').style.display = 'none';
    modal.show();
}

function selectDoctor(doctorId) {
    // Remove previous selection
    document.querySelectorAll('.doctor-card').forEach(card => card.classList.remove('selected'));
    
    // Mark selected doctor
    event.target.closest('.doctor-card').classList.add('selected');
    
    const doctor = doctors.find(d => d.id === doctorId);
    const container = document.getElementById('availableSlots');
    
    if (doctor && doctor.availability) {
        const today = new Date();
        const availableSlots = doctor.availability.filter(slot => {
            const slotDate = new Date(slot.date);
            return slotDate >= today && !slot.is_booked;
        });
        
        if (availableSlots.length === 0) {
            container.innerHTML = '<p class="text-muted">No available slots</p>';
            return;
        }
        
        // Group slots by date
        const slotsByDate = {};
        availableSlots.forEach(slot => {
            if (!slotsByDate[slot.date]) {
                slotsByDate[slot.date] = [];
            }
            slotsByDate[slot.date].push(slot);
        });
        
        container.innerHTML = Object.entries(slotsByDate).map(([date, slots]) => `
            <div class="mb-3">
                <h6>${new Date(date).toLocaleDateString()}</h6>
                <div class="d-flex flex-wrap">
                    ${slots.map(slot => `
                        <div class="time-slot available" onclick="selectTimeSlot('${slot.date}', '${slot.time}', ${doctorId})">
                            ${slot.time}
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }
}

function selectTimeSlot(date, time, doctorId) {
    // Remove previous selection
    document.querySelectorAll('.time-slot').forEach(slot => slot.classList.remove('selected'));
    
    // Mark selected slot
    event.target.classList.add('selected');
    
    document.getElementById('selectedDoctor').value = doctorId;
    document.getElementById('selectedSlot').value = `${date} ${time}`;
    document.getElementById('appointmentForm').style.display = 'block';
}

function bookAppointment() {
    const doctorId = parseInt(document.getElementById('selectedDoctor').value);
    const slotInfo = document.getElementById('selectedSlot').value.split(' ');
    const date = slotInfo[0];
    const time = slotInfo[1];
    const reason = document.getElementById('appointmentReason').value;
    
    const patient = patients.find(p => p.user_id === currentUser.id);
    
    if (!patient) {
        showAlert('Patient not found!', 'danger');
        return;
    }
    
    // Create appointment
    const appointmentId = generateId(appointments);
    appointments.push({
        id: appointmentId,
        patient_id: patient.id,
        doctor_id: doctorId,
        appointment_date: date,
        appointment_time: time,
        status: 'booked',
        reason: reason || 'General checkup',
        created_at: new Date()
    });
    
    // Mark slot as booked
    const doctor = doctors.find(d => d.id === doctorId);
    const slot = doctor.availability.find(s => s.date === date && s.time === time);
    if (slot) {
        slot.is_booked = true;
    }
    
    bootstrap.Modal.getInstance(document.getElementById('bookAppointmentModal')).hide();
    loadPatientDashboard();
    showAlert('Appointment booked successfully!', 'success');
}

function cancelAppointment(appointmentId) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (appointment) {
            appointment.status = 'cancelled';
            
            // Free up the slot
            const doctor = doctors.find(d => d.id === appointment.doctor_id);
            const slot = doctor.availability.find(s => 
                s.date === appointment.appointment_date && s.time === appointment.appointment_time
            );
            if (slot) {
                slot.is_booked = false;
            }
            
            loadPatientDashboard();
            showAlert('Appointment cancelled successfully!', 'info');
        }
    }
}

// Utility functions
function showAlert(message, type) {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alert.style.cssText = 'top: 80px; right: 20px; z-index: 9999; max-width: 400px;';
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
        }
    }, 5000);
}