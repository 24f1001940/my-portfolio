// Library Management System V2 - Vue.js Application

const { createApp, ref, computed, onMounted, nextTick } = Vue;
const { createRouter, createWebHashHistory } = VueRouter;

// Sample data (in a real app, this would come from an API)
const initialData = {
  "users": [
    {
      "id": 1,
      "username": "librarian",
      "email": "librarian@library.com",
      "password": "password123",
      "role": "librarian",
      "name": "Sarah Johnson"
    },
    {
      "id": 2,
      "username": "student1",
      "email": "student1@university.edu",
      "password": "password123",
      "role": "user",
      "name": "John Smith"
    },
    {
      "id": 3,
      "username": "student2",
      "email": "student2@university.edu",
      "password": "password123",
      "role": "user",
      "name": "Emily Davis"
    }
  ],
  "sections": [
    {
      "id": 1,
      "name": "Computer Science",
      "description": "Books related to programming, algorithms, and software engineering",
      "createdDate": "2024-01-15"
    },
    {
      "id": 2,
      "name": "Mathematics",
      "description": "Mathematical theories, calculus, statistics, and applied mathematics",
      "createdDate": "2024-01-20"
    },
    {
      "id": 3,
      "name": "Physics",
      "description": "Classical physics, quantum mechanics, and theoretical physics",
      "createdDate": "2024-02-01"
    },
    {
      "id": 4,
      "name": "Literature",
      "description": "Classic and contemporary literature, poetry, and literary criticism",
      "createdDate": "2024-02-15"
    }
  ],
  "ebooks": [
    {
      "id": 1,
      "title": "Introduction to Algorithms",
      "author": "Thomas H. Cormen",
      "sectionId": 1,
      "sectionName": "Computer Science",
      "contentPreview": "A comprehensive textbook covering algorithms and data structures...",
      "dateIssued": "2024-07-15",
      "returnDate": "2024-08-15",
      "issuedTo": 2,
      "available": false,
      "rating": 4.5,
      "totalRatings": 23
    },
    {
      "id": 2,
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "sectionId": 1,
      "sectionName": "Computer Science",
      "contentPreview": "A handbook of agile software craftsmanship...",
      "dateIssued": null,
      "returnDate": null,
      "issuedTo": null,
      "available": true,
      "rating": 4.7,
      "totalRatings": 45
    },
    {
      "id": 3,
      "title": "Calculus: Early Transcendentals",
      "author": "James Stewart",
      "sectionId": 2,
      "sectionName": "Mathematics",
      "contentPreview": "Comprehensive coverage of calculus concepts...",
      "dateIssued": "2024-07-20",
      "returnDate": "2024-08-20",
      "issuedTo": 3,
      "available": false,
      "rating": 4.2,
      "totalRatings": 67
    },
    {
      "id": 4,
      "title": "Linear Algebra and Its Applications",
      "author": "David C. Lay",
      "sectionId": 2,
      "sectionName": "Mathematics",
      "contentPreview": "Modern approach to linear algebra...",
      "dateIssued": null,
      "returnDate": null,
      "issuedTo": null,
      "available": true,
      "rating": 4.3,
      "totalRatings": 34
    },
    {
      "id": 5,
      "title": "Physics for Scientists and Engineers",
      "author": "Raymond A. Serway",
      "sectionId": 3,
      "sectionName": "Physics",
      "contentPreview": "Comprehensive physics textbook covering mechanics, thermodynamics...",
      "dateIssued": null,
      "returnDate": null,
      "issuedTo": null,
      "available": true,
      "rating": 4.4,
      "totalRatings": 56
    },
    {
      "id": 6,
      "title": "Pride and Prejudice",
      "author": "Jane Austen",
      "sectionId": 4,
      "sectionName": "Literature",
      "contentPreview": "Classic novel about love, marriage, and social class in 19th century England...",
      "dateIssued": "2024-07-25",
      "returnDate": "2024-08-25",
      "issuedTo": 2,
      "available": false,
      "rating": 4.6,
      "totalRatings": 89
    }
  ],
  "requests": [
    {
      "id": 1,
      "userId": 2,
      "userName": "John Smith",
      "ebookId": 2,
      "ebookTitle": "Clean Code",
      "status": "pending",
      "requestDate": "2024-07-30",
      "responseDate": null
    },
    {
      "id": 2,
      "userId": 3,
      "userName": "Emily Davis",
      "ebookId": 4,
      "ebookTitle": "Linear Algebra and Its Applications",
      "status": "approved",
      "requestDate": "2024-07-28",
      "responseDate": "2024-07-29"
    },
    {
      "id": 3,
      "userId": 2,
      "userName": "John Smith",
      "ebookId": 5,
      "ebookTitle": "Physics for Scientists and Engineers",
      "status": "revoked",
      "requestDate": "2024-07-26",
      "responseDate": "2024-07-27"
    }
  ],
  "statistics": {
    "activeUsers": 15,
    "totalSections": 4,
    "ebooksIssued": 3,
    "ebooksRevoked": 1,
    "pendingRequests": 1,
    "dailyRemindersSent": 8,
    "monthlyStats": {
      "January": 12,
      "February": 18,
      "March": 15,
      "April": 22,
      "May": 19,
      "June": 25,
      "July": 30
    },
    "sectionStats": {
      "Computer Science": 35,
      "Mathematics": 28,
      "Physics": 15,
      "Literature": 22
    },
    "feedbackScores": {
      "Computer Science": 4.6,
      "Mathematics": 4.25,
      "Physics": 4.4,
      "Literature": 4.6
    }
  },
  "feedback": [
    {
      "id": 1,
      "userId": 2,
      "ebookId": 1,
      "rating": 5,
      "comment": "Excellent resource for learning algorithms!",
      "date": "2024-07-20"
    },
    {
      "id": 2,
      "userId": 3,
      "ebookId": 3,
      "rating": 4,
      "comment": "Good explanations but could use more examples.",
      "date": "2024-07-22"
    }
  ]
};

// Initialize localStorage with sample data if not exists
if (!localStorage.getItem('lms_data')) {
    localStorage.setItem('lms_data', JSON.stringify(initialData));
}

