-- 1. Users Table (Core for Login and Role-Based Access)
CREATE TABLE Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    -- In a real app, always use a strong hashing algorithm like bcrypt
    password_hash VARCHAR(255) NOT NULL, 
    user_role ENUM('patient', 'doctor', 'admin') NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Doctors Table (Directory & Profiles)
CREATE TABLE Doctors (
    doctor_id INT PRIMARY KEY,
    specialty VARCHAR(100) NOT NULL,
    experience_years INT,
    language_spoken VARCHAR(100),
    clinic_location VARCHAR(255),
    profile_bio TEXT,
    average_rating DECIMAL(2,1) DEFAULT 0.0,
    is_available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (doctor_id) REFERENCES Users(user_id)
);

-- 3. Appointments Table (Booking)
CREATE TABLE Appointments (
    appt_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appt_datetime DATETIME NOT NULL,
    consultation_type ENUM('video', 'voice', 'chat') NOT NULL,
    status ENUM('booked', 'confirmed', 'completed', 'cancelled', 'rescheduled') NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES Users(user_id),
    FOREIGN KEY (doctor_id) REFERENCES Doctors(doctor_id)
);

-- 4. EMR Table (Electronic Medical Records)
CREATE TABLE EMR (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    record_type ENUM('note', 'prescription', 'report', 'image') NOT NULL,
    record_data TEXT,
    doctor_id INT, -- Doctor who wrote the note/prescription
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES Users(user_id),
    FOREIGN KEY (doctor_id) REFERENCES Doctors(doctor_id)
);

-- 5. Payments Table (Gateway & Billing)
CREATE TABLE Payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    appt_id INT NOT NULL,
    payer_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    gateway_ref VARCHAR(100) NOT NULL,
    payment_status ENUM('success', 'failed', 'pending') NOT NULL,
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appt_id) REFERENCES Appointments(appt_id),
    FOREIGN KEY (payer_id) REFERENCES Users(user_id)
);
-- Patient User (ID 1)
INSERT INTO Users (email, password_hash, user_role, first_name, last_name) VALUES 
('patient@telecare.com', 'password', 'patient', 'Jane', 'Doe');

-- Doctor User (ID 2) - This will be linked to the Doctors table
INSERT INTO Users (email, password_hash, user_role, first_name, last_name) VALUES 
('doctor@telecare.com', 'password', 'doctor', 'Anya', 'Sharma');

-- Admin User (ID 3)
INSERT INTO Users (email, password_hash, user_role, first_name, last_name) VALUES 
('admin@telecare.com', 'password', 'admin', 'Sys', 'Admin');