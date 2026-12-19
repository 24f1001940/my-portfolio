const { createApp } = Vue;

createApp({
  data() {
    return {
      // App State
      currentView: 'login',
      currentUser: null,
      adminView: 'dashboard',
      userView: 'dashboard',
      loading: false,
      sidebarCollapsed: false,

      // Forms
      loginForm: {
        username: '',
        password: '',
        rememberMe: false
      },
      registerForm: {
        fullName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        licensePlate: '',
        vehicleType: '',
        vehicleColor: '',
        makeModel: ''
      },
      lotForm: {
        name: '',
        address: '',
        totalSpots: '',
        pricePerHour: '',
        description: '',
        amenitiesText: ''
      },
      bookingForm: {
        duration: 2
      },

      // Modals
      showAddLotModal: false,
      showBookingModal: false,
      editingLot: null,
      selectedLot: null,

      // Toast Notifications
      toasts: [],
      toastCounter: 0,

      // Sample Data
      parkingLots: [
        {
          id: 1,
          name: "Downtown Plaza",
          address: "123 Main St, Downtown",
          totalSpots: 50,
          availableSpots: 12,
          pricePerHour: 5.0,
          description: "Premium parking in the heart of downtown",
          amenities: ["Covered", "Security", "EV Charging"],
          spots: [
            {id: 1, number: "A1", status: "available", type: "regular"},
            {id: 2, number: "A2", status: "occupied", type: "regular", occupiedBy: "john_doe", startTime: "2025-07-31T08:30:00"},
            {id: 3, number: "A3", status: "available", type: "regular"},
            {id: 4, number: "A4", status: "reserved", type: "regular", reservedBy: "jane_smith", reservedUntil: "2025-07-31T15:00:00"},
            {id: 5, number: "A5", status: "occupied", type: "regular", occupiedBy: "mike_wilson", startTime: "2025-07-31T09:15:00"}
          ]
        },
        {
          id: 2,
          name: "Shopping Mall West",
          address: "456 Commerce Blvd",
          totalSpots: 100,
          availableSpots: 45,
          pricePerHour: 3.0,
          description: "Convenient mall parking with easy access",
          amenities: ["Covered", "24/7 Access"],
          spots: []
        },
        {
          id: 3,
          name: "Business District",
          address: "789 Corporate Ave",
          totalSpots: 75,
          availableSpots: 23,
          pricePerHour: 4.5,
          description: "Professional parking for business travelers",
          amenities: ["Valet Service", "Security", "EV Charging"],
          spots: []
        },
        {
          id: 4,
          name: "Airport Terminal",
          address: "Airport Rd, Terminal 1",
          totalSpots: 200,
          availableSpots: 67,
          pricePerHour: 8.0,
          description: "Long-term and short-term airport parking",
          amenities: ["Shuttle Service", "Security", "Covered"],
          spots: []
        },
        {
          id: 5,
          name: "University Campus",
          address: "100 College St",
          totalSpots: 80,
          availableSpots: 15,
          pricePerHour: 2.5,
          description: "Student and visitor parking",
          amenities: ["Student Discount", "24/7 Access"],
          spots: []
        }
      ],

      users: [
        {
          id: 1,
          username: "john_doe",
          email: "john@example.com",
          fullName: "John Doe",
          phone: "+1-555-0123",
          vehicleInfo: {
            licensePlate: "ABC-123",
            type: "Sedan",
            color: "Blue",
            make: "Toyota",
            model: "Camry"
          },
          registrationDate: "2025-01-15",
          isActive: true,
          currentlyParked: true,
          totalParkingSessions: 45,
          totalSpent: 234.50,
          role: 'user',
          password: 'password123'
        },
        {
          id: 2,
          username: "jane_smith",
          email: "jane@example.com",
          fullName: "Jane Smith",
          phone: "+1-555-0124",
          vehicleInfo: {
            licensePlate: "XYZ-789",
            type: "SUV",
            color: "Red",
            make: "Honda",
            model: "CR-V"
          },
          registrationDate: "2025-02-10",
          isActive: true,
          currentlyParked: false,
          totalParkingSessions: 32,
          totalSpent: 189.75,
          role: 'user',
          password: 'password123'
        },
        {
          id: 3,
          username: "mike_wilson",
          email: "mike@example.com",
          fullName: "Mike Wilson",
          phone: "+1-555-0125",
          vehicleInfo: {
            licensePlate: "DEF-456",
            type: "Truck",
            color: "Black",
            make: "Ford",
            model: "F-150"
          },
          registrationDate: "2025-01-28",
          isActive: true,
          currentlyParked: true,
          totalParkingSessions: 28,
          totalSpent: 156.25,
          role: 'user',
          password: 'password123'
        },
        {
          id: 4,
          username: "sarah_johnson",
          email: "sarah@example.com",
          fullName: "Sarah Johnson",
          phone: "+1-555-0126",
          vehicleInfo: {
            licensePlate: "GHI-012",
            type: "Compact",
            color: "White",
            make: "Nissan",
            model: "Altima"
          },
          registrationDate: "2025-03-05",
          isActive: true,
          currentlyParked: false,
          totalParkingSessions: 18,
          totalSpent: 87.50,
          role: 'user',
          password: 'password123'
        }
      ],

      reservations: [
        {
          id: 1,
          userId: 1,
          username: "john_doe",
          lotId: 1,
          lotName: "Downtown Plaza",
          spotNumber: "A2",
          startTime: "2025-07-31T08:30:00",
          endTime: null,
          plannedDuration: 4,
          status: "active",
          pricePerHour: 5.0,
          totalCost: null,
          paymentStatus: "pending"
        },
        {
          id: 2,
          userId: 2,
          username: "jane_smith",
          lotId: 1,
          lotName: "Downtown Plaza",
          spotNumber: "A4",
          startTime: "2025-07-31T10:00:00",
          endTime: null,
          plannedDuration: 5,
          status: "reserved",
          pricePerHour: 5.0,
          totalCost: 25.0,
          paymentStatus: "paid"
        },
        {
          id: 3,
          userId: 3,
          username: "mike_wilson",
          lotId: 1,
          lotName: "Downtown Plaza",
          spotNumber: "A5",
          startTime: "2025-07-31T09:15:00",
          endTime: null,
          plannedDuration: 6,
          status: "active",
          pricePerHour: 5.0,
          totalCost: null,
          paymentStatus: "pending"
        }
      ],

      parkingHistory: [
        {
          id: 1,
          userId: 1,
          username: "john_doe",
          lotId: 2,
          lotName: "Shopping Mall West",
          spotNumber: "B12",
          startTime: "2025-07-30T14:30:00",
          endTime: "2025-07-30T18:45:00",
          duration: 4.25,
          pricePerHour: 3.0,
          totalCost: 12.75,
          paymentStatus: "paid"
        },
        {
          id: 2,
          userId: 2,
          username: "jane_smith",
          lotId: 3,
          lotName: "Business District",
          spotNumber: "C05",
          startTime: "2025-07-29T09:00:00",
          endTime: "2025-07-29T17:30:00",
          duration: 8.5,
          pricePerHour: 4.5,
          totalCost: 38.25,
          paymentStatus: "paid"
        },
        {
          id: 3,
          userId: 3,
          username: "mike_wilson",
          lotId: 4,
          lotName: "Airport Terminal",
          spotNumber: "D101",
          startTime: "2025-07-28T06:00:00",
          endTime: "2025-07-28T22:30:00",
          duration: 16.5,
          pricePerHour: 8.0,
          totalCost: 132.0,
          paymentStatus: "paid"
        }
      ],

      revenueData: {
        daily: [
          {date: "2025-07-25", revenue: 245.50, transactions: 12},
          {date: "2025-07-26", revenue: 189.75, transactions: 9},
          {date: "2025-07-27", revenue: 312.25, transactions: 15},
          {date: "2025-07-28", revenue: 278.00, transactions: 11},
          {date: "2025-07-29", revenue: 345.75, transactions: 18},
          {date: "2025-07-30", revenue: 298.50, transactions: 14},
          {date: "2025-07-31", revenue: 156.25, transactions: 8}
        ],
        monthly: [
          {month: "Jan 2025", revenue: 8750.25},
          {month: "Feb 2025", revenue: 7892.50},
          {month: "Mar 2025", revenue: 9245.75},
          {month: "Apr 2025", revenue: 8567.00},
          {month: "May 2025", revenue: 9876.25},
          {month: "Jun 2025", revenue: 10234.50},
          {month: "Jul 2025", revenue: 2125.75}
        ]
      },

      admin: {
        username: "admin",
        password: "admin123",
        email: "admin@parkingapp.com",
        fullName: "System Administrator",
        role: "admin"
      }
    };
  },

  computed: {
    analytics() {
      const totalSpots = this.parkingLots.reduce((sum, lot) => sum + lot.totalSpots, 0);
      const availableSpots = this.parkingLots.reduce((sum, lot) => sum + lot.availableSpots, 0);
      const occupiedSpots = totalSpots - availableSpots;
      
      return {
        totalLots: this.parkingLots.length,
        totalSpots: totalSpots,
        occupiedSpots: occupiedSpots,
        availableSpots: availableSpots,
        revenueToday: 156.25,
        activeUsers: this.users.filter(u => u.currentlyParked).length,
        totalUsers: this.users.length,
        averageSessionDuration: 5.2,
        peakHours: ["09:00", "12:00", "15:00", "18:00"],
        mostPopularLot: "Downtown Plaza",
        occupancyRate: Math.round((occupiedSpots / totalSpots) * 100)
      };
    },

    userReservations() {
      if (!this.currentUser) return [];
      return this.reservations.filter(r => r.userId === this.currentUser.id);
    },

    userHistory() {
      if (!this.currentUser) return [];
      return this.parkingHistory.filter(h => h.userId === this.currentUser.id);
    }
  },

  mounted() {
    this.initializeCharts();
  },

  methods: {
    // Authentication
    login() {
      this.loading = true;
      
      setTimeout(() => {
        // Check admin credentials
        if (this.loginForm.username === this.admin.username && 
            this.loginForm.password === this.admin.password) {
          this.currentUser = { ...this.admin };
          this.showToast('success', 'Welcome Admin!', 'Successfully logged in as administrator');
        } else {
          // Check user credentials
          const user = this.users.find(u => 
            u.username === this.loginForm.username && 
            u.password === this.loginForm.password
          );
          
          if (user) {
            this.currentUser = { ...user };
            this.showToast('success', 'Welcome!', `Successfully logged in as ${user.fullName}`);
          } else {
            this.showToast('error', 'Login Failed', 'Invalid username or password');
            this.loading = false;
            return;
          }
        }
        
        this.currentView = 'dashboard';
        this.resetLoginForm();
        this.loading = false;
      }, 1000);
    },

    register() {
      this.loading = true;
      
      setTimeout(() => {
        // Validate passwords match
        if (this.registerForm.password !== this.registerForm.confirmPassword) {
          this.showToast('error', 'Registration Failed', 'Passwords do not match');
          this.loading = false;
          return;
        }

        // Check if username already exists
        if (this.users.find(u => u.username === this.registerForm.username)) {
          this.showToast('error', 'Registration Failed', 'Username already exists');
          this.loading = false;
          return;
        }

        // Create new user
        const newUser = {
          id: this.users.length + 1,
          username: this.registerForm.username,
          email: this.registerForm.email,
          fullName: this.registerForm.fullName,
          phone: this.registerForm.phone,
          vehicleInfo: {
            licensePlate: this.registerForm.licensePlate,
            type: this.registerForm.vehicleType,
            color: this.registerForm.vehicleColor,
            make: this.registerForm.makeModel.split(' ')[0] || '',
            model: this.registerForm.makeModel.split(' ').slice(1).join(' ') || ''
          },
          registrationDate: new Date().toISOString().split('T')[0],
          isActive: true,
          currentlyParked: false,
          totalParkingSessions: 0,
          totalSpent: 0,
          role: 'user',
          password: this.registerForm.password
        };

        this.users.push(newUser);
        this.showToast('success', 'Registration Successful!', 'Your account has been created. You can now log in.');
        this.currentView = 'login';
        this.resetRegisterForm();
        this.loading = false;
      }, 1500);
    },

    logout() {
      this.currentUser = null;
      this.currentView = 'login';
      this.adminView = 'dashboard';
      this.userView = 'dashboard';
      this.showToast('info', 'Logged Out', 'You have been successfully logged out');
    },

    // Parking Lot Management
    saveLot() {
      if (this.editingLot) {
        // Update existing lot
        const index = this.parkingLots.findIndex(l => l.id === this.editingLot.id);
        if (index !== -1) {
          this.parkingLots[index] = {
            ...this.parkingLots[index],
            name: this.lotForm.name,
            address: this.lotForm.address,
            totalSpots: parseInt(this.lotForm.totalSpots),
            pricePerHour: parseFloat(this.lotForm.pricePerHour),
            description: this.lotForm.description,
            amenities: this.lotForm.amenitiesText.split(',').map(a => a.trim()).filter(a => a)
          };
          this.showToast('success', 'Lot Updated', 'Parking lot has been successfully updated');
        }
      } else {
        // Create new lot
        const newLot = {
          id: Math.max(...this.parkingLots.map(l => l.id)) + 1,
          name: this.lotForm.name,
          address: this.lotForm.address,
          totalSpots: parseInt(this.lotForm.totalSpots),
          availableSpots: parseInt(this.lotForm.totalSpots), // All spots available initially
          pricePerHour: parseFloat(this.lotForm.pricePerHour),
          description: this.lotForm.description,
          amenities: this.lotForm.amenitiesText.split(',').map(a => a.trim()).filter(a => a),
          spots: this.generateParkingSpots(parseInt(this.lotForm.totalSpots))
        };
        
        this.parkingLots.push(newLot);
        this.showToast('success', 'Lot Created', 'New parking lot has been successfully created');
      }
      
      this.closeAddLotModal();
    },

    editLot(lot) {
      this.editingLot = lot;
      this.lotForm = {
        name: lot.name,
        address: lot.address,
        totalSpots: lot.totalSpots.toString(),
        pricePerHour: lot.pricePerHour.toString(),
        description: lot.description,
        amenitiesText: lot.amenities.join(', ')
      };
      this.showAddLotModal = true;
    },

    deleteLot(lotId) {
      if (confirm('Are you sure you want to delete this parking lot?')) {
        const index = this.parkingLots.findIndex(l => l.id === lotId);
        if (index !== -1) {
          this.parkingLots.splice(index, 1);
          this.showToast('success', 'Lot Deleted', 'Parking lot has been successfully deleted');
        }
      }
    },

    generateParkingSpots(totalSpots) {
      const spots = [];
      const sections = ['A', 'B', 'C', 'D'];
      let spotNumber = 1;
      
      for (let i = 0; i < totalSpots; i++) {
        const section = sections[Math.floor(i / Math.ceil(totalSpots / sections.length))];
        spots.push({
          id: i + 1,
          number: `${section}${spotNumber}`,
          status: 'available',
          type: 'regular'
        });
        
        spotNumber++;
        if (spotNumber > Math.ceil(totalSpots / sections.length)) {
          spotNumber = 1;
        }
      }
      
      return spots;
    },

    // Booking Management
    bookParking(lot) {
      if (!this.currentUser || this.currentUser.role !== 'user') {
        this.showToast('error', 'Access Denied', 'Please log in as a user to book parking');
        return;
      }
      
      this.selectedLot = lot;
      this.showBookingModal = true;
    },

    confirmBooking() {
      this.loading = true;
      
      setTimeout(() => {
        // Find first available spot
        const availableSpot = this.getNextAvailableSpot(this.selectedLot);
        
        if (!availableSpot) {
          this.showToast('error', 'Booking Failed', 'No available spots in this lot');
          this.loading = false;
          return;
        }

        // Create reservation
        const newReservation = {
          id: Math.max(...this.reservations.map(r => r.id)) + 1,
          userId: this.currentUser.id,
          username: this.currentUser.username,
          lotId: this.selectedLot.id,
          lotName: this.selectedLot.name,
          spotNumber: availableSpot,
          startTime: new Date().toISOString(),
          endTime: null,
          plannedDuration: parseInt(this.bookingForm.duration),
          status: "reserved",
          pricePerHour: this.selectedLot.pricePerHour,
          totalCost: this.selectedLot.pricePerHour * parseInt(this.bookingForm.duration),
          paymentStatus: "paid"
        };

        this.reservations.push(newReservation);
        
        // Update lot availability
        this.selectedLot.availableSpots--;
        
        // Update user parking status
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
          this.users[userIndex].currentlyParked = true;
        }

        this.showToast('success', 'Booking Confirmed!', `Spot ${availableSpot} reserved at ${this.selectedLot.name}`);
        this.closeBookingModal();
        this.loading = false;
      }, 2000);
    },

    getNextAvailableSpot(lot) {
      if (lot.spots && lot.spots.length > 0) {
        const availableSpot = lot.spots.find(spot => spot.status === 'available');
        return availableSpot ? availableSpot.number : null;
      }
      
      // Generate spot number if spots array is empty
      const occupiedSpots = lot.totalSpots - lot.availableSpots;
      const sections = ['A', 'B', 'C', 'D'];
      const sectionIndex = Math.floor(occupiedSpots / Math.ceil(lot.totalSpots / sections.length));
      const spotInSection = (occupiedSpots % Math.ceil(lot.totalSpots / sections.length)) + 1;
      
      return `${sections[sectionIndex]}${spotInSection}`;
    },

    checkIn(reservation) {
      const index = this.reservations.findIndex(r => r.id === reservation.id);
      if (index !== -1) {
        this.reservations[index].status = 'active';
        this.reservations[index].startTime = new Date().toISOString();
        this.showToast('success', 'Checked In', 'Successfully checked into your parking spot');
      }
    },

    checkOut(reservation) {
      const index = this.reservations.findIndex(r => r.id === reservation.id);
      if (index !== -1) {
        const startTime = new Date(reservation.startTime);
        const endTime = new Date();
        const duration = (endTime - startTime) / (1000 * 60 * 60); // hours
        const totalCost = duration * reservation.pricePerHour;

        // Move to history
        const historyEntry = {
          id: Math.max(...this.parkingHistory.map(h => h.id)) + 1,
          userId: reservation.userId,
          username: reservation.username,
          lotId: reservation.lotId,
          lotName: reservation.lotName,
          spotNumber: reservation.spotNumber,
          startTime: reservation.startTime,
          endTime: endTime.toISOString(),
          duration: Math.round(duration * 100) / 100,
          pricePerHour: reservation.pricePerHour,
          totalCost: Math.round(totalCost * 100) / 100,
          paymentStatus: 'paid'
        };

        this.parkingHistory.push(historyEntry);
        
        // Remove from reservations
        this.reservations.splice(index, 1);
        
        // Update lot availability
        const lot = this.parkingLots.find(l => l.id === reservation.lotId);
        if (lot) {
          lot.availableSpots++;
        }
        
        // Update user status
        const userIndex = this.users.findIndex(u => u.id === reservation.userId);
        if (userIndex !== -1) {
          this.users[userIndex].currentlyParked = false;
          this.users[userIndex].totalParkingSessions++;
          this.users[userIndex].totalSpent += totalCost;
        }

        this.showToast('success', 'Checked Out', `Total cost: $${Math.round(totalCost * 100) / 100}`);
      }
    },

    extendReservation(reservation) {
      const extraHours = parseInt(prompt('How many additional hours?', '2'));
      if (extraHours && extraHours > 0) {
        const index = this.reservations.findIndex(r => r.id === reservation.id);
        if (index !== -1) {
          this.reservations[index].plannedDuration += extraHours;
          this.reservations[index].totalCost += extraHours * reservation.pricePerHour;
          this.showToast('success', 'Reservation Extended', `Added ${extraHours} hours to your reservation`);
        }
      }
    },

    // Export Functions
    exportData() {
      const data = {
        parkingLots: this.parkingLots,
        users: this.users,
        reservations: this.reservations,
        parkingHistory: this.parkingHistory,
        analytics: this.analytics
      };
      
      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], {type: 'application/json'});
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `parking-data-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      this.showToast('success', 'Data Exported', 'All data has been exported successfully');
    },

    exportHistory() {
      const headers = ['Date', 'Lot', 'Spot', 'Duration (hrs)', 'Cost', 'Status'];
      const csvData = [
        headers.join(','),
        ...this.userHistory.map(h => [
          this.formatDate(h.startTime),
          h.lotName,
          h.spotNumber,
          h.duration,
          h.totalCost,
          h.paymentStatus
        ].join(','))
      ].join('\n');
      
      const blob = new Blob([csvData], {type: 'text/csv'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `parking-history-${this.currentUser.username}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      this.showToast('success', 'History Exported', 'Your parking history has been exported');
    },

    // User Management
    viewUserHistory(user) {
      const history = this.parkingHistory.filter(h => h.userId === user.id);
      alert(`${user.fullName} has ${history.length} parking sessions with total spending of $${user.totalSpent}`);
    },

    // Modal Management
    closeAddLotModal() {
      this.showAddLotModal = false;
      this.editingLot = null;
      this.resetLotForm();
    },

    closeBookingModal() {
      this.showBookingModal = false;
      this.selectedLot = null;
      this.bookingForm.duration = 2;
    },

    // Form Resets
    resetLoginForm() {
      this.loginForm = {
        username: '',
        password: '',
        rememberMe: false
      };
    },

    resetRegisterForm() {
      this.registerForm = {
        fullName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        licensePlate: '',
        vehicleType: '',
        vehicleColor: '',
        makeModel: ''
      };
    },

    resetLotForm() {
      this.lotForm = {
        name: '',
        address: '',
        totalSpots: '',
        pricePerHour: '',
        description: '',
        amenitiesText: ''
      };
    },

    // Toast Notifications
    showToast(type, title, message) {
      const iconMap = {
        success: 'fas fa-check-circle text-success',
        error: 'fas fa-exclamation-circle text-danger',
        warning: 'fas fa-exclamation-triangle text-warning',
        info: 'fas fa-info-circle text-info'
      };

      const toast = {
        id: ++this.toastCounter,
        type,
        title,
        message,
        icon: iconMap[type] || iconMap.info
      };

      this.toasts.push(toast);
      
      setTimeout(() => {
        this.removeToast(toast.id);
      }, 5000);
    },

    removeToast(id) {
      const index = this.toasts.findIndex(t => t.id === id);
      if (index !== -1) {
        this.toasts.splice(index, 1);
      }
    },

    // Utility Functions
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString();
    },

    formatDateTime(dateString) {
      return new Date(dateString).toLocaleString();
    },

    // Chart Initialization
    initializeCharts() {
      this.$nextTick(() => {
        this.initRevenueChart();
        this.initOccupancyChart();
        this.initMonthlyRevenueChart();
        this.initPopularLotsChart();
      });
    },

    initRevenueChart() {
      const ctx = document.getElementById('revenueChart');
      if (!ctx) return;

      const chartColors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'];
      
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: this.revenueData.daily.map(d => new Date(d.date).toLocaleDateString()),
          datasets: [{
            label: 'Daily Revenue',
            data: this.revenueData.daily.map(d => d.revenue),
            borderColor: chartColors[0],
            backgroundColor: chartColors[0] + '20',
            borderWidth: 3,
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return '$' + value;
                }
              }
            }
          }
        }
      });
    },

    initOccupancyChart() {
      const ctx = document.getElementById('occupancyChart');
      if (!ctx) return;

      const chartColors = ['#B4413C', '#1FB8CD', '#FFC185'];
      
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Occupied', 'Available', 'Reserved'],
          datasets: [{
            data: [this.analytics.occupiedSpots, this.analytics.availableSpots, 25],
            backgroundColor: chartColors,
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      });
    },

    initMonthlyRevenueChart() {
      const ctx = document.getElementById('monthlyRevenueChart');
      if (!ctx) return;

      const chartColors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C'];
      
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: this.revenueData.monthly.map(d => d.month),
          datasets: [{
            label: 'Monthly Revenue',
            data: this.revenueData.monthly.map(d => d.revenue),
            backgroundColor: chartColors,
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return '$' + value.toLocaleString();
                }
              }
            }
          }
        }
      });
    },

    initPopularLotsChart() {
      const ctx = document.getElementById('popularLotsChart');
      if (!ctx) return;

      const chartColors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'];
      
      new Chart(ctx, {
        type: 'pie',
        data: {
          labels: this.parkingLots.map(lot => lot.name),
          datasets: [{
            data: this.parkingLots.map(lot => lot.totalSpots - lot.availableSpots),
            backgroundColor: chartColors,
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                generateLabels: function(chart) {
                  const data = chart.data;
                  if (data.labels.length && data.datasets.length) {
                    return data.labels.map((label, i) => {
                      const value = data.datasets[0].data[i];
                      return {
                        text: `${label}: ${value}`,
                        fillStyle: data.datasets[0].backgroundColor[i],
                        hidden: false,
                        index: i
                      };
                    });
                  }
                  return [];
                }
              }
            }
          }
        }
      });
    }
  },

  watch: {
    adminView() {
      this.$nextTick(() => {
        this.initializeCharts();
      });
    }
  }
}).mount('#app');