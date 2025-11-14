# MediLink - Complete Implementation Guide

## 🎯 Project Overview
MediLink is a comprehensive healthcare management system that connects patients, hospitals, and doctors with a focus on appointment scheduling, queue management, and seamless communication.

## 📋 Workflow Overview

### 1. Patient Flow
```
Patient Signup → Patient Login → Browse Hospitals & Doctors → Book Appointment 
→ Get Token Number → Receive Confirmation Email → View Dashboard
```

### 2. Hospital Flow
```
Hospital Signup (Pending) → Admin Verification (Manual) → Hospital Login 
→ Add/Edit/Remove Doctors → View Dashboard → Manage Appointments
```

### 3. Doctor Flow
```
Hospital Adds Doctor → Doctor Receives Email with Credentials 
→ Doctor Login → Manage Patient Queue → Update Appointment Status
```

### 4. Appointment Flow
```
Patient Books → Auto Token Generated → Email Sent to Patient & Doctor 
→ Doctor Updates Queue Status → Appointment Completed
```

---

## 🔧 Backend Implementation

### Models Enhanced

#### 1. **Doctor Model** (`/Backend/models/Doctor.js`)
```javascript
{
  name, email, password, phone, specialization,
  hospital (ref), profileImage, status (active/inactive),
  bio, experience (years), createdAt
}
```

#### 2. **Hospital Model** (`/Backend/models/Hospital.js`)
```javascript
{
  hospitalName, licenseNo, city, state, address, phone, email, password,
  licenseFile, verified (boolean), profileImage, description,
  totalDoctors (counter), createdAt
}
```

#### 3. **Patient Model** (`/Backend/models/PatientModel.js`)
```javascript
{
  name, email, password, phone, gender, age,
  profileImage, payments (array), createdAt
}
```

#### 4. **Appointment Model** (`/Backend/models/Appointment.js`)
```javascript
{
  patientId (ref), doctorId (ref), hospitalId (ref),
  date, time, reason, tokenNumber (auto-generated),
  queueStatus (Generated/Waiting/Doctor Called/Completed),
  status (upcoming/completed/cancelled),
  isEmergency, priority, paymentMethod, paymentStatus
}
```

### Routes Implemented

#### 1. **Auth Routes** (`/Backend/routes/authRoutes.js`)
- `POST /patient-signup` - Patient registration
- `POST /hospital-signup` - Hospital registration with file upload
- `POST /login` - Multi-role login (Patient/Hospital/Doctor)
- `GET /me` - Get current authenticated user
- `POST /logout` - Clear auth token
- `POST /check-email` - Check email existence
- `POST /reset-password` - Password reset

#### 2. **Doctor Routes** (`/Backend/routes/doctorRoutes.js`) ⭐ NEW
- `POST /add` - Add doctor (Hospital only) + Email notification
- `GET /hospital/:hospitalId` - Get all doctors by hospital
- `GET /:id` - Get single doctor details
- `PUT /:id` - Update doctor profile
- `DELETE /:id` - Remove doctor (Hospital only)
- `PUT /upload-photo/:id` - Upload profile image
- `GET /:doctorId/appointments` - Get doctor's appointments
- `GET /:doctorId/patients` - Get doctor's patients count

#### 3. **Hospital Routes** (`/Backend/routes/hospitalRoutes.js`)
- `GET /:id` - Get hospital details
- `GET /` - List verified hospitals
- `PUT /:id` - Update hospital details
- `PUT /:id/upload-photo` - Upload hospital profile image
- `PATCH /:id/verify` - Verify hospital (Admin action)
- `DELETE /:id` - Delete hospital (Hospital only)
- `GET /:id/doctors` - Get all doctors in hospital

#### 4. **Appointment Routes** (`/Backend/routes/appointmentRoutes.js`)
- `POST /book` - Book appointment (Auto token generation)
- `GET /patient/:id` - Get patient's appointments
- `GET /:id` - Get single appointment
- `PUT /:id` - Update appointment
- `DELETE /:id` - Cancel appointment
- `PATCH /update-status/:id` - Update queue status
- `PATCH /complete/:id` - Mark appointment as completed
- `POST /emergency` - Book emergency appointment
- `GET /doctor/:doctorId/all` - Get all appointments for doctor

#### 5. **Patient Routes** (`/Backend/routes/PatientRoutes.js`)
- `GET /:id` - Get patient details
- `PUT /:id` - Update patient profile
- `DELETE /:id` - Delete patient account
- `GET /:id/appointments` - Get patient's appointments
- `PUT /upload-photo/:id` - Upload profile image

### Email Configuration

**Setup Required in `.env`:**
```
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

**Features:**
- ✉️ Doctor credentials sent on addition
- ✉️ Appointment confirmation to patient
- ✉️ Queue status updates (future)
- ✉️ Doctor removal notification

---

## 🎨 Frontend Implementation

### New Components Created

#### 1. **BookAppointment** (`/Frontend/MediLink/src/components/pages/BookAppointment.jsx`) ⭐ NEW
- Multi-step appointment booking (Hospital → Doctor → Confirm)
- Real-time doctor fetching from hospital
- Auto-token generation display
- Email confirmation
- Full form validation

**Features:**
- Step 1: Hospital Selection with filters
- Step 2: Doctor Selection with profile info
- Step 3: Appointment Confirmation with date/time picker
- Smooth animations and transitions
- Success confirmation card with token number

### Routes Added to App.jsx
```javascript
{
  path: "/patient/:patientId/book-appointment",
  element: <BookAppointment />
}
```

### UI Enhancements
- Gradient backgrounds (blue → purple → pink)
- Smooth animations (fade, slide, bounce)
- Progress indicators
- Card-based design
- Responsive grid layouts

---

## 📊 CRUD Operations Summary

### Patient CRUD
| Operation | Endpoint | Auth | Notes |
|-----------|----------|------|-------|
| Create | POST /auth/patient-signup | No | New patient registration |
| Read | GET /patient/:id | Public | Get patient details |
| Update | PUT /patient/:id | Patient | Update profile |
| Delete | DELETE /patient/:id | Patient | Delete account & appointments |

### Hospital CRUD
| Operation | Endpoint | Auth | Notes |
|-----------|----------|------|-------|
| Create | POST /auth/hospital-signup | No | Registration (pending) |
| Read | GET /hospital/:id | Public | Get hospital details |
| Update | PUT /hospital/:id | Hospital | Update details |
| Delete | DELETE /hospital/:id | Hospital | Delete hospital & doctors |
| Verify | PATCH /hospital/:id/verify | - | Set verified=true |

### Doctor CRUD
| Operation | Endpoint | Auth | Notes |
|-----------|----------|------|-------|
| Create | POST /doctor/add | Hospital | Add doctor + Email |
| Read | GET /doctor/:id | Public | Get doctor details |
| Update | PUT /doctor/:id | Doctor/Hospital | Update profile |
| Delete | DELETE /doctor/:id | Hospital | Remove doctor |
| List | GET /doctor/hospital/:id | Public | All doctors in hospital |

### Appointment CRUD
| Operation | Endpoint | Auth | Notes |
|-----------|----------|------|-------|
| Create | POST /appointments/book | Public | Book with auto-token |
| Read | GET /appointments/:id | Public | Get details |
| Read List | GET /appointments/patient/:id | Public | Patient's appointments |
| Update | PUT /appointments/:id | - | Update details |
| Update Status | PATCH /appointments/update-status/:id | - | Change queue status |
| Delete | DELETE /appointments/:id | - | Cancel appointment |

---

## 🔐 Security Features

✅ **JWT Authentication**
- httpOnly cookies (not localStorage)
- 7-day expiration
- Role-based token payload (patient/hospital/doctor)

✅ **Authorization Checks**
- Hospital can only modify own doctors
- Doctor can only modify own profile
- Patient can only modify own appointments
- Hospital verification required for doctor management

✅ **Data Protection**
- Passwords always hashed (bcrypt)
- Passwords excluded from API responses (`.select("-password")`)
- CORS with credentials enabled

---

## 🚀 Getting Started

### Backend Setup
```bash
cd Backend
npm install
# Configure .env with:
# - MONGO_URI
# - JWT_SECRET
# - EMAIL credentials
npm start
```

### Frontend Setup
```bash
cd Frontend/MediLink
npm install
npm run dev
```

### Manual Hospital Verification (No Admin Page Yet)
```bash
# Via API directly or MongoDB:
# PATCH http://localhost:5000/api/hospital/:id/verify
# Sets verified: true
```

---

## 📧 Email Template Examples

### Doctor Welcome Email
```
Subject: Welcome to {Hospital Name} - Your Doctor Account

Dear {Doctor Name},

You have been added as a doctor in {Hospital Name}

Login Credentials:
Email: {email}
Password: {password}
Specialization: {specialization}

Please login at: http://localhost:5173/login
⚠️ Change password after first login
```

### Appointment Confirmation Email
```
Subject: Your Appointment Confirmation

Dear {Patient Name},

Your appointment has been confirmed!

Doctor: Dr. {Doctor Name}
Specialization: {Specialization}
Date: {Date}
Time: {Time}
Token Number: {Token#}

⏰ Arrive 10 minutes early
```

---

## 🎯 Next Steps (For Admin Feature)

When you're ready to add admin functionality:

1. Create `Admin` model with email/password
2. Create `adminRoutes.js` with verification endpoints
3. Add `AdminDashboard` component
4. Implement hospital verification panel
5. Add admin login to auth flow
6. Protect hospital verification endpoint with admin-only middleware

---

## 📱 API Base URL
```
Backend: http://localhost:5000
Frontend: http://localhost:5173
```

---

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Hospital can't login | Check `verified: true` in DB |
| Doctor not receiving email | Check EMAIL_USER & EMAIL_PASSWORD in .env |
| Token not persisting | Ensure credentials: "include" in all fetches |
| Image upload fails | Check uploads/ folder exists and is writable |
| CORS errors | Verify FRONTEND_ORIGIN in .env matches frontend URL |

---

## 📌 Important Notes

- **Hospital Verification**: Currently manual (you verify directly). Admin panel coming later.
- **Email System**: Uses nodemailer with Gmail. Requires app password, not regular password.
- **Token Generation**: Auto-incremented per doctor per day
- **Data Relationships**: All models properly referenced with MongoDB ObjectIds
- **Timestamps**: All models include createdAt for audit trail

---

**Last Updated**: November 14, 2025
**Version**: 1.0 - Core Workflow Complete