// Utility functions
const getStoredData = () => {
    return JSON.parse(localStorage.getItem('lms_data') || '{}');
};

const saveData = (data) => {
    localStorage.setItem('lms_data', JSON.stringify(data));
};

const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('lms_current_user') || 'null');
};

const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
};

const generateStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    if (hasHalfStar) {
        stars += '☆';
    }
    return stars;
};

// Component definitions
const Login = {
    template: `
        <div class="auth-container">
            <div class="auth-card">
                <div class="auth-header">
                    <h2><i class="bi bi-book me-2"></i>LMS V2</h2>
                    <p>Login to your account</p>
                </div>
                
                <form @submit.prevent="handleLogin">
                    <div class="mb-3">
                        <label class="form-label">Username</label>
                        <input 
                            type="text" 
                            class="form-control" 
                            v-model="form.username" 
                            required
                            :class="{ 'is-invalid': errors.username }"
                        >
                        <div class="invalid-feedback" v-if="errors.username">{{ errors.username }}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Password</label>
                        <input 
                            type="password" 
                            class="form-control" 
                            v-model="form.password" 
                            required
                            :class="{ 'is-invalid': errors.password }"
                        >
                        <div class="invalid-feedback" v-if="errors.password">{{ errors.password }}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Login as</label>
                        <select class="form-select" v-model="form.role" required>
                            <option value="">Select Role</option>
                            <option value="librarian">Librarian</option>
                            <option value="user">Student/User</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="btn btn-primary w-100 mb-3" :disabled="loading">
                        <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                        Login
                    </button>
                </form>
                
                <div class="text-center">
                    <p class="mb-0">Don't have an account? 
                        <a href="#" @click.prevent="goToRegister" class="text-decoration-none">Register here</a>
                    </p>
                </div>
                
                <div class="mt-4 p-3 bg-light rounded">
                    <small class="text-muted">
                        <strong>Demo Credentials:</strong><br>
                        Librarian: librarian / password123<br>
                        Student: student1 / password123
                    </small>
                </div>
            </div>
        </div>
    `,
    setup() {
        const form = ref({
            username: '',
            password: '',
            role: ''
        });
        
        const errors = ref({});
        const loading = ref(false);
        
        const { login, showToast } = Vue.inject('auth');
        const router = Vue.inject('router');
        
        const handleLogin = async () => {
            errors.value = {};
            loading.value = true;
            
            try {
                const data = getStoredData();
                const user = data.users.find(u => 
                    u.username === form.value.username && 
                    u.password === form.value.password &&
                    u.role === form.value.role
                );
                
                if (user) {
                    login(user);
                    showToast('Login successful!', 'success');
                    
                    // Redirect based on role
                    if (user.role === 'librarian') {
                        router.push('/librarian-dashboard');
                    } else {
                        router.push('/user-dashboard');
                    }
                } else {
                    errors.value.username = 'Invalid credentials or role mismatch';
                }
            } catch (error) {
                showToast('Login failed. Please try again.', 'error');
            } finally {
                loading.value = false;
            }
        };
        
        const goToRegister = () => {
            router.push('/register');
        };
        
        return {
            form,
            errors,
            loading,
            handleLogin,
            goToRegister
        };
    }
};

const Register = {
    template: `
        <div class="auth-container">
            <div class="auth-card">
                <div class="auth-header">
                    <h2><i class="bi bi-person-plus me-2"></i>Register</h2>
                    <p>Create your account</p>
                </div>
                
                <form @submit.prevent="handleRegister">
                    <div class="mb-3">
                        <label class="form-label">Full Name</label>
                        <input 
                            type="text" 
                            class="form-control" 
                            v-model="form.name" 
                            required
                            :class="{ 'is-invalid': errors.name }"
                        >
                        <div class="invalid-feedback" v-if="errors.name">{{ errors.name }}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Username</label>
                        <input 
                            type="text" 
                            class="form-control" 
                            v-model="form.username" 
                            required
                            :class="{ 'is-invalid': errors.username }"
                        >
                        <div class="invalid-feedback" v-if="errors.username">{{ errors.username }}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Email</label>
                        <input 
                            type="email" 
                            class="form-control" 
                            v-model="form.email" 
                            required
                            :class="{ 'is-invalid': errors.email }"
                        >
                        <div class="invalid-feedback" v-if="errors.email">{{ errors.email }}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Password</label>
                        <input 
                            type="password" 
                            class="form-control" 
                            v-model="form.password" 
                            required
                            minlength="6"
                            :class="{ 'is-invalid': errors.password }"
                        >
                        <div class="invalid-feedback" v-if="errors.password">{{ errors.password }}</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Role</label>
                        <select class="form-select" v-model="form.role" required>
                            <option value="">Select Role</option>
                            <option value="user">Student/User</option>
                        </select>
                        <div class="form-text">Only students can register. Librarian accounts are created by administrators.</div>
                    </div>
                    
                    <button type="submit" class="btn btn-primary w-100 mb-3" :disabled="loading">
                        <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                        Register
                    </button>
                </form>
                
                <div class="text-center">
                    <p class="mb-0">Already have an account? 
                        <a href="#" @click.prevent="goToLogin" class="text-decoration-none">Login here</a>
                    </p>
                </div>
            </div>
        </div>
    `,
    setup() {
        const form = ref({
            name: '',
            username: '',
            email: '',
            password: '',
            role: 'user'
        });
        
        const errors = ref({});
        const loading = ref(false);
        
        const { showToast } = Vue.inject('auth');
        const router = Vue.inject('router');
        
        const handleRegister = async () => {
            errors.value = {};
            loading.value = true;
            
            try {
                const data = getStoredData();
                
                // Check if username or email already exists
                const existingUser = data.users.find(u => 
                    u.username === form.value.username || u.email === form.value.email
                );
                
                if (existingUser) {
                    if (existingUser.username === form.value.username) {
                        errors.value.username = 'Username already exists';
                    }
                    if (existingUser.email === form.value.email) {
                        errors.value.email = 'Email already exists';
                    }
                    return;
                }
                
                // Create new user
                const newUser = {
                    id: Math.max(...data.users.map(u => u.id)) + 1,
                    ...form.value
                };
                
                data.users.push(newUser);
                saveData(data);
                
                showToast('Registration successful! Please login.', 'success');
                router.push('/login');
                
            } catch (error) {
                showToast('Registration failed. Please try again.', 'error');
            } finally {
                loading.value = false;
            }
        };
        
        const goToLogin = () => {
            router.push('/login');
        };
        
        return {
            form,
            errors,
            loading,
            handleRegister,
            goToLogin
        };
    }
};

const LibrarianDashboard = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>Librarian Dashboard</h2>
                <button class="btn btn-outline-primary" @click="generateMonthlyReport">
                    <i class="bi bi-file-earmark-pdf me-2"></i>Monthly Report
                </button>
            </div>
            
            <div class="stats-grid">
                <div class="stats-card">
                    <h3>{{ statistics.activeUsers }}</h3>
                    <p><i class="bi bi-people me-2"></i>Active Users</p>
                </div>
                <div class="stats-card">
                    <h3>{{ statistics.totalSections }}</h3>
                    <p><i class="bi bi-collection me-2"></i>Total Sections</p>
                </div>
                <div class="stats-card">
                    <h3>{{ statistics.ebooksIssued }}</h3>
                    <p><i class="bi bi-book me-2"></i>E-books Issued</p>
                </div>
                <div class="stats-card">
                    <h3>{{ statistics.ebooksRevoked }}</h3>
                    <p><i class="bi bi-x-circle me-2"></i>E-books Revoked</p>
                </div>
                <div class="stats-card">
                    <h3>{{ statistics.pendingRequests }}</h3>
                    <p><i class="bi bi-clock me-2"></i>Pending Requests</p>
                </div>
                <div class="stats-card">
                    <h3>{{ statistics.dailyRemindersSent }}</h3>
                    <p><i class="bi bi-bell me-2"></i>Daily Reminders Sent</p>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-6">
                    <div class="chart-container">
                        <h5>Monthly Active Users</h5>
                        <canvas ref="monthlyChart"></canvas>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="chart-container">
                        <h5>Issues by Section</h5>
                        <canvas ref="sectionChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const statistics = ref({});
        const { showToast } = Vue.inject('auth');
        
        const monthlyChart = ref(null);
        const sectionChart = ref(null);
        
        const loadStatistics = () => {
            const data = getStoredData();
            statistics.value = data.statistics;
        };
        
        const generateMonthlyReport = () => {
            showToast('Generating monthly report...', 'success');
            // Simulate report generation
            setTimeout(() => {
                showToast('Monthly report generated successfully!', 'success');
            }, 2000);
        };
        
        const createCharts = () => {
            nextTick(() => {
                if (monthlyChart.value && typeof Chart !== 'undefined') {
                    new Chart(monthlyChart.value, {
                        type: 'line',
                        data: {
                            labels: Object.keys(statistics.value.monthlyStats || {}),
                            datasets: [{
                                label: 'Active Users',
                                data: Object.values(statistics.value.monthlyStats || {}),
                                borderColor: '#1FB8CD',
                                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                                fill: true,
                                tension: 0.4
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            }
                        }
                    });
                }
                
                if (sectionChart.value && typeof Chart !== 'undefined') {
                    new Chart(sectionChart.value, {
                        type: 'bar',
                        data: {
                            labels: Object.keys(statistics.value.sectionStats || {}),
                            datasets: [{
                                label: 'Issues',
                                data: Object.values(statistics.value.sectionStats || {}),
                                backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5']
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            }
                        }
                    });
                }
            });
        };
        
        onMounted(() => {
            loadStatistics();
            createCharts();
        });
        
        return {
            statistics,
            monthlyChart,
            sectionChart,
            generateMonthlyReport
        };
    }
};

const ManageSections = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage Sections</h2>
                <button class="btn btn-primary" @click="showAddModal">
                    <i class="bi bi-plus-lg me-2"></i>Add Section
                </button>
            </div>
            
            <div class="search-filters">
                <div class="row">
                    <div class="col-md-6">
                        <input 
                            type="text" 
                            class="form-control" 
                            placeholder="Search sections..." 
                            v-model="searchQuery"
                        >
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Created Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="section in filteredSections" :key="section.id">
                            <td>{{ section.id }}</td>
                            <td>{{ section.name }}</td>
                            <td>{{ section.description }}</td>
                            <td>{{ formatDate(section.createdDate) }}</td>
                            <td>
                                <button class="btn btn-sm btn-outline-primary me-2" @click="editSection(section)">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger" @click="deleteSection(section.id)">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <!-- Section Modal -->
            <div v-if="showModal" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">{{ editingSection ? 'Edit Section' : 'Add Section' }}</h5>
                            <button type="button" class="btn-close" @click="closeModal"></button>
                        </div>
                        <form @submit.prevent="saveSection">
                            <div class="modal-body">
                                <div class="mb-3">
                                    <label class="form-label">Name</label>
                                    <input type="text" class="form-control" v-model="form.name" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Description</label>
                                    <textarea class="form-control" v-model="form.description" rows="3" required></textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const sections = ref([]);
        const searchQuery = ref('');
        const form = ref({ name: '', description: '' });
        const editingSection = ref(null);
        const showModal = ref(false);
        
        const { showToast } = Vue.inject('auth');
        
        const filteredSections = computed(() => {
            if (!searchQuery.value) return sections.value;
            return sections.value.filter(section => 
                section.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                section.description.toLowerCase().includes(searchQuery.value.toLowerCase())
            );
        });
        
        const loadSections = () => {
            const data = getStoredData();
            sections.value = data.sections;
        };
        
        const showAddModal = () => {
            form.value = { name: '', description: '' };
            editingSection.value = null;
            showModal.value = true;
        };
        
        const editSection = (section) => {
            form.value = { ...section };
            editingSection.value = section;
            showModal.value = true;
        };
        
        const closeModal = () => {
            showModal.value = false;
            form.value = { name: '', description: '' };
            editingSection.value = null;
        };
        
        const saveSection = () => {
            const data = getStoredData();
            
            if (editingSection.value) {
                const index = data.sections.findIndex(s => s.id === editingSection.value.id);
                data.sections[index] = { ...form.value };
                showToast('Section updated successfully!', 'success');
            } else {
                const newSection = {
                    id: Math.max(...data.sections.map(s => s.id)) + 1,
                    ...form.value,
                    createdDate: new Date().toISOString().split('T')[0]
                };
                data.sections.push(newSection);
                showToast('Section added successfully!', 'success');
            }
            
            saveData(data);
            loadSections();
            closeModal();
        };
        
        const deleteSection = (id) => {
            if (confirm('Are you sure you want to delete this section?')) {
                const data = getStoredData();
                data.sections = data.sections.filter(s => s.id !== id);
                saveData(data);
                loadSections();
                showToast('Section deleted successfully!', 'success');
            }
        };
        
        onMounted(() => {
            loadSections();
        });
        
        return {
            sections,
            searchQuery,
            filteredSections,
            form,
            editingSection,
            showModal,
            showAddModal,
            editSection,
            closeModal,
            saveSection,
            deleteSection,
            formatDate
        };
    }
};

const ManageEbooks = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>Manage E-books</h2>
                <button class="btn btn-primary" @click="showAddModal">
                    <i class="bi bi-plus-lg me-2"></i>Add E-book
                </button>
            </div>
            
            <div class="search-filters">
                <div class="row">
                    <div class="col-md-4">
                        <input 
                            type="text" 
                            class="form-control" 
                            placeholder="Search books..." 
                            v-model="searchQuery"
                        >
                    </div>
                    <div class="col-md-4">
                        <select class="form-select" v-model="filterSection">
                            <option value="">All Sections</option>
                            <option v-for="section in sections" :key="section.id" :value="section.id">
                                {{ section.name }}
                            </option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <select class="form-select" v-model="filterAvailability">
                            <option value="">All Books</option>
                            <option value="available">Available</option>
                            <option value="issued">Issued</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Author</th>
                            <th>Section</th>
                            <th>Status</th>
                            <th>Date Issued</th>
                            <th>Return Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="ebook in filteredEbooks" :key="ebook.id">
                            <td>{{ ebook.id }}</td>
                            <td>{{ ebook.title }}</td>
                            <td>{{ ebook.author }}</td>
                            <td>{{ ebook.sectionName }}</td>
                            <td>
                                <span class="status-badge" :class="ebook.available ? 'status-available' : 'status-issued'">
                                    {{ ebook.available ? 'Available' : 'Issued' }}
                                </span>
                            </td>
                            <td>{{ formatDate(ebook.dateIssued) }}</td>
                            <td>{{ formatDate(ebook.returnDate) }}</td>
                            <td>
                                <button class="btn btn-sm btn-outline-primary me-2" @click="editEbook(ebook)">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger" @click="deleteEbook(ebook.id)">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <!-- E-book Modal -->
            <div v-if="showModal" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">{{ editingEbook ? 'Edit E-book' : 'Add E-book' }}</h5>
                            <button type="button" class="btn-close" @click="closeModal"></button>
                        </div>
                        <form @submit.prevent="saveEbook">
                            <div class="modal-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">Title</label>
                                            <input type="text" class="form-control" v-model="form.title" required>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">Author</label>
                                            <input type="text" class="form-control" v-model="form.author" required>
                                        </div>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Section</label>
                                    <select class="form-select" v-model="form.sectionId" required>
                                        <option value="">Select Section</option>
                                        <option v-for="section in sections" :key="section.id" :value="section.id">
                                            {{ section.name }}
                                        </option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Content Preview</label>
                                    <textarea class="form-control" v-model="form.contentPreview" rows="3" required></textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" @click="closeModal">Cancel</button>
                                <button type="submit" class="btn btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const ebooks = ref([]);
        const sections = ref([]);
        const searchQuery = ref('');
        const filterSection = ref('');
        const filterAvailability = ref('');
        const form = ref({
            title: '',
            author: '',
            sectionId: '',
            contentPreview: ''
        });
        const editingEbook = ref(null);
        const showModal = ref(false);
        
        const { showToast } = Vue.inject('auth');
        
        const filteredEbooks = computed(() => {
            let filtered = ebooks.value;
            
            if (searchQuery.value) {
                filtered = filtered.filter(ebook => 
                    ebook.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                    ebook.author.toLowerCase().includes(searchQuery.value.toLowerCase())
                );
            }
            
            if (filterSection.value) {
                filtered = filtered.filter(ebook => ebook.sectionId == filterSection.value);
            }
            
            if (filterAvailability.value) {
                filtered = filtered.filter(ebook => 
                    filterAvailability.value === 'available' ? ebook.available : !ebook.available
                );
            }
            
            return filtered;
        });
        
        const loadData = () => {
            const data = getStoredData();
            ebooks.value = data.ebooks;
            sections.value = data.sections;
        };
        
        const showAddModal = () => {
            form.value = {
                title: '',
                author: '',
                sectionId: '',
                contentPreview: ''
            };
            editingEbook.value = null;
            showModal.value = true;
        };
        
        const editEbook = (ebook) => {
            form.value = { ...ebook };
            editingEbook.value = ebook;
            showModal.value = true;
        };
        
        const closeModal = () => {
            showModal.value = false;
            form.value = {
                title: '',
                author: '',
                sectionId: '',
                contentPreview: ''
            };
            editingEbook.value = null;
        };
        
        const saveEbook = () => {
            const data = getStoredData();
            const section = data.sections.find(s => s.id == form.value.sectionId);
            
            if (editingEbook.value) {
                const index = data.ebooks.findIndex(e => e.id === editingEbook.value.id);
                data.ebooks[index] = {
                    ...form.value,
                    sectionName: section.name,
                    id: editingEbook.value.id,
                    available: editingEbook.value.available,
                    dateIssued: editingEbook.value.dateIssued,
                    returnDate: editingEbook.value.returnDate,
                    issuedTo: editingEbook.value.issuedTo,
                    rating: editingEbook.value.rating || 0,
                    totalRatings: editingEbook.value.totalRatings || 0
                };
                showToast('E-book updated successfully!', 'success');
            } else {
                const newEbook = {
                    id: Math.max(...data.ebooks.map(e => e.id)) + 1,
                    ...form.value,
                    sectionName: section.name,
                    available: true,
                    dateIssued: null,
                    returnDate: null,
                    issuedTo: null,
                    rating: 0,
                    totalRatings: 0
                };
                data.ebooks.push(newEbook);
                showToast('E-book added successfully!', 'success');
            }
            
            saveData(data);
            loadData();
            closeModal();
        };
        
        const deleteEbook = (id) => {
            if (confirm('Are you sure you want to delete this e-book?')) {
                const data = getStoredData();
                data.ebooks = data.ebooks.filter(e => e.id !== id);
                saveData(data);
                loadData();
                showToast('E-book deleted successfully!', 'success');
            }
        };
        
        onMounted(() => {
            loadData();
        });
        
        return {
            ebooks,
            sections,
            searchQuery,
            filterSection,
            filterAvailability,
            filteredEbooks,
            form,
            editingEbook,
            showModal,
            showAddModal,
            editEbook,
            closeModal,
            saveEbook,
            deleteEbook,
            formatDate
        };
    }
};

const UserRequests = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>User Requests</h2>
                <button class="btn btn-outline-primary" @click="exportRequests">
                    <i class="bi bi-download me-2"></i>Export CSV
                </button>
            </div>
            
            <div class="table-container">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Request ID</th>
                            <th>User</th>
                            <th>Book Title</th>
                            <th>Request Date</th>
                            <th>Status</th>
                            <th>Response Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="request in requests" :key="request.id">
                            <td>{{ request.id }}</td>
                            <td>{{ request.userName }}</td>
                            <td>{{ request.ebookTitle }}</td>
                            <td>{{ formatDate(request.requestDate) }}</td>
                            <td>
                                <span class="status-badge" :class="'status-' + request.status">
                                    {{ request.status.charAt(0).toUpperCase() + request.status.slice(1) }}
                                </span>
                            </td>
                            <td>{{ formatDate(request.responseDate) }}</td>
                            <td>
                                <div class="btn-group" v-if="request.status === 'pending'">
                                    <button class="btn btn-sm btn-success" @click="approveRequest(request.id)">
                                        <i class="bi bi-check"></i> Approve
                                    </button>
                                    <button class="btn btn-sm btn-danger" @click="rejectRequest(request.id)">
                                        <i class="bi bi-x"></i> Reject
                                    </button>
                                </div>
                                <span v-else class="text-muted">{{ formatDate(request.responseDate) }}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `,
    setup() {
        const requests = ref([]);
        const { showToast } = Vue.inject('auth');
        
        const loadRequests = () => {
            const data = getStoredData();
            requests.value = data.requests;
        };
        
        const approveRequest = (requestId) => {
            const data = getStoredData();
            const request = data.requests.find(r => r.id === requestId);
            const ebook = data.ebooks.find(e => e.id === request.ebookId);
            
            if (ebook && ebook.available) {
                request.status = 'approved';
                request.responseDate = new Date().toISOString().split('T')[0];
                
                // Issue the book
                ebook.available = false;
                ebook.issuedTo = request.userId;
                ebook.dateIssued = new Date().toISOString().split('T')[0];
                
                // Set return date (30 days from now)
                const returnDate = new Date();
                returnDate.setDate(returnDate.getDate() + 30);
                ebook.returnDate = returnDate.toISOString().split('T')[0];
                
                saveData(data);
                loadRequests();
                showToast('Request approved and book issued!', 'success');
            } else {
                showToast('Book is not available for issuing!', 'error');
            }
        };
        
        const rejectRequest = (requestId) => {
            const data = getStoredData();
            const request = data.requests.find(r => r.id === requestId);
            
            request.status = 'revoked';
            request.responseDate = new Date().toISOString().split('T')[0];
            
            saveData(data);
            loadRequests();
            showToast('Request rejected!', 'success');
        };
        
        const exportRequests = () => {
            showToast('Exporting requests to CSV...', 'success');
            // Simulate CSV export
            setTimeout(() => {
                showToast('CSV export completed!', 'success');
            }, 2000);
        };
        
        onMounted(() => {
            loadRequests();
        });
        
        return {
            requests,
            approveRequest,
            rejectRequest,
            exportRequests,
            formatDate
        };
    }
};

const Reports = {
    template: `
        <div>
            <h2 class="mb-4">Reports & Analytics</h2>
            
            <div class="row">
                <div class="col-lg-6 mb-4">
                    <div class="chart-container">
                        <h5>Issues by Section</h5>
                        <canvas ref="sectionChart"></canvas>
                    </div>
                </div>
                <div class="col-lg-6 mb-4">
                    <div class="chart-container">
                        <h5>Monthly Active Users</h5>
                        <canvas ref="monthlyChart"></canvas>
                    </div>
                </div>
                <div class="col-lg-6 mb-4">
                    <div class="chart-container">
                        <h5>Feedback Scores by Section</h5>
                        <canvas ref="feedbackChart"></canvas>
                    </div>
                </div>
                <div class="col-lg-6 mb-4">
                    <div class="chart-container">
                        <h5>Request Status Distribution</h5>
                        <canvas ref="requestChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const sectionChart = ref(null);
        const monthlyChart = ref(null);
        const feedbackChart = ref(null);
        const requestChart = ref(null);
        
        const createCharts = () => {
            const data = getStoredData();
            const stats = data.statistics;
            
            nextTick(() => {
                if (typeof Chart === 'undefined') return;
                
                // Section Issues Chart
                if (sectionChart.value) {
                    new Chart(sectionChart.value, {
                        type: 'bar',
                        data: {
                            labels: Object.keys(stats.sectionStats),
                            datasets: [{
                                label: 'Issues',
                                data: Object.values(stats.sectionStats),
                                backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5']
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false
                        }
                    });
                }
                
                // Monthly Users Chart
                if (monthlyChart.value) {
                    new Chart(monthlyChart.value, {
                        type: 'line',
                        data: {
                            labels: Object.keys(stats.monthlyStats),
                            datasets: [{
                                label: 'Active Users',
                                data: Object.values(stats.monthlyStats),
                                borderColor: '#1FB8CD',
                                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                                fill: true,
                                tension: 0.4
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false
                        }
                    });
                }
                
                // Feedback Scores Chart
                if (feedbackChart.value) {
                    new Chart(feedbackChart.value, {
                        type: 'pie',
                        data: {
                            labels: Object.keys(stats.feedbackScores),
                            datasets: [{
                                data: Object.values(stats.feedbackScores),
                                backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5']
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false
                        }
                    });
                }
                
                // Request Status Chart
                if (requestChart.value) {
                    const statusCounts = data.requests.reduce((acc, req) => {
                        acc[req.status] = (acc[req.status] || 0) + 1;
                        return acc;
                    }, {});
                    
                    new Chart(requestChart.value, {
                        type: 'doughnut',
                        data: {
                            labels: Object.keys(statusCounts),
                            datasets: [{
                                data: Object.values(statusCounts),
                                backgroundColor: ['#5D878F', '#DB4545', '#D2BA4C']
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false
                        }
                    });
                }
            });
        };
        
        onMounted(() => {
            createCharts();
        });
        
        return {
            sectionChart,
            monthlyChart,
            feedbackChart,
            requestChart
        };
    }
};

const UserDashboard = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>My Dashboard</h2>
                <div class="d-flex gap-2">
                    <button class="btn btn-outline-primary" @click="goToBrowse">
                        <i class="bi bi-search me-2"></i>Browse Books
                    </button>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-8">
                    <div class="card mb-4">
                        <div class="card-header">
                            <h5 class="mb-0">Currently Issued Books</h5>
                        </div>
                        <div class="card-body">
                            <div v-if="issuedBooks.length === 0" class="text-center py-4">
                                <i class="bi bi-book display-4 text-muted"></i>
                                <p class="text-muted mt-2">No books currently issued</p>
                            </div>
                            <div v-else>
                                <div class="row">
                                    <div class="col-md-6" v-for="book in issuedBooks" :key="book.id">
                                        <div class="book-card mb-3">
                                            <div class="book-card-header">
                                                <h6 class="mb-0">{{ book.title }}</h6>
                                            </div>
                                            <div class="book-card-body">
                                                <p class="book-author">by {{ book.author }}</p>
                                                <p class="small text-muted">Return by: {{ formatDate(book.returnDate) }}</p>
                                                <div class="d-flex gap-2">
                                                    <button class="btn btn-sm btn-outline-danger" @click="returnBook(book.id)">
                                                        Return Book
                                                    </button>
                                                    <button class="btn btn-sm btn-outline-primary" @click="showFeedbackModal(book)">
                                                        Rate Book
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div v-if="issuedBooks.length >= 5" class="alert alert-warning">
                                    <i class="bi bi-exclamation-triangle me-2"></i>
                                    You have reached the maximum limit of 5 books. Return some books to request more.
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h5 class="mb-0">Request History</h5>
                        </div>
                        <div class="card-body">
                            <div v-if="userRequests.length === 0" class="text-center py-4">
                                <i class="bi bi-clock-history display-4 text-muted"></i>
                                <p class="text-muted mt-2">No request history</p>
                            </div>
                            <div v-else class="table-responsive">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>Book</th>
                                            <th>Request Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="request in userRequests" :key="request.id">
                                            <td>{{ request.ebookTitle }}</td>
                                            <td>{{ formatDate(request.requestDate) }}</td>
                                            <td>
                                                <span class="status-badge" :class="'status-' + request.status">
                                                    {{ request.status }}
                                                </span>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="col-md-4">
                    <div class="card mb-4">
                        <div class="card-header">
                            <h6 class="mb-0">Quick Stats</h6>
                        </div>
                        <div class="card-body">
                            <div class="d-flex justify-content-between mb-2">
                                <span>Books Issued:</span>
                                <strong>{{ issuedBooks.length }}/5</strong>
                            </div>
                            <div class="progress mb-3">
                                <div class="progress-bar" :style="{ width: (issuedBooks.length / 5) * 100 + '%' }"></div>
                            </div>
                            <div class="d-flex justify-content-between mb-2">
                                <span>Pending Requests:</span>
                                <strong>{{ pendingRequests }}</strong>
                            </div>
                            <div class="d-flex justify-content-between">
                                <span>Total Requests:</span>
                                <strong>{{ userRequests.length }}</strong>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">Profile</h6>
                        </div>
                        <div class="card-body">
                            <div class="text-center mb-3">
                                <i class="bi bi-person-circle display-4 text-muted"></i>
                                <h6 class="mt-2">{{ currentUser.name }}</h6>
                                <p class="text-muted small">{{ currentUser.email }}</p>
                            </div>
                            <button class="btn btn-outline-primary btn-sm w-100" @click="showProfileModal">
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Feedback Modal -->
            <div v-if="showFeedbackModalFlag" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Rate Book</h5>
                            <button type="button" class="btn-close" @click="closeFeedbackModal"></button>
                        </div>
                        <form @submit.prevent="submitFeedback">
                            <div class="modal-body">
                                <h6>{{ feedbackForm.bookTitle }}</h6>
                                <div class="mb-3">
                                    <label class="form-label">Rating</label>
                                    <div class="rating-stars">
                                        <span 
                                            v-for="i in 5" 
                                            :key="i"
                                            class="star"
                                            :class="{ active: i <= feedbackForm.rating }"
                                            @click="feedbackForm.rating = i"
                                            style="cursor: pointer; color: #ffc107; font-size: 1.5rem; margin-right: 5px;"
                                        >★</span>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Comment (Optional)</label>
                                    <textarea class="form-control" v-model="feedbackForm.comment" rows="3"></textarea>
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" @click="closeFeedbackModal">Cancel</button>
                                <button type="submit" class="btn btn-primary">Submit Rating</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            
            <!-- Profile Modal -->
            <div v-if="showProfileModalFlag" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Edit Profile</h5>
                            <button type="button" class="btn-close" @click="closeProfileModal"></button>
                        </div>
                        <form @submit.prevent="updateProfile">
                            <div class="modal-body">
                                <div class="mb-3">
                                    <label class="form-label">Name</label>
                                    <input type="text" class="form-control" v-model="profileForm.name" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Email</label>
                                    <input type="email" class="form-control" v-model="profileForm.email" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">New Password (leave blank to keep current)</label>
                                    <input type="password" class="form-control" v-model="profileForm.password">
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" @click="closeProfileModal">Cancel</button>
                                <button type="submit" class="btn btn-primary">Update Profile</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const currentUser = getCurrentUser();
        const issuedBooks = ref([]);
        const userRequests = ref([]);
        const showFeedbackModalFlag = ref(false);
        const showProfileModalFlag = ref(false);
        const feedbackForm = ref({
            bookId: null,
            bookTitle: '',
            rating: 0,
            comment: ''
        });
        const profileForm = ref({
            name: currentUser.name,
            email: currentUser.email,
            password: ''
        });
        
        const { showToast } = Vue.inject('auth');
        const router = Vue.inject('router');
        
        const pendingRequests = computed(() => {
            return userRequests.value.filter(r => r.status === 'pending').length;
        });
        
        const loadUserData = () => {
            const data = getStoredData();
            issuedBooks.value = data.ebooks.filter(book => book.issuedTo === currentUser.id);
            userRequests.value = data.requests.filter(req => req.userId === currentUser.id);
        };
        
        const returnBook = (bookId) => {
            if (confirm('Are you sure you want to return this book?')) {
                const data = getStoredData();
                const book = data.ebooks.find(b => b.id === bookId);
                
                book.available = true;
                book.issuedTo = null;
                book.dateIssued = null;
                book.returnDate = null;
                
                saveData(data);
                loadUserData();
                showToast('Book returned successfully!', 'success');
            }
        };
        
        const showFeedbackModal = (book) => {
            feedbackForm.value = {
                bookId: book.id,
                bookTitle: book.title,
                rating: 0,
                comment: ''
            };
            showFeedbackModalFlag.value = true;
        };
        
        const closeFeedbackModal = () => {
            showFeedbackModalFlag.value = false;
        };
        
        const submitFeedback = () => {
            if (feedbackForm.value.rating === 0) {
                showToast('Please select a rating!', 'error');
                return;
            }
            
            const data = getStoredData();
            const newFeedback = {
                id: Math.max(...(data.feedback.map(f => f.id) || [0])) + 1,
                userId: currentUser.id,
                ebookId: feedbackForm.value.bookId,
                rating: feedbackForm.value.rating,
                comment: feedbackForm.value.comment,
                date: new Date().toISOString().split('T')[0]
            };
            
            data.feedback.push(newFeedback);
            
            // Update book rating
            const book = data.ebooks.find(b => b.id === feedbackForm.value.bookId);
            const bookFeedbacks = data.feedback.filter(f => f.ebookId === feedbackForm.value.bookId);
            const avgRating = bookFeedbacks.reduce((sum, f) => sum + f.rating, 0) / bookFeedbacks.length;
            
            book.rating = parseFloat(avgRating.toFixed(1));
            book.totalRatings = bookFeedbacks.length;
            
            saveData(data);
            closeFeedbackModal();
            showToast('Thank you for your feedback!', 'success');
        };
        
        const showProfileModal = () => {
            showProfileModalFlag.value = true;
        };
        
        const closeProfileModal = () => {
            showProfileModalFlag.value = false;
        };
        
        const updateProfile = () => {
            const data = getStoredData();
            const user = data.users.find(u => u.id === currentUser.id);
            
            user.name = profileForm.value.name;
            user.email = profileForm.value.email;
            
            if (profileForm.value.password) {
                user.password = profileForm.value.password;
            }
            
            saveData(data);
            localStorage.setItem('lms_current_user', JSON.stringify(user));
            
            closeProfileModal();
            showToast('Profile updated successfully!', 'success');
        };
        
        const goToBrowse = () => {
            router.push('/browse-books');
        };
        
        onMounted(() => {
            loadUserData();
        });
        
        return {
            currentUser,
            issuedBooks,
            userRequests,
            pendingRequests,
            showFeedbackModalFlag,
            showProfileModalFlag,
            feedbackForm,
            profileForm,
            returnBook,
            showFeedbackModal,
            closeFeedbackModal,
            submitFeedback,
            showProfileModal,
            closeProfileModal,
            updateProfile,
            goToBrowse,
            formatDate
        };
    }
};

const BrowseBooks = {
    template: `
        <div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>Browse Books</h2>
                <button class="btn btn-outline-secondary" @click="goToDashboard">
                    <i class="bi bi-arrow-left me-2"></i>Back to Dashboard
                </button>
            </div>
            
            <div class="search-filters">
                <div class="row">
                    <div class="col-md-4">
                        <input 
                            type="text" 
                            class="form-control" 
                            placeholder="Search books..." 
                            v-model="searchQuery"
                        >
                    </div>
                    <div class="col-md-4">
                        <select class="form-select" v-model="filterSection">
                            <option value="">All Sections</option>
                            <option v-for="section in sections" :key="section.id" :value="section.id">
                                {{ section.name }}
                            </option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <select class="form-select" v-model="filterAvailability">
                            <option value="">All Books</option>
                            <option value="available">Available Only</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div class="book-grid">
                <div class="book-card" v-for="book in filteredBooks" :key="book.id">
                    <div class="book-card-header">
                        <h6 class="book-title">{{ book.title }}</h6>
                    </div>
                    <div class="book-card-body">
                        <p class="book-author">by {{ book.author }}</p>
                        <p class="small text-muted mb-2">{{ book.sectionName }}</p>
                        <div class="book-rating mb-3">
                            <span class="stars">{{ generateStars(book.rating) }}</span>
                            <small class="text-muted ms-2">{{ book.rating }} ({{ book.totalRatings }} reviews)</small>
                        </div>
                        <p class="small text-muted mb-3">{{ book.contentPreview.substring(0, 100) }}...</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="status-badge" :class="book.available ? 'status-available' : 'status-issued'">
                                {{ book.available ? 'Available' : 'Issued' }}
                            </span>
                            <button 
                                class="btn btn-sm btn-primary" 
                                :disabled="!book.available || hasMaxBooks || hasAlreadyRequested(book.id)"
                                @click="requestBook(book.id)"
                            >
                                <span v-if="hasAlreadyRequested(book.id)">Already Requested</span>
                                <span v-else-if="!book.available">Not Available</span>
                                <span v-else-if="hasMaxBooks">Max Limit Reached</span>
                                <span v-else>Request Book</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div v-if="filteredBooks.length === 0" class="text-center py-5">
                <i class="bi bi-search display-4 text-muted"></i>
                <p class="text-muted mt-3">No books found matching your criteria</p>
            </div>
        </div>
    `,
    setup() {
        const currentUser = getCurrentUser();
        const books = ref([]);
        const sections = ref([]);
        const userRequests = ref([]);
        const issuedBooks = ref([]);
        const searchQuery = ref('');
        const filterSection = ref('');
        const filterAvailability = ref('');
        
        const { showToast } = Vue.inject('auth');
        const router = Vue.inject('router');
        
        const filteredBooks = computed(() => {
            let filtered = books.value;
            
            if (searchQuery.value) {
                filtered = filtered.filter(book => 
                    book.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                    book.author.toLowerCase().includes(searchQuery.value.toLowerCase())
                );
            }
            
            if (filterSection.value) {
                filtered = filtered.filter(book => book.sectionId == filterSection.value);
            }
            
            if (filterAvailability.value === 'available') {
                filtered = filtered.filter(book => book.available);
            }
            
            return filtered;
        });
        
        const hasMaxBooks = computed(() => {
            return issuedBooks.value.length >= 5;
        });
        
        const hasAlreadyRequested = (bookId) => {
            return userRequests.value.some(req => 
                req.ebookId === bookId && req.status === 'pending'
            );
        };
        
        const loadData = () => {
            const data = getStoredData();
            books.value = data.ebooks;
            sections.value = data.sections;
            userRequests.value = data.requests.filter(req => req.userId === currentUser.id);
            issuedBooks.value = data.ebooks.filter(book => book.issuedTo === currentUser.id);
        };
        
        const requestBook = (bookId) => {
            const data = getStoredData();
            const book = data.ebooks.find(b => b.id === bookId);
            
            const newRequest = {
                id: Math.max(...(data.requests.map(r => r.id) || [0])) + 1,
                userId: currentUser.id,
                userName: currentUser.name,
                ebookId: bookId,
                ebookTitle: book.title,
                status: 'pending',
                requestDate: new Date().toISOString().split('T')[0],
                responseDate: null
            };
            
            data.requests.push(newRequest);
            saveData(data);
            loadData();
            
            showToast('Book request submitted successfully!', 'success');
        };
        
        const goToDashboard = () => {
            router.push('/user-dashboard');
        };
        
        onMounted(() => {
            loadData();
        });
        
        return {
            books,
            sections,
            searchQuery,
            filterSection,
            filterAvailability,
            filteredBooks,
            hasMaxBooks,
            hasAlreadyRequested,
            requestBook,
            goToDashboard,
            generateStars
        };
    }
};

// Router configuration
const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    { path: '/librarian-dashboard', component: LibrarianDashboard, meta: { requiresAuth: true, role: 'librarian' } },
    { path: '/manage-sections', component: ManageSections, meta: { requiresAuth: true, role: 'librarian' } },
    { path: '/manage-ebooks', component: ManageEbooks, meta: { requiresAuth: true, role: 'librarian' } },
    { path: '/user-requests', component: UserRequests, meta: { requiresAuth: true, role: 'librarian' } },
    { path: '/reports', component: Reports, meta: { requiresAuth: true, role: 'librarian' } },
    { path: '/user-dashboard', component: UserDashboard, meta: { requiresAuth: true, role: 'user' } },
    { path: '/browse-books', component: BrowseBooks, meta: { requiresAuth: true, role: 'user' } }
];

const router = createRouter({
    history: createWebHashHistory(),
    routes
});

// Navigation guards
router.beforeEach((to, from, next) => {
    const currentUser = getCurrentUser();
    
    if (to.meta.requiresAuth) {
        if (!currentUser) {
            next('/login');
        } else if (to.meta.role && currentUser.role !== to.meta.role) {
            // Redirect to appropriate dashboard
            if (currentUser.role === 'librarian') {
                next('/librarian-dashboard');
            } else {
                next('/user-dashboard');
            }
        } else {
            next();
        }
    } else {
        if (currentUser) {
            // If already authenticated, redirect to dashboard
            if (currentUser.role === 'librarian') {
                next('/librarian-dashboard');
            } else {
                next('/user-dashboard');
            }
        } else {
            next();
        }
    }
});

// Main Vue application
const app = createApp({
    setup() {
        const currentUser = ref(getCurrentUser());
        const sidebarOpen = ref(true);
        const loading = ref(false);
        const toast = ref({
            show: false,
            message: '',
            type: 'success'
        });
        
        const route = Vue.inject('route');
        
        const isAuthenticated = computed(() => !!currentUser.value);
        
        const login = (user) => {
            currentUser.value = user;
            localStorage.setItem('lms_current_user', JSON.stringify(user));
        };
        
        const logout = () => {
            currentUser.value = null;
            localStorage.removeItem('lms_current_user');
            router.push('/login');
        };
        
        const toggleSidebar = () => {
            sidebarOpen.value = !sidebarOpen.value;
        };
        
        const navigateTo = (path) => {
            router.push(path);
        };
        
        const goHome = () => {
            if (currentUser.value?.role === 'librarian') {
                router.push('/librarian-dashboard');
            } else {
                router.push('/user-dashboard');
            }
        };
        
        const showToast = (message, type = 'success') => {
            toast.value = {
                show: true,
                message,
                type
            };
            
            setTimeout(() => {
                toast.value.show = false;
            }, 5000);
        };
        
        const hideToast = () => {
            toast.value.show = false;
        };
        
        // Provide global functions
        const auth = {
            login,
            logout,
            showToast
        };
        
        app.provide('auth', auth);
        app.provide('router', router);
        app.provide('route', route);
        
        return {
            currentUser,
            isAuthenticated,
            sidebarOpen,
            loading,
            toast,
            login,
            logout,
            toggleSidebar,
            navigateTo,
            goHome,
            showToast,
            hideToast,
            $route: router.currentRoute
        };
    }
});

// Use router
app.use(router);

// Mount the application
app.mount('#app');