// --- Simulated Data and State ---
// currentUser now stores the user object { username, password, role, doctorName? }
let currentUser = null; 
const mainContent = document.querySelector('main.container');
const mainNav = document.getElementById('mainNav');

// Hardcoded Doctors for the Directory
const doctors = [
    { name: "Dr. Anya Sharma", specialty: "Cardiology", rating: 4.8, experience: 12, language: "English, Hindi", location: "Mumbai", status: 'active' },
    { name: "Dr. Ben Carter", specialty: "Dermatology", rating: 4.5, experience: 8, language: "English", location: "New York", status: 'active' },
    { name: "Dr. Chloe Lee", specialty: "Pediatrics", rating: 4.9, experience: 15, language: "English, Mandarin", location: "London", status: 'active' },
    { name: "Dr. David Singh", specialty: "General Practice", rating: 4.2, experience: 5, language: "English, Punjabi", location: "Toronto", status: 'active' }
];

// NEW: Simulated Appointment Data - Keyed by Doctor Name
const appointments = {
    "Dr. Anya Sharma": [
        // Initial dummy appointment for testing the doctor's view
        { doctorName: "Dr. Anya Sharma", patient: 'patient@telecare.com', date: 'October 2, 2025', time: '10:00 AM IST', type: 'Video Call', status: 'Confirmed', fee: 50.00 }
    ],
    "Dr. Ben Carter": [],
    "Dr. Chloe Lee": [],
    "Dr. David Singh": []
};

// NEW: Simulated User Database with all four doctors pre-registered for easy login
const registeredUsers = [
    // Default Users
    { username: 'patient@telecare.com', password: 'password', role: 'patient', name: 'Jane Doe', status: 'active' },
    { username: 'admin@telecare.com', password: 'password', role: 'admin', name: 'System Admin', status: 'active' },
    
    // Pre-registered Doctors (Active)
    { username: 'anya.sharma@telecare.com', password: 'password', role: 'doctor', doctorName: "Dr. Anya Sharma", name: 'Anya Sharma', status: 'active' },
    { username: 'ben.carter@telecare.com', password: 'password', role: 'doctor', doctorName: "Dr. Ben Carter", name: 'Ben Carter', status: 'active' },
    { username: 'chloe.lee@telecare.com', password: 'password', role: 'doctor', doctorName: "Dr. Chloe Lee", name: 'Chloe Lee', status: 'active' },
    { username: 'david.singh@telecare.com', password: 'password', role: 'doctor', doctorName: "Dr. David Singh", name: 'David Singh', status: 'active' }
];

// NEW: Simulated Payment Logs (matching tele.sql structure conceptually)
const paymentLogs = [
    { id: 1001, date: '2025-10-02 10:05', user: 'patient@telecare.com', amount: 50.00, gateway_ref: 'UPI-342894', status: 'success' },
    { id: 1002, date: '2025-10-01 15:30', user: 'new_patient@example.com', amount: 75.00, gateway_ref: 'CARD-672340', status: 'failed' },
    { id: 1003, date: '2025-09-28 09:15', user: 'patient@telecare.com', amount: 50.00, gateway_ref: 'NET-112048', status: 'success' }
];


// --- Core UI Rendering Functions ---

function renderLogin(event) {
    if (event) event.preventDefault();
    mainNav.innerHTML = '';
    mainContent.innerHTML = `
        <form id="loginForm" class="auth-form">
            <h2>Secure Login</h2>
            <label for="username">Email/Username</label>
            <input type="text" id="username" placeholder="User@telecare.com" required>

            <label for="password">Password</label>
            <input type="password" id="password" placeholder="••••••••" required>
            
            <label for="role">Select Role (Simulated Role-Based Access)</label>
            <select id="role" required>
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
            </select>

            <button type="submit" class="cta-button"><i class="fas fa-sign-in-alt"></i> Login</button>
            <p class="form-footer">Don't have an account? <a href="#" onclick="renderSignup(event)">Secure Sign-up</a></p>
        </form>
    `;
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    // Auto-fill login fields if saved credentials exist (do not force login here)
    const saved = getSavedCredentials();
    if (saved) {
        const u = document.getElementById('username');
        const p = document.getElementById('password');
        const r = document.getElementById('role');
        if (u) u.value = saved.username || '';
        if (p) p.value = saved.password || '';
        if (r) r.value = saved.role || 'patient';
    }
}

function renderSignup(event) {
    if (event) event.preventDefault();
    mainNav.innerHTML = '';
    mainContent.innerHTML = `
        <form id="signupForm" class="auth-form">
            <h2>Secure Sign-up</h2>
            <label for="newName">Full Name</label>
            <input type="text" id="newName" placeholder="Your Full Name" required>
            
            <label for="newUsername">Email/Username</label>
            <input type="email" id="newUsername" placeholder="your.name@example.com" required>

            <label for="newPassword">Password</label>
            <input type="password" id="newPassword" placeholder="Minimum 6 characters" required minlength="6">
            
            <label for="newRole">I am signing up as a...</label>
            <select id="newRole" required>
                <option value="patient">Patient</option>
                <option value="doctor">Doctor (Requires Admin Approval)</option>
            </select>

            <button type="submit" class="cta-button"><i class="fas fa-user-plus"></i> Register Account</button>
            <p class="form-footer">Already have an account? <a href="#" onclick="renderLogin(event)">Login Here</a></p>
        </form>
    `;
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
}

function handleSignup(event) {
    event.preventDefault();
    
    const newName = document.getElementById('newName').value.trim();
    const newUsername = document.getElementById('newUsername').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    const newRole = document.getElementById('newRole').value;

    // Basic Validation: Check if user already exists
    if (registeredUsers.find(u => u.username === newUsername)) {
        alert('Registration Failed: This username is already taken.');
        return;
    }

    // 1. Create the new user object
    const newUser = { 
        username: newUsername, 
        password: newPassword, // Note: Password is NOT hashed (simulated)
        role: newRole,
        name: newName,
        // Set initial status based on role
        status: newRole === 'doctor' ? 'pending' : 'active'
    };

    // 2. Add doctorName property if the role is 'doctor' (for dashboard use)
    if (newRole === 'doctor') {
        // Simple default name for new doctors
        newUser.doctorName = `Dr. ${newName.split(' ').pop() || 'New Doctor'}`; 
        // Add to the main doctors list if not present
        if (!doctors.find(d => d.name === newUser.doctorName)) {
            doctors.push({ name: newUser.doctorName, specialty: "Pending Approval", rating: 0.0, experience: 0, language: "English", location: "Remote", status: 'pending' });
        }
    }
    
    // 3. Add the new user to the simulated database
    registeredUsers.push(newUser);

    // 4. If a doctor, initialize their appointment array and alert on pending status
    if (newRole === 'doctor') {
         appointments[newUser.doctorName] = appointments[newUser.doctorName] || [];
         alert(`Doctor account for ${newUsername} registered. It is now awaiting Admin approval via the Pending Approvals panel.`);
    } else {
         alert(`Patient account for ${newUsername} created successfully! Please log in.`);
    }

    // ===== NEW: Save credentials for 7 days (signup) =====
    // Save credentials so the user can easily login within 7 days
    setSavedCredentials(newUsername, newPassword, newRole);
    console.log(`Saved credentials for ${newUsername} (7 days).`);
    // ===== END NEW =====

    console.log(`New user registered: ${newUsername} as ${newRole}. Status: ${newUser.status}`);
    renderLogin(); // Redirect to login
}

/**
 * Renders the dashboard based on the currentUser's role.
 * FIX: This function now correctly updates mainContent for all roles.
 */
function renderDashboard() {
    // Check if currentUser is set and has a role property
    if (!currentUser || !currentUser.role) {
        // Fallback if not logged in
        handleLogout(); 
        return;
    }

    const role = currentUser.role;

    // --- Role-Based Navigation & Content ---

    if (role === 'patient') {
        mainNav.innerHTML = `
            <a href="#" class="active" data-view="dashboard"><i class="fas fa-home"></i> Dashboard</a>
            <a href="#" data-view="doctors"><i class="fas fa-user-md"></i> Find Doctor</a>
            <a href="#" data-view="emr"><i class="fas fa-file-medical"></i> My Records & E-Rx</a>
            <a href="#" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
        `;
        
        // Find the patient's appointments (for dashboard card)
        const patientAppointments = Object.values(appointments).flat().filter(appt => appt.patient === currentUser.username && appt.status === 'Confirmed');
        const nextAppointment = patientAppointments.length > 0 ? patientAppointments[0] : null;

        mainContent.innerHTML = `
             <div class="dashboard">
                <h1>Welcome, ${currentUser.name}!</h1>
                <p>Your secure teleconsultation dashboard is ready. Quickly access your next appointment or find a new specialist.</p>
                
                <div class="info-cards" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
                    ${nextAppointment ? `
                        <div class="card" style="border-top: 5px solid #007bff;">
                            <i class="fas fa-calendar-check"></i>
                            <h3>Next Appointment</h3>
                            <p style="font-size: 1.2em; font-weight: bold;">Dr. ${nextAppointment.doctorName}</p>
                            <p>${nextAppointment.date} @ ${nextAppointment.time}</p>
                            <button class="call-button" onclick="openVideoCallModal()" style="background-color: #28a745; margin-top: 10px;"><i class="fas fa-video"></i> Start Video Consult</button>
                        </div>
                    ` : `
                        <div class="card" onclick="renderDoctorDirectory()" style="border-top: 5px solid #ffc107; cursor: pointer;">
                            <i class="fas fa-user-md"></i>
                            <h3>Book Appointment</h3>
                            <p style="font-size: 1.2em; font-weight: bold;">Find a Doctor</p>
                            <button class="call-button" style="margin-top: 10px;"><i class="fas fa-search"></i> Start Search</button>
                        </div>
                    `}
                    
                    <div class="card" onclick="renderEMRPage()" style="border-top: 5px solid #6c757d; cursor: pointer;">
                        <i class="fas fa-file-medical"></i>
                        <h3>My Records</h3>
                        <p style="font-size: 1.2em; font-weight: bold;">E-Prescriptions & Notes</p>
                    </div>
                    
                </div>
            </div>
        `;
    } else if (role === 'doctor') {
        const doctorName = currentUser.doctorName;
        const myAppointments = appointments[doctorName] || [];
        const confirmedAppointments = myAppointments.filter(appt => appt.status === 'Confirmed').length;
        
        mainNav.innerHTML = `
            <a href="#" class="active" data-view="dashboard"><i class="fas fa-home"></i> Doctor Dashboard</a>
            <a href="#" data-view="emr"><i class="fas fa-notes-medical"></i> Patient EMR & Notes</a>
            <a href="#" data-view="calendar"><i class="fas fa-calendar-alt"></i> My Calendar</a>
            <a href="#" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
        `;

        mainContent.innerHTML = `
             <div class="dashboard">
                <h1>Doctor Dashboard - Welcome, ${doctorName}!</h1>
                <p>Monitor your schedule and patient documentation.</p>
                
                 <div class="info-cards" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
                    <div class="card" style="border-top: 5px solid #007bff;">
                        <i class="fas fa-calendar-alt"></i>
                        <h3>Confirmed Appts</h3>
                        <p style="font-size: 2em; font-weight: bold;">${confirmedAppointments}</p>
                    </div>
                    <div class="card" onclick="renderEMRPage()" style="border-top: 5px solid #28a745; cursor: pointer;">
                        <i class="fas fa-file-medical"></i>
                        <h3>Patient EMR</h3>
                        <p style="font-size: 2em; font-weight: bold;">Access Notes</p>
                    </div>
                </div>

                <h2 style="margin-top: 30px;">Today's Confirmed Appointments</h2>
                <div class="activity-log" style="background-color: white; padding: 20px; border-radius: 8px;">
                    ${myAppointments.filter(appt => appt.status === 'Confirmed').map(appt => 
                        `<p style="margin-bottom: 5px; border-bottom: 1px dotted #ccc; padding-bottom: 5px;">
                            <span style="color: #007bff;">[${appt.time}]</span> 
                            <strong style="color: #28a745;">Confirmed:</strong> 
                            ${appt.type} with patient ${appt.patient}.
                            <button onclick="openVideoCallModal()" class="control-btn" style="float: right; padding: 3px 8px; background-color: #007bff; margin-left: 10px;"><i class="fas fa-video"></i> Start</button>
                        </p>`
                    ).join('')}
                    ${confirmedAppointments === 0 ? '<p style="text-align: center; color: gray;">No confirmed appointments scheduled.</p>' : ''}
                </div>

            </div>
        `;
        
    } else if (role === 'admin') {
         // Calculate metrics
        const activeUsers = registeredUsers.filter(u => u.status === 'active').length;
        const pendingApprovals = registeredUsers.filter(u => u.status === 'pending' && u.role === 'doctor').length;
        const totalAppointments = Object.values(appointments).flat().length;
        
        mainNav.innerHTML = `
            <a href="#" class="active" data-view="dashboard"><i class="fas fa-user-shield"></i> Admin Panel</a>
            <a href="#" data-view="manage-active-users"><i class="fas fa-users"></i> Manage Active Users</a>
            <a href="#" data-view="payment-logs"><i class="fas fa-money-check-alt"></i> Payment Gateway Logs</a>
            <a href="#" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
        `;
        
         mainContent.innerHTML = `
            <div class="dashboard">
                <h1>Admin Panel - Dashboard Overview</h1>
                <p>Hello ${currentUser.name}. Quickly monitor key platform metrics.</p>
                
                <div class="info-cards" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
                    <div class="card" onclick="renderManageActiveUsers()" style="border-top: 5px solid #007bff; cursor: pointer;">
                        <i class="fas fa-users"></i>
                        <h3>Total Active Users</h3>
                        <p style="font-size: 2em; font-weight: bold;">${activeUsers}</p>
                    </div>
                    <div class="card" onclick="renderPaymentLogs()" style="border-top: 5px solid #28a745; cursor: pointer;">
                        <i class="fas fa-check-circle"></i>
                        <h3>Successful Payments</h3>
                        <p style="font-size: 2em; font-weight: bold;">$${paymentLogs.filter(log => log.status === 'success').reduce((sum, log) => sum + log.amount, 0).toFixed(2)}</p>
                    </div>
                    <div class="card" onclick="renderPendingApprovalsList()" style="border-top: 5px solid #ffc107; cursor: pointer;">
                        <i class="fas fa-user-clock"></i>
                        <h3>Pending Approvals</h3>
                        <p style="font-size: 2em; font-weight: bold;">${pendingApprovals}</p>
                    </div>
                    <div class="card" onclick="renderTotalAppointmentsList()" style="border-top: 5px solid #6c757d; cursor: pointer;">
                        <i class="fas fa-notes-medical"></i>
                        <h3>Total Appointments</h3>
                        <p style="font-size: 2em; font-weight: bold;">${totalAppointments}</p>
                    </div>
                </div>
                
                <h2 style="margin-top: 30px;">Recent Activity Stream</h2>
                <p>Displaying recent successful payments.</p>
                <div class="activity-log" style="background-color: white; padding: 20px; border-radius: 8px;">
                    ${paymentLogs.slice(0, 3).filter(log => log.status === 'success').map(log => 
                        `<p style="margin-bottom: 5px; border-bottom: 1px dotted #ccc; padding-bottom: 5px;">
                            <span style="color: gray;">[${log.date.split(' ')[1]}]</span> 
                            <strong style="color: #28a745;">SUCCESS:</strong> 
                            $${log.amount.toFixed(2)} payment received from ${log.user}.
                        </p>`
                    ).join('')}
                </div>
            </div>
        `;
    }
}

// --- ADMIN FUNCTIONS ---

function denyDoctor(username) {
    const userIndex = registeredUsers.findIndex(u => u.username === username);
    if (userIndex !== -1) {
        const doctorName = registeredUsers[userIndex].doctorName;
        
        // 1. Remove user from registeredUsers
        registeredUsers.splice(userIndex, 1);
        
        // 2. Remove doctor from the doctors directory
        const doctorIndex = doctors.findIndex(d => d.name === doctorName);
        if (doctorIndex !== -1) {
            doctors.splice(doctorIndex, 1);
        }

        alert(`Doctor account for ${username} has been permanently denied and removed.`);
        renderPendingApprovalsList(); // Refresh the view
    } else {
        alert('Error: User not found.');
    }
}

function approveDoctor(username) {
    const userIndex = registeredUsers.findIndex(u => u.username === username);
    if (userIndex !== -1 && registeredUsers[userIndex].role === 'doctor' && registeredUsers[userIndex].status === 'pending') {
        // 1. Update user status to active
        registeredUsers[userIndex].status = 'active';
        
        // 2. Update doctor data to be active (simulated)
        const doctorName = registeredUsers[userIndex].doctorName;
        const doctorIndex = doctors.findIndex(d => d.name === doctorName);
        if (doctorIndex !== -1) {
            doctors[doctorIndex].status = 'active';
            doctors[doctorIndex].specialty = "General Practitioner"; // Set a default specialty upon approval
        }

        alert(`Doctor account for ${username} has been successfully approved and is now active.`);
        renderPendingApprovalsList(); // Refresh the view to update the pending list
    } else {
        alert('Error: User not found or not in pending status.');
    }
}

function disableUser(username) {
    if (username === currentUser.username) {
        alert("Action Denied: You cannot disable your own admin account.");
        return;
    }
    const user = registeredUsers.find(u => u.username === username);
    if (user) {
        const newStatus = user.status === 'active' ? 'disabled' : 'active';
        user.status = newStatus;
        alert(`User ${username} status changed to ${newStatus.toUpperCase()}. This user is now ${newStatus === 'disabled' ? 'banned.' : 're-activated.'}`);
        renderManageActiveUsers(); // Refresh the view
    } else {
        alert('Error: User not found.');
    }
}

function editUser(username) {
    alert(`Simulated: Opening Edit User Modal for ${username}. In a real application, a form would appear here to modify their name, role, or password.`);
    // In a real app, this would trigger a modal with pre-filled user data
}


function renderManageActiveUsers() {
    // Filter to only show active and disabled users (not pending)
    const activeUsers = registeredUsers.filter(user => user.status !== 'pending');
    
    mainContent.innerHTML = `
        <div class="dashboard">
            <h1><i class="fas fa-users"></i> Manage Active/Disabled Users</h1>
            <p>Admin feature: List of all active and disabled patients, doctors, and admins. Pending accounts are managed separately.</p>

            <div style="overflow-x: auto; background-color: white; padding: 15px; border-radius: 8px; box-shadow: var(--shadow);">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background-color: #f0f0f0;">
                            <th style="border: 1px solid #ccc; padding: 8px;">Username</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Name</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Role</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Status</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${activeUsers.map(user => `
                            <tr style="border-bottom: 1px solid #eee;">
                                <td style="border: 1px solid #ccc; padding: 8px; font-weight: bold;">${user.username}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${user.name || 'N/A'}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;"><span style="color: ${user.role === 'doctor' ? '#007bff' : (user.role === 'admin' ? '#dc3545' : '#28a745')}">${user.role.toUpperCase()}</span></td>
                                <td style="border: 1px solid #ccc; padding: 8px;">
                                     <span style="color: ${user.status === 'active' ? '#28a745' : '#dc3545'}">${user.status.toUpperCase()}</span>
                                </td>
                                <td style="border: 1px solid #ccc; padding: 8px;">
                                    <button onclick="editUser('${user.username}')" class="control-btn" style="padding: 5px 10px; background-color: #ffc107;"><i class="fas fa-edit"></i> Edit</button>
                                    <button onclick="disableUser('${user.username}')" class="control-btn hangup-btn" style="padding: 5px 10px; background-color: ${user.status === 'active' ? '#dc3545' : '#1e7e34'};">
                                        <i class="fas fa-${user.status === 'active' ? 'ban' : 'check'}"></i> ${user.status === 'active' ? 'Disable' : 'Activate'}
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderPendingApprovalsList() {
    // Filter to only show pending users
    const pendingUsers = registeredUsers.filter(user => user.status === 'pending' && user.role === 'doctor');
    
    mainContent.innerHTML = `
        <div class="dashboard">
            <h1><i class="fas fa-user-clock"></i> Pending Doctor Approvals</h1>
            <p>Admin feature: Review and activate/deny new doctor accounts.</p>

            <div style="overflow-x: auto; background-color: white; padding: 15px; border-radius: 8px; box-shadow: var(--shadow);">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background-color: #ffeedd;">
                            <th style="border: 1px solid #ccc; padding: 8px;">Username</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Name</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Role</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Status</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${pendingUsers.map(user => `
                            <tr style="border-bottom: 1px solid #eee;">
                                <td style="border: 1px solid #ccc; padding: 8px; font-weight: bold;">${user.username}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${user.name || 'N/A'}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;"><span style="color: #007bff;">DOCTOR</span></td>
                                <td style="border: 1px solid #ccc; padding: 8px;">
                                    <span style="color: orange; font-weight: bold;">PENDING</span>
                                </td>
                                <td style="border: 1px solid #ccc; padding: 8px;">
                                    <button onclick="approveDoctor('${user.username}')" class="control-btn" style="padding: 5px 10px; background-color: #28a745;"><i class="fas fa-check"></i> Approve</button>
                                    <button onclick="denyDoctor('${user.username}')" class="control-btn hangup-btn" style="padding: 5px 10px;"><i class="fas fa-times"></i> Deny</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                ${pendingUsers.length === 0 ? '<p style="text-align: center; padding: 20px;">No doctor accounts are currently pending approval.</p>' : ''}
            </div>
        </div>
    `;
}

function renderTotalAppointmentsList() {
    // Flatten all appointments from the 'appointments' object into a single array
    const allAppointments = Object.values(appointments).flat();

    mainContent.innerHTML = `
        <div class="dashboard">
            <h1><i class="fas fa-notes-medical"></i> Total Appointments Log</h1>
            <p>Admin feature: Overview of all ${allAppointments.length} appointments booked on the platform.</p>
            
            <div style="overflow-x: auto; background-color: white; padding: 15px; border-radius: 8px; box-shadow: var(--shadow);">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background-color: #f0f0f0;">
                            <th style="border: 1px solid #ccc; padding: 8px;">Date & Time</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Doctor</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Patient</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Type</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Status</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Fee</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${allAppointments.map(appt => `
                            <tr style="border-bottom: 1px solid #eee;">
                                <td style="border: 1px solid #ccc; padding: 8px;">${appt.date} @ ${appt.time}</td>
                                <td style="border: 1px solid #ccc; padding: 8px; font-weight: bold; color: #007bff;">${appt.doctorName}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${appt.patient}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${appt.type}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">
                                    <span style="color: ${appt.status === 'Confirmed' ? '#28a745' : (appt.status === 'Canceled' ? '#dc3545' : '#ffc107')}">
                                        ${appt.status.toUpperCase()}
                                    </span>
                                </td>
                                <td style="border: 1px solid #ccc; padding: 8px;">$${appt.fee.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                ${allAppointments.length === 0 ? '<p style="text-align: center; padding: 20px;">No appointments have been booked yet.</p>' : ''}
            </div>
        </div>
    `;
}


function renderPaymentLogs() {
    mainContent.innerHTML = `
        <div class="dashboard">
            <h1><i class="fas fa-money-check-alt"></i> Payment Gateway Logs</h1>
            <p>Admin feature: Monitor all platform transactions, review status, and manage refunds.</p>
            
            <div style="overflow-x: auto; background-color: white; padding: 15px; border-radius: 8px; box-shadow: var(--shadow);">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background-color: #f0f0f0;">
                            <th style="border: 1px solid #ccc; padding: 8px;">ID</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Date</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Payer</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Amount</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Gateway Ref</th>
                            <th style="border: 1px solid #ccc; padding: 8px;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paymentLogs.map(log => `
                            <tr style="border-bottom: 1px solid #eee;">
                                <td style="border: 1px solid #ccc; padding: 8px;">${log.id}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${log.date}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${log.user}</td>
                                <td style="border: 1px solid #ccc; padding: 8px; font-weight: bold;">$${log.amount.toFixed(2)}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">${log.gateway_ref}</td>
                                <td style="border: 1px solid #ccc; padding: 8px;">
                                    <span style="color: ${log.status === 'success' ? '#28a745' : (log.status === 'failed' ? '#dc3545' : '#ffc107')}">
                                        ${log.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <h2 style="margin-top: 30px;">Summary</h2>
            <p>Total Revenue (Successes): <strong>$${paymentLogs.filter(log => log.status === 'success').reduce((sum, log) => sum + log.amount, 0).toFixed(2)}</strong></p>
            <p>Failed Transactions: <strong>${paymentLogs.filter(log => log.status === 'failed').length}</strong></p>
        </div>
    `;
}

// ===== NEW: Credential persistence (localStorage + cookie, 7 days expiry) =====
function setSavedCredentials(username, password, role) {
	// Save to localStorage with expiry timestamp
	const data = { username, password, role, expiry: Date.now() + 7 * 24 * 60 * 60 * 1000 };
	try {
		localStorage.setItem('tele_auth', JSON.stringify(data));
		// Also set a cookie for compatibility
		const maxAge = 7 * 24 * 60 * 60; // seconds
		document.cookie = 'tele_auth=' + encodeURIComponent(JSON.stringify(data)) + '; path=/; max-age=' + maxAge;
	} catch (e) {
		console.warn('Failed to save credentials:', e);
	}
}

function getSavedCredentials() {
	// Try localStorage first
	try {
		const raw = localStorage.getItem('tele_auth');
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed && parsed.expiry && parsed.expiry > Date.now()) return parsed;
		}
	} catch (e) {
		console.warn('Failed to read saved credentials from localStorage:', e);
	}
	// Fallback: try cookie
	const match = document.cookie.match(/(?:^|; )tele_auth=([^;]+)/);
	if (match) {
		try {
			const parsed = JSON.parse(decodeURIComponent(match[1]));
			if (parsed && parsed.expiry && parsed.expiry > Date.now()) return parsed;
		} catch (e) {
			console.warn('Failed to parse tele_auth cookie:', e);
		}
	}
	return null;
}

function clearSavedCredentials() {
	try {
		localStorage.removeItem('tele_auth');
		document.cookie = 'tele_auth=; path=/; max-age=0';
	} catch (e) {
		console.warn('Failed to clear saved credentials:', e);
	}
}

function tryAutoLoginFromSaved() {
	const saved = getSavedCredentials();
	if (!saved) return false;
	const user = registeredUsers.find(u => u.username === saved.username && u.role === saved.role);
	// Ensure user exists and password matches and account is active (doctors pending cannot auto-login)
	if (user && user.password === saved.password && user.status === 'active') {
		currentUser = user;
		console.log('Auto-login successful for', currentUser.username);
		renderDashboard();
		return true;
	}
	// If user exists but not active/pending, still pre-fill login to speed up manual login
	return false;
}
// ===== END NEW: Credential persistence =====

// --- Event Handlers & Modal Logic ---

function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    // Check if the user is registered (username, password, and role must match)
    const user = registeredUsers.find(u => 
        u.username === username && 
        u.password === password && 
        u.role === role
    );

    if (!user) {
        alert('Login Failed: Invalid username, password, or role combination. Please check your credentials.');
        return; 
    }
    
    // Deny login if the doctor is pending approval
    if (user.role === 'doctor' && user.status === 'pending') {
         alert('Login Failed: Your doctor account is currently pending approval by the Admin.');
         return;
    }
    
    // Deny login if the user is disabled
    if (user.status === 'disabled') {
         alert('Login Failed: Your account has been disabled by the Administrator.');
         return;
    }

    // Login successful: Store the full user object
    currentUser = user; 
    
    // ===== NEW: Save credentials for 7 days (login) =====
    setSavedCredentials(username, password, role);
    console.log(`Saved credentials for ${username} (7 days).`);
    // ===== END NEW =====

    // Simulate Authentication and Role Assignment
    console.log(`User logged in as: ${currentUser.role} (${currentUser.username})`);
    renderDashboard(); // <-- This now correctly renders the appropriate dashboard
    
    // Simple calendar reminder simulation (only for patient)
    if(currentUser.role === 'patient') {
        setTimeout(() => {
            console.log("Simulating SMS/Email Reminder: Your appointment is tomorrow.");
        }, 5000); 
    }
}

function handleLogout() {
    currentUser = null;
    alert('Logged out successfully.');
    renderLogin();
    // NOTE: saved credentials persist for 7 days by design; remove the next line if you want logout to clear them.
    // clearSavedCredentials();
}

function openBookingModal(event) {
    if (!currentUser || currentUser.role !== 'patient') {
        alert("Please log in as a patient to book an appointment.");
        return;
    }

    const doctorName = event.currentTarget.dataset.doctor;
    const modal = document.getElementById('bookingModal');
    
    // Update modal content
    modal.querySelector('h2').textContent = `Book Appointment with ${doctorName}`;
    modal.style.display = 'block';

    // Simulated Payment & Confirmation
    const form = document.getElementById('appointmentForm');
    form.onsubmit = (e) => {
        e.preventDefault();
        const consultType = form.consultType.value;
        // Grab the date from the input, or use a simulated date as fallback
        const apptDate = document.getElementById('apptDate').value || 'October 3, 2025'; 
        const apptTime = document.getElementById('apptTime').value || '11:00 AM IST';    // Simulated Time

        // 1. Save the new appointment to the doctor's array
        if (!appointments[doctorName]) {
            appointments[doctorName] = [];
        }
        
        // Remove existing appointment for this patient for simplicity
        appointments[doctorName] = appointments[doctorName].filter(appt => appt.patient !== currentUser.username);

        // Add the new appointment
        const newAppt = {
            doctorName: doctorName, // Crucial for the Total Appointments List
            patient: currentUser.username, 
            date: apptDate, 
            time: apptTime, 
            type: consultType, 
            status: 'Confirmed',
            fee: 50.00 // Default fee
        };
        appointments[doctorName].push(newAppt);
        
        // Add a successful payment log
        const logId = paymentLogs.length > 0 ? paymentLogs[paymentLogs.length - 1].id + 1 : 1001;
        paymentLogs.push({
            id: logId,
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            user: currentUser.username,
            amount: newAppt.fee,
            gateway_ref: `TEST-BOOKING-${logId}`,
            status: 'success'
        });


        alert(`Appointment booked: ${consultType} with ${doctorName} on ${apptDate} at ${apptTime}. Payment of $${newAppt.fee.toFixed(2)} processed (Simulated Gateway).`);
        modal.style.display = 'none';
        renderDashboard(); // Refresh the dashboard to show the new appointment
    };
}

function openVideoCallModal() {
    document.getElementById('videoCallModal').style.display = 'block';
    console.log("Simulating Secure Video/Audio Call (WebRTC/Zoom API): Connection initiated.");
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');
    const text = input.value.trim();
    if (text) {
        // User message
        messages.innerHTML += `<p class="chat-msg" style="text-align: right; background-color: #dcf8c6; padding: 5px; margin-bottom: 5px; border-radius: 5px;">You: ${text}</p>`;
        input.value = '';
        messages.scrollTop = messages.scrollHeight; 
        
        // Simulated Doctor's reply
        setTimeout(() => {
            messages.innerHTML += `<p class="chat-msg" style="text-align: left; background-color: #f0f0f0; padding: 5px; margin-bottom: 5px; border-radius: 5px;">Dr. Sharma: Received via chat. We can now proceed.</p>`;
            messages.scrollTop = messages.scrollHeight;
        }, 1500);
    }
}

// Global Listener for Navigation and Modals
document.addEventListener('click', (event) => {
    // Modal Closer
    if (event.target.classList.contains('close-btn') || event.target.dataset.close) {
        document.getElementById(event.target.dataset.close).style.display = 'none';
    }

    // Navigation (data-view)
    if (event.target.dataset.view) {
        event.preventDefault();
        document.querySelectorAll('#mainNav a').forEach(a => a.classList.remove('active'));
        event.target.classList.add('active');
        
        const view = event.target.dataset.view;
        // Calendar view and Dashboard often render the same content for simplicity
        if (view === 'dashboard' || view === 'calendar') renderDashboard(); 
        if (view === 'doctors') renderDoctorDirectory();
        if (view === 'emr') renderEMRPage();
        
        // ADMIN VIEW ROUTING
        if (view === 'manage-active-users') renderManageActiveUsers();
        if (view === 'payment-logs') renderPaymentLogs();
        if (view === 'pending-approvals') renderPendingApprovalsList(); 
        if (view === 'total-appointments') renderTotalAppointmentsList(); 
    }
    
    // Handle signup link if clicked (legacy check, though we now use inline onclick)
    if (event.target.tagName === 'A' && event.target.textContent.includes('Secure Sign-up')) {
        event.preventDefault();
        renderSignup(event);
    }
    
    // Handle login link in signup footer
    if (event.target.tagName === 'A' && event.target.textContent.includes('Login Here')) {
        event.preventDefault();
        renderLogin(event);
    }
});

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Attempt auto-login using saved credentials. If it fails, show login (which will be prefilled).
    const autoLoggedIn = tryAutoLoginFromSaved();
    if (!autoLoggedIn) renderLogin();
});

// --- Remaining functions (renderDoctorDirectory, renderEMRPage) are included for completeness ---
function renderDoctorDirectory() {
    mainContent.innerHTML = `
        <div class="dashboard">
            <h1>Doctor Directory & Search</h1>
            <div class="search-controls">
                <input type="text" id="searchName" placeholder="Search by Name, Specialty (e.g., Cardiology)">
                <select id="searchLanguage">
                    <option value="">Language</option>
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Mandarin</option>
                </select>
                <select id="searchLocation">
                    <option value="">Location</option>
                    <option>Mumbai</option>
                    <option>New York</option>
                    <option>London</option>
                </select>
                </div>
            <div class="doctor-list" id="doctorList" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-top: 20px;">
                ${doctors.filter(d => d.status !== 'pending').map(d => `
                    <div class="doctor-card" style="background-color: white; padding: 20px; border-radius: 8px; box-shadow: var(--shadow);">
                        <h3>Dr. ${d.name}</h3>
                        <p><strong>Specialty:</strong> ${d.specialty}</p>
                        <p><strong>Experience:</strong> ${d.experience} years</p>
                        <p><strong>Language:</strong> ${d.language}</p>
                        <p><strong>Location:</strong> ${d.location}</p>
                        <p class="rating" style="color: gold;"><i class="fas fa-star"></i> ${d.rating} Rating</p>
                        <button class="call-button" data-doctor="${d.name}" onclick="openBookingModal(event)" style="width: auto; margin-top: 15px;"><i class="fas fa-calendar-alt"></i> Book Appointment</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    // Attach search/filter logic (simulated for now)
    document.querySelectorAll('.search-controls select, .search-controls input').forEach(input => {
        input.addEventListener('change', () => alert('Simulated: Filtering doctors based on selection.'));
    });
}
function renderEMRPage() {
    mainContent.innerHTML = `
        <div class="dashboard">
            <h1>Electronic Medical Records (EMR/EHR)</h1>
            <p>Securely manage your health data. ${currentUser.role === 'doctor' ? '(You are updating notes for Jane Doe or next patient).' : '(You are viewing your own records).'}</p>
            
            <div class="appointment-card">
                <h2><i class="fas fa-notes-medical"></i> Consultation Notes & Treatment Plans</h2>
                <div class="emr-section">
                    <p><strong>Oct 2, 2025 (Dr. Anya Sharma):</strong> Patient shows stable vital signs. Advised a diet plan and continued exercise. Follow-up in 6 months.</p>
                    ${currentUser.role === 'doctor' ? '<textarea style="width: 100%; height: 100px; margin-top: 15px;" placeholder="Add new consultation notes..."></textarea><button class="call-button" style="width: auto; margin-top: 10px; background-color: #ffc107;" onclick="alert(\'Simulated: Notes saved and linked to patient record.\')"><i class="fas fa-save"></i> Save Notes</button>' : ''}
                </div>
            </div>

            <div class="appointment-card">
                <h2><i class="fas fa-file-prescription"></i> E-Prescriptions</h2>
                <p><strong>Latest Prescription (Dr. Sharma):</strong> Simvastatin 20mg - Issued digitally with Doctor's signature (Simulated Security).</p>
                <p style="color: green;">Linked to: <a href="#" onclick="alert('Simulated: Redirecting to local Apollo Pharmacy order page.')">Apollo Pharmacy - Ready for Pickup.</a></p>
            </div>

            <div class="appointment-card">
                <h2><i class="fas fa-upload"></i> Patient Reports/Images Upload</h2>
                <p>Patients upload reports, doctors can view them.</p>
                <input type="file" multiple style="margin-top: 15px;">
                <button class="call-button" style="width: auto; margin-top: 10px; background-color: gray;" onclick="alert('Simulated: Files uploaded to secure cloud storage (AWS S3/GCS).')"><i class="fas fa-upload"></i> Upload Reports</button>
            </div>
        </div>
    `;
}