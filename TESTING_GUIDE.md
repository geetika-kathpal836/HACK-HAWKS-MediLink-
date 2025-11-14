# 🧪 Testing Workflow Guide - MediLink

## Complete End-to-End Testing

Follow this guide to test the entire MediLink system from signup to appointment booking.

---

## 🔧 Prerequisites

### Environment Setup
1. **Backend .env**:
   ```env
   MONGO_URI=mongodb://localhost:27017/medilink
   JWT_SECRET=your-secret-key
   PORT=5000
   FRONTEND_ORIGIN=http://localhost:5173
   NODE_ENV=development
   
   # Email (Optional but recommended)
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
   ```

2. **MongoDB**: Ensure MongoDB is running
   ```bash
   # Windows
   mongod
   ```

3. **Servers Running**:
   ```bash
   # Terminal 1 - Backend
   cd Backend
   npm start
   # Should show: Server running at 5000
   
   # Terminal 2 - Frontend
   cd Frontend/MediLink
   npm run dev
   # Should show: http://localhost:5173
   ```

---

## 👤 Test 1: Patient Flow

### Step 1: Patient Signup
**URL**: `http://localhost:5173/signup`

```
Fill form:
- Name: John Doe
- Email: john@example.com
- Password: password123
- Phone: 9876543210
- Gender: Male
- Age: 30
- Click: Sign Up
```

**Expected**: 
- ✅ Message: "Patient registered successfully!"
- ✅ Redirects to login page

### Step 2: Patient Login
**URL**: `http://localhost:5173/login`

```
Fill form:
- Email: john@example.com
- Password: password123
- Select: Patient (radio button)
- Click: Login
```

**Expected**: 
- ✅ Message: "Login successful!"
- ✅ Redirects to dashboard: `/patient/{id}`
- ✅ Dashboard shows greeting with patient name

### Step 3: View Patient Dashboard
**Current Page**: `/patient/{id}`

**Expected Features**:
- ✅ Welcome banner with patient name
- ✅ Profile picture upload section
- ✅ Menu items: Dashboard, Profile, Settings, Appointments
- ✅ Appointment list (empty initially)

---

## 🏥 Test 2: Hospital Flow

### Step 1: Hospital Signup
**URL**: `http://localhost:5173/signup`

```
Fill form:
- Hospital Name: City General Hospital
- License No: HOS123456
- City: Mumbai
- Email: hospital@city.com
- Password: hospital123
- License File: (Upload any file)
- Click: Sign Up
```

**Expected**: 
- ✅ Message: "Hospital registered successfully. Wait for admin approval..."
- ✅ Record created in MongoDB with verified=false

### Step 2: Verify Hospital (Manual - No Admin Page Yet)

**Option A: Using MongoDB Compass**
```javascript
db.hospitals.updateOne(
  { email: "hospital@city.com" },
  { $set: { verified: true } }
)
```

**Option B: Using API**
```bash
curl -X PATCH http://localhost:5000/api/hospital/{hospitalId}/verify
```

### Step 3: Hospital Login
**URL**: `http://localhost:5173/login`

```
Fill form:
- Email: hospital@city.com
- Password: hospital123
- Select: Hospital (radio button)
- Click: Login
```

**Expected**: 
- ✅ Message: "Login successful!"
- ✅ Redirects to: `/hospital/{id}`
- ✅ Hospital dashboard loads

### Step 4: Hospital Dashboard Features
**Current Page**: `/hospital/{id}`

**Expected Features**:
- ✅ Dynamic hospital name display
- ✅ Welcome banner with hospital info
- ✅ KPI cards: Total Patients, Active Doctors, etc.
- ✅ Menu to add doctors
- ✅ Doctor management interface

---

## 👨‍⚕️ Test 3: Doctor Management

### Step 1: Hospital Adds Doctor
**From Hospital Dashboard**: Click "Add Doctors" menu

```
Fill form:
- Name: Dr. Sarah Johnson
- Email: sarah@example.com
- Password: doctor123
- Phone: 9876543211
- Specialization: Cardiologist
- Experience: 15 (years)
- Bio: Expert in heart diseases
- Click: Add Doctor
```

**Expected**: 
- ✅ Message: "Doctor added successfully"
- ✅ Email sent to doctor@example.com with credentials
- ✅ Doctor count increases in hospital

### Step 2: View Added Doctors
**From Hospital Dashboard**: Check doctors list

**Expected**: 
- ✅ Doctor appears in list with all details
- ✅ Can edit doctor details (Edit button)
- ✅ Can remove doctor (Delete button with confirmation)
- ✅ Doctor profile image section

### Step 3: Doctor Login
**URL**: `http://localhost:5173/login`

```
Fill form:
- Email: sarah@example.com
- Password: doctor123
- Select: Doctor (radio button)
- Click: Login
```

**Expected**: 
- ✅ Message: "Login successful!"
- ✅ Redirects to: `/doctor/{id}`
- ✅ Doctor dashboard loads with:
  - Dashboard (DDashboard)
  - My Patients
  - Queue Management
  - Prescriptions
  - Reports
  - Profile

### Step 4: Doctor Dashboard Features

**Dashboard Tab**:
- ✅ Welcome banner with doctor name
- ✅ KPI cards: Upcoming appointments, patients, completed
- ✅ Appointment list (empty initially)

**My Patients Tab**:
- ✅ Shows list of patients (empty initially)

**Queue Tab**:
- ✅ Shows appointments in queue
- ✅ Can update queue status (Generated → Waiting → Called → Completed)

---

## 📅 Test 4: Appointment Booking

### Step 1: Patient Initiates Booking
**From Patient Dashboard**: Click "Book Appointment" button

**Expected Page**: `/patient/{patientId}/book-appointment`

Features:
- ✅ Step 1: Hospital Selection
- ✅ Progress indicators (3 steps)
- ✅ Loads hospitals from database (City General Hospital shows)

### Step 2: Hospital Selection
```
Click on: City General Hospital
```

**Expected**: 
- ✅ Hospital card highlights
- ✅ Auto-advances to Step 2
- ✅ Loads doctors from hospital

### Step 3: Doctor Selection
```
Click on: Dr. Sarah Johnson (Cardiologist)
```

**Expected**: 
- ✅ Doctor card highlights
- ✅ Auto-advances to Step 3
- ✅ Shows doctor details: name, specialization, experience

### Step 4: Confirm Appointment
```
Fill form:
- Date: (Select future date)
- Time: (Select time like 10:00)
- Reason: Heart checkup
- Click: Confirm Booking
```

**Expected**: 
- ✅ API call to `/api/appointments/book`
- ✅ Token auto-generated (e.g., #1, #2, etc.)
- ✅ Success card shows:
  - Token Number (large and prominent)
  - Date and Time
  - Queue Status: "Generated"
  - Estimated Wait Time
- ✅ Confirmation email sent to patient (if email configured)
- ✅ Button: "Go to Dashboard"

### Step 5: View Appointment in Patient Dashboard
**From Success Card**: Click "Go to Dashboard"

**Current Page**: `/patient/{id}`

**Expected**: 
- ✅ Appointment appears in list
- ✅ Shows: Doctor name, Hospital, Date, Time, Token#, Status

---

## 🎯 Test 5: Doctor Queue Management

### Step 1: Doctor Sees Patient Appointment
**From Doctor Dashboard**: Go to "Queue Management" tab

**Expected**: 
- ✅ Shows appointment with patient details
- ✅ Shows token number, date, time
- ✅ Shows current queue status: "Generated"

### Step 2: Update Queue Status
```
Click: "Doctor Called" button (or similar action)
```

**Expected**: 
- ✅ Status changes to "Doctor Called"
- ✅ API updates: PATCH `/api/appointments/update-status/{id}`
- ✅ List refreshes with new status

### Step 3: Complete Appointment
```
Click: "Complete Appointment" button
```

**Expected**: 
- ✅ Status changes to "Completed"
- ✅ Appointment moves to completed section
- ✅ Patient receives notification (if email configured)

---

## 🧪 Test 6: Profile & Settings

### Patient Profile
**URL**: `/patient/{id}/profile`

**Features to Test**:
- ✅ View all patient information
- ✅ Upload profile picture
- ✅ Edit profile details

### Doctor Profile
**URL**: `/doctor/{id}/profile`

**Features to Test**:
- ✅ View doctor information
- ✅ Edit bio, experience, specialization
- ✅ Upload profile picture

### Hospital Details
**From Hospital Dashboard**: Click profile/settings

**Features to Test**:
- ✅ View hospital information
- ✅ Edit description, phone
- ✅ Upload profile picture

---

## ✅ Checklist for Complete Testing

### Backend Functionality
- [ ] Patient signup/login works
- [ ] Hospital signup/login works (after verification)
- [ ] Doctor signup/login works
- [ ] Add doctor sends email with credentials
- [ ] Appointment booking generates token
- [ ] Queue status updates work
- [ ] Profile updates work
- [ ] Image uploads work

### Frontend Functionality
- [ ] All pages load without errors
- [ ] Forms validate inputs
- [ ] Redirect after login works
- [ ] Progress indicators animate smoothly
- [ ] Cards display data correctly
- [ ] Buttons trigger correct actions
- [ ] Responsive design works on mobile

### Data Flow
- [ ] Patient data saves to MongoDB
- [ ] Hospital data saves with verified flag
- [ ] Doctor is linked to hospital
- [ ] Appointment links patient, doctor, hospital
- [ ] Token number auto-increments per doctor per day
- [ ] Queue status updates persist

### Email (If Configured)
- [ ] Doctor receives credentials email
- [ ] Patient receives appointment confirmation
- [ ] Emails have correct information
- [ ] HTML formatting displays properly

---

## 🐛 Common Issues During Testing

| Issue | Solution |
|-------|----------|
| "Hospital not verified" error on login | Manually verify hospital in MongoDB or via API |
| Hospital doesn't appear in booking | Make sure hospital is verified |
| Doctors don't load in Step 2 | Check hospital ID is correct, doctors are linked |
| Token not generated | Check appointmentRoutes.js tokenNumber logic |
| Email not sending | Verify EMAIL_USER, PASSWORD in .env |
| CORS errors | Check FRONTEND_ORIGIN in .env matches localhost:5173 |
| Images not displaying | Ensure /uploads folder exists and is served via express.static |

---

## 📊 Test Data References

```javascript
// Sample patient
{
  name: "John Doe",
  email: "john@example.com",
  phone: "9876543210",
  gender: "Male",
  age: 30
}

// Sample hospital
{
  hospitalName: "City General Hospital",
  licenseNo: "HOS123456",
  city: "Mumbai",
  state: "Maharashtra",
  email: "hospital@city.com"
}

// Sample doctor
{
  name: "Dr. Sarah Johnson",
  email: "sarah@example.com",
  specialization: "Cardiologist",
  experience: 15,
  phone: "9876543211"
}
```

---

## 🚀 Quick Start Command

Run all three services:

```bash
# Terminal 1
cd Backend && npm start

# Terminal 2
cd Frontend/MediLink && npm run dev

# Terminal 3 (optional - MongoDB UI)
mongosh
```

---

**Version**: 1.0
**Last Updated**: November 14, 2025
