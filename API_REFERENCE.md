# 🔌 API Reference - MediLink

## Base URL
```
http://localhost:5000/api
```

---

## 🔐 Authentication Routes

### Patient Signup
```http
POST /auth/patient-signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "gender": "Male",
  "age": 30
}

Response: 201 Created
{
  "message": "Patient registered successfully!",
  "id": "patient_id"
}
```

### Hospital Signup
```http
POST /auth/hospital-signup
Content-Type: multipart/form-data

Fields:
- hospitalName: string
- licenseNo: string
- city: string
- email: string
- password: string
- license: file (optional)

Response: 201 Created
{
  "message": "Hospital registered successfully. Wait for admin approval...",
  "id": "hospital_id"
}
```

### Login (Multi-role)
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "message": "Login successful!",
  "role": "patient|hospital|doctor",
  "name": "User Name",
  "id": "user_id",
  "verified": true (hospital only)
}

Headers Set:
- Set-Cookie: token=<jwt>
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>

Response: 200 OK
{
  "role": "patient|hospital|doctor",
  "user": {
    "id": "...",
    "name": "...",
    "email": "...",
    // ... all user fields except password
  }
}
```

### Logout
```http
POST /auth/logout

Response: 200 OK
{
  "message": "Logged out"
}

Effect: Clears auth cookie
```

### Check Email Exists
```http
POST /auth/check-email
Content-Type: application/json

{
  "email": "user@example.com"
}

Response: 200 OK if exists
{
  "message": "Email found"
}
```

### Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "email": "user@example.com",
  "newPassword": "newpassword123"
}

Response: 200 OK
{
  "message": "Password updated successfully!"
}
```

---

## 👨‍⚕️ Doctor Routes

### Add Doctor (Hospital Only)
```http
POST /doctor/add
Authorization: Bearer <hospital_token>
Content-Type: application/json

{
  "name": "Dr. Sarah Johnson",
  "email": "sarah@example.com",
  "password": "doctor123",
  "phone": "9876543211",
  "specialization": "Cardiologist",
  "experience": 15,
  "bio": "Expert in cardiology"
}

Response: 201 Created
{
  "message": "Doctor added successfully and credentials sent via email",
  "doctor": {
    "id": "doctor_id",
    "name": "Dr. Sarah Johnson",
    "email": "sarah@example.com",
    "specialization": "Cardiologist"
  }
}
```

### Get All Doctors by Hospital
```http
GET /doctor/hospital/{hospitalId}

Response: 200 OK
[
  {
    "id": "...",
    "name": "Dr. Sarah Johnson",
    "email": "sarah@example.com",
    "specialization": "Cardiologist",
    "phone": "9876543211",
    "experience": 15,
    "status": "active",
    "profileImage": "/uploads/doctors/...",
    "createdAt": "2025-11-14T..."
  },
  ...
]
```

### Get Single Doctor
```http
GET /doctor/{doctorId}

Response: 200 OK
{
  "id": "doctor_id",
  "name": "Dr. Sarah Johnson",
  "email": "sarah@example.com",
  "specialization": "Cardiologist",
  "phone": "9876543211",
  "experience": 15,
  "status": "active",
  "bio": "Expert in cardiology",
  "profileImage": "/uploads/doctors/...",
  "hospital": {
    "id": "hospital_id",
    "hospitalName": "City General Hospital"
  },
  "createdAt": "2025-11-14T..."
}
```

### Update Doctor Profile
```http
PUT /doctor/{doctorId}
Authorization: Bearer <doctor_or_hospital_token>
Content-Type: application/json

{
  "bio": "Updated bio",
  "experience": 16,
  "phone": "9876543212"
}

Response: 200 OK
{
  "message": "Doctor profile updated successfully",
  "doctor": { ...updated_doctor }
}
```

### Upload Doctor Profile Image
```http
PUT /doctor/upload-photo/{doctorId}
Content-Type: multipart/form-data

Files:
- profileImage: <image_file>

Response: 200 OK
{
  "message": "Profile image updated",
  "doctor": { ...updated_doctor }
}
```

### Delete Doctor
```http
DELETE /doctor/{doctorId}
Authorization: Bearer <hospital_token>

Response: 200 OK
{
  "message": "Doctor removed successfully and notification sent"
}

Effect: 
- Deletes doctor from DB
- Sends removal email to doctor
- Decrements hospital's totalDoctors
```

### Get Doctor's Appointments
```http
GET /doctor/{doctorId}/appointments

Response: 200 OK
[
  {
    "id": "appointment_id",
    "date": "2025-11-20",
    "time": "10:00",
    "tokenNumber": 1,
    "queueStatus": "Generated",
    "patientId": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210"
    },
    "hospitalId": {
      "hospitalName": "City General Hospital"
    }
  },
  ...
]
```

### Get Doctor's Patients
```http
GET /doctor/{doctorId}/patients

Response: 200 OK
{
  "patientCount": 5,
  "patientIds": ["patient_id_1", "patient_id_2", ...]
}
```

---

## 🏥 Hospital Routes

### Get Hospital Details
```http
GET /hospital/{hospitalId}

Response: 200 OK
{
  "id": "hospital_id",
  "hospitalName": "City General Hospital",
  "licenseNo": "HOS123456",
  "city": "Mumbai",
  "state": "Maharashtra",
  "address": "123 Hospital St",
  "phone": "9876543210",
  "email": "hospital@city.com",
  "verified": true,
  "profileImage": "/uploads/hospitals/...",
  "description": "Leading hospital",
  "totalDoctors": 5,
  "doctorCount": 5,
  "createdAt": "2025-11-14T..."
}
```

### List All Verified Hospitals
```http
GET /hospital

Response: 200 OK
[
  { ...hospital_1 },
  { ...hospital_2 },
  ...
]
```

### Update Hospital Details
```http
PUT /hospital/{hospitalId}
Authorization: Bearer <hospital_token>
Content-Type: application/json

{
  "phone": "9876543211",
  "description": "Updated description",
  "state": "Maharashtra"
}

Response: 200 OK
{
  "message": "Hospital details updated successfully",
  "hospital": { ...updated_hospital }
}
```

### Upload Hospital Profile Image
```http
PUT /hospital/{hospitalId}/upload-photo
Content-Type: multipart/form-data

Files:
- profileImage: <image_file>

Response: 200 OK
{
  "message": "Hospital profile image updated",
  "hospital": { ...updated_hospital }
}
```

### Verify Hospital
```http
PATCH /hospital/{hospitalId}/verify

Response: 200 OK
{
  "message": "Hospital verified successfully",
  "hospital": { ...hospital with verified: true }
}
```

### Get Hospital's Doctors
```http
GET /hospital/{hospitalId}/doctors

Response: 200 OK
[
  { ...doctor_1 },
  { ...doctor_2 },
  ...
]
```

### Delete Hospital
```http
DELETE /hospital/{hospitalId}
Authorization: Bearer <hospital_token>

Response: 200 OK
{
  "message": "Hospital and all associated doctors deleted successfully"
}

Effect:
- Deletes hospital
- Deletes all associated doctors
```

---

## 👤 Patient Routes

### Get Patient Details
```http
GET /patient/{patientId}

Response: 200 OK
{
  "id": "patient_id",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "gender": "Male",
  "age": 30,
  "profileImage": "/uploads/patients/...",
  "payments": [...],
  "appointmentCount": 2,
  "createdAt": "2025-11-14T..."
}
```

### Update Patient Profile
```http
PUT /patient/{patientId}
Authorization: Bearer <patient_token>
Content-Type: application/json

{
  "phone": "9876543211",
  "age": 31
}

Response: 200 OK
{
  "message": "Profile updated successfully",
  "patient": { ...updated_patient }
}
```

### Upload Patient Profile Image
```http
PUT /patient/upload-photo/{patientId}
Content-Type: multipart/form-data

Files:
- profileImage: <image_file>

Response: 200 OK
{
  "message": "Image uploaded successfully",
  "patient": { ...updated_patient }
}
```

### Get Patient's Appointments
```http
GET /patient/{patientId}/appointments

Response: 200 OK
[
  {
    "id": "appointment_id",
    "date": "2025-11-20",
    "time": "10:00",
    "tokenNumber": 1,
    "queueStatus": "Generated",
    "status": "upcoming",
    "reason": "Heart checkup",
    "doctorId": {
      "name": "Dr. Sarah Johnson",
      "specialization": "Cardiologist",
      "phone": "9876543211",
      "profileImage": "..."
    },
    "hospitalId": {
      "hospitalName": "City General Hospital",
      "city": "Mumbai"
    }
  },
  ...
]
```

### Delete Patient Account
```http
DELETE /patient/{patientId}
Authorization: Bearer <patient_token>

Response: 200 OK
{
  "message": "Patient account deleted successfully"
}

Effect:
- Deletes patient
- Deletes all associated appointments
```

---

## 📅 Appointment Routes

### Book Appointment
```http
POST /appointments/book
Content-Type: application/json

{
  "patientId": "patient_id",
  "doctorId": "doctor_id",
  "hospitalId": "hospital_id",
  "date": "2025-11-20",
  "time": "10:00",
  "reason": "Heart checkup"
}

Response: 201 Created
{
  "message": "✅ Appointment booked successfully",
  "appointment": {
    "id": "appointment_id",
    "patientId": { "name": "...", "email": "..." },
    "doctorId": { "name": "...", "specialization": "..." },
    "date": "2025-11-20",
    "time": "10:00",
    "reason": "Heart checkup",
    "tokenNumber": 1,
    "queueStatus": "Generated",
    "estimatedWait": "10 minutes",
    "status": "upcoming"
  }
}

Effect: Email sent to patient with confirmation
```

### Get Single Appointment
```http
GET /appointments/{appointmentId}

Response: 200 OK
{
  "id": "appointment_id",
  "date": "2025-11-20",
  "time": "10:00",
  "tokenNumber": 1,
  "queueStatus": "Generated",
  "status": "upcoming",
  // ... full appointment details
}
```

### Get Patient's Appointments
```http
GET /appointments/patient/{patientId}

Response: 200 OK
[
  { ...appointment_1 },
  { ...appointment_2 },
  ...
]
```

### Update Appointment
```http
PUT /appointments/{appointmentId}
Content-Type: application/json

{
  "reason": "Updated reason",
  "date": "2025-11-21"
}

Response: 200 OK
{
  "message": "Appointment updated successfully",
  "appointment": { ...updated_appointment }
}
```

### Update Queue Status
```http
PATCH /appointments/update-status/{appointmentId}
Content-Type: application/json

{
  "queueStatus": "Doctor Called"
}

Valid values: "Generated", "Waiting", "Doctor Called", "Completed"

Response: 200 OK
{
  "message": "Queue status updated",
  "appointment": { ...updated_appointment }
}
```

### Complete Appointment
```http
PATCH /appointments/complete/{appointmentId}

Response: 200 OK
{
  "message": "✅ Appointment marked as completed",
  "appointment": {
    ...
    "status": "completed",
    "queueStatus": "Completed"
  }
}
```

### Cancel Appointment
```http
DELETE /appointments/{appointmentId}

Response: 200 OK
{
  "message": "Appointment cancelled successfully"
}

Effect: Sends cancellation email to patient
```

### Book Emergency Appointment
```http
POST /appointments/emergency
Content-Type: application/json

{
  "patientId": "patient_id",
  "doctorId": "doctor_id",
  "hospitalId": "hospital_id",
  "reason": "Emergency case"
}

Response: 201 Created
{
  "message": "🚨 Emergency appointment created successfully",
  "appointment": {
    ...
    "isEmergency": true,
    "priority": "emergency",
    "tokenNumber": 0
  }
}

Note: Uses current date and time, no queue waiting
```

### Get Doctor's Appointments
```http
GET /appointments/doctor/{doctorId}/all

Response: 200 OK
[
  { ...appointment_1 },
  { ...appointment_2 },
  ...
]
```

---

## 🔄 Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "message": "All required fields must be provided"
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "message": "Not authorized to perform this action"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "message": "Server error",
  "error": "Error details"
}
```

---

## 📝 Request Headers

### Required for Protected Endpoints
```
Authorization: Bearer <jwt_token>
Cookie: token=<jwt_token>
```

### Content Types
```
Content-Type: application/json (for JSON)
Content-Type: multipart/form-data (for file uploads)
```

---

## 🔑 Common Query Parameters

### Pagination (Future)
```
GET /endpoint?page=1&limit=10
```

### Filters (Future)
```
GET /doctor/hospital/{id}?status=active&specialization=Cardiologist
```

---

**Version**: 1.0
**Last Updated**: November 14, 2025

---

## 🚀 Quick Test with cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@example.com","password":"password123"}'

# Book appointment
curl -X POST http://localhost:5000/api/appointments/book \
  -H "Content-Type: application/json" \
  -d '{"patientId":"id","doctorId":"id","hospitalId":"id","date":"2025-11-20","time":"10:00","reason":"Checkup"}'

# Get appointments
curl http://localhost:5000/api/appointments/patient/{patientId}
```
