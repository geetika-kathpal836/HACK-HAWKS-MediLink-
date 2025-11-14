# 🏥 MediLink - Healthcare Management System

A complete healthcare management platform connecting patients, hospitals, and doctors with dynamic appointment scheduling, queue management, and real-time notifications.

![Version](https://img.shields.io/badge/Version-1.0-blue.svg)
![Status](https://img.shields.io/badge/Status-Active-green.svg)
![License](https://img.shields.io/badge/License-MIT-brightgreen.svg)

---

## 🌟 Features

### 👤 Patient Features
- ✅ User-friendly signup and login
- ✅ Browse hospitals and doctors
- ✅ Book appointments with auto-generated token numbers
- ✅ View appointment history and status
- ✅ Receive email confirmations
- ✅ Update profile and upload picture
- ✅ Emergency appointment booking
- ✅ Payment tracking

### 🏥 Hospital Features
- ✅ Register and manage hospital profile
- ✅ Add, edit, and remove doctors
- ✅ View doctor list and details
- ✅ Manage appointments
- ✅ Track patient statistics
- ✅ View revenue and performance metrics
- ✅ Professional dashboard with KPIs

### 👨‍⚕️ Doctor Features
- ✅ Login with credentials from hospital
- ✅ View assigned patients
- ✅ Manage appointment queue
- ✅ Update queue status (Generated → Called → Completed)
- ✅ Access patient records
- ✅ Update profile and specialization details
- ✅ Track appointment history

### 🎯 Admin Features (Coming Soon)
- Hospital verification and approval
- System analytics and reports
- User management
- Billing and payments

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT + httpOnly Cookies
- **File Upload**: Multer
- **Email**: Nodemailer
- **Password Hashing**: bcryptjs

### Frontend
- **Framework**: React 18
- **Router**: React Router v6
- **Styling**: Tailwind CSS + Custom CSS
- **UI Components**: Shadcn/ui
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Notifications**: Sonner
- **Data Visualization**: Recharts

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB
- npm/yarn
- Gmail account (for emails)

### Installation

```bash
# Backend
cd Backend
npm install
# Create .env file with MongoDB URI, JWT_SECRET, email config
npm start

# Frontend (in new terminal)
cd Frontend/MediLink
npm install
npm run dev
```

**Backend**: http://localhost:5000
**Frontend**: http://localhost:5173

---

## 📊 Workflow

### Patient Flow
```
Signup → Login → Browse Hospitals/Doctors 
→ Book Appointment → Get Token # → Email Confirmation
```

### Hospital & Doctor Flow
```
Hospital Signup (Pending) → Admin Verification 
→ Login → Add Doctor (Email Sent) → Doctor Login
```

### Appointment Flow
```
Patient Books → Auto Token Generated 
→ Email Sent → Doctor Updates Queue Status → Completed
```

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `IMPLEMENTATION_GUIDE.md` | Complete architecture & features |
| `API_REFERENCE.md` | All API endpoints with examples |
| `EMAIL_SETUP_GUIDE.md` | Email configuration guide |
| `TESTING_GUIDE.md` | Complete testing workflow |

---

## 🔐 Security

- ✅ JWT authentication with httpOnly cookies
- ✅ Password hashing with bcryptjs
- ✅ Role-based authorization
- ✅ CORS with credentials
- ✅ Hospital verification required

---

## 🗄️ Database

**Collections**: Patients, Hospitals, Doctors, Appointments, Payments

All with:
- MongoDB ObjectId references
- Timestamps (createdAt, updatedAt)
- Proper indexing
- CRUD operations

---

## 📅 CRUD Support

| Entity | Create | Read | Update | Delete |
|--------|--------|------|--------|--------|
| Patient | ✅ | ✅ | ✅ | ✅ |
| Hospital | ✅ | ✅ | ✅ | ✅ |
| Doctor | ✅ | ✅ | ✅ | ✅ |
| Appointment | ✅ | ✅ | ✅ | ✅ |

---

## 🎯 Key Endpoints

### Auth
- `POST /auth/patient-signup`
- `POST /auth/hospital-signup`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`

### Doctor
- `POST /doctor/add` - Add doctor with email
- `GET /doctor/hospital/:id` - Get hospital doctors
- `PUT /doctor/:id` - Update doctor
- `DELETE /doctor/:id` - Remove doctor

### Appointment
- `POST /appointments/book` - Book with auto-token
- `GET /appointments/patient/:id` - Patient appointments
- `PATCH /appointments/update-status/:id` - Update queue

See `API_REFERENCE.md` for complete API documentation.

---

## 💾 Features Implemented

✅ **Authentication**
- Multi-role login (Patient/Hospital/Doctor)
- JWT + httpOnly cookies
- Hospital verification

✅ **Patient Management**
- Full CRUD
- Profile pictures
- Appointment history
- Payment tracking

✅ **Hospital Management**
- Full CRUD
- Doctor management
- Dashboard with KPIs
- Performance metrics

✅ **Doctor Management**
- Add by hospital with email notification
- Full profile management
- Queue management
- Patient assignment

✅ **Appointment System**
- Auto-generated token numbers
- Queue status tracking
- Email confirmations
- Emergency bookings

✅ **Email Notifications**
- Doctor credentials on addition
- Appointment confirmations
- Status updates
- Removal notifications

✅ **UI/UX**
- Gradient designs
- Smooth animations
- Responsive layouts
- Professional dashboards

---

## 🔄 Next Steps

1. **Setup Email**: Follow `EMAIL_SETUP_GUIDE.md`
2. **Start Servers**: Backend + Frontend
3. **Test Workflow**: Use `TESTING_GUIDE.md`
4. **Customize**: Adjust templates and styling

---

## 📞 Support

- Check `IMPLEMENTATION_GUIDE.md` for architecture
- Review `API_REFERENCE.md` for endpoints
- Follow `TESTING_GUIDE.md` for troubleshooting
- Check `EMAIL_SETUP_GUIDE.md` for email issues

---

## 📄 License

MIT License

---
medicine to verify from ocr file or verify medicine images are in medicine images.zip folder
**Last Updated**: November 14, 2025  
**Version**: 1.0 - Complete Core Workflow
