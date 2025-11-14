import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import HowItWorksSection from './components/HowItWorksSection';
import AboutSection from './components/AboutSection';
import ImpactSection from './components/ImpactSection';
import ContactFooter from './components/ContactFooter';
import LoginPage from "./components/LoginPage";
import SignupPage from "./components/SignupPage";
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import ForgotPassword from './components/ForgotPassword';
import PatientDashboard from './components/PatientDashboard';
import PatientProfile from './components/PatientProfile';
import PatientSettings from './components/PatientSettings';
import HospitalDashboard from './components/HospitalDashboard';
import DoctorDashboardMain from './components/DoctorDashboardMain';
import DDashboard from "./components/pages/DDashboard";
import MyPatients from "./components/pages/MyPatients";
import DQueue from "./components/pages/DQueue";
import Prescriptions from "./components/pages/Prescreptions";
import Reports from "./components/pages/Reports";
import DProfile from "./components/pages/DProfile";
import BookAppointment from "./components/pages/BookAppointment";

const Router = createBrowserRouter([
  {
    path: "/",
    element: <>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <AboutSection />
      <ImpactSection />
      <ContactFooter />
    </>
  },

  {
    path: "/login",
    element: (
      <>
        <LoginPage />
      </>
    ),
  },

  {
    path: "/signup",
    element: (
      <>
        <SignupPage />
      </>
    ),
  },
  {
    path:"/forgot",
    element:<>
    <ForgotPassword />
    </>
  },
  {
    path:"/patient/:id",
    element:<>
    <PatientDashboard />
    </>
    
  },
  {
    path:"/patient/:id/profile",
    element:<>
    <PatientProfile />
    </>
  },
  {
    path:"/patient/:id/settings",
    element:<>
    <PatientSettings />
    </>
  },
  {
    path:"/patient/:patientId/book-appointment",
    element:<>
    <BookAppointment />
    </>
  },
  {
    path:"/hospital/:id",
    element:<>
    <HospitalDashboard />
    </>
  },{
    path:"/doctor/:id",
    element: <DoctorDashboardMain />,
    children: [
      { index: true, element: <DDashboard /> },               
      { path: "patients", element: <MyPatients /> },     
      { path: "queue", element: <DQueue /> },         
      { path: "prescriptions", element: <Prescriptions /> },  
      { path: "reports", element: <Reports /> },        
      { path: "profile", element: <DProfile /> },       
    ],
  }
])

function App() {
  return (
    <>
      <RouterProvider router={Router}></RouterProvider>
    </>
  );
}
export default App;



// src/App.jsx

// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// // ==================== IMPORT ALL YOUR PAGES ====================
// import Home from "./components/pages/Home";
// import Login from "./components/pages/Login";
// import Signup from "./components/pages/Signup";
// import PatientDashboard from "./components/pages/PatientDashboard";
// import BookAppointment from "./components/pages/BookAppointment";
// import ForgotPassword from "./components/pages/ForgotPassword";

// // Add other pages if needed…

// function App() {
//   return (
//     <Router>
//       <Routes>
//         {/* Home */}
//         <Route path="/" element={<Home />} />

//         {/* Auth */}
//         <Route path="/login" element={<Login />} />
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/forgot-password" element={<ForgotPassword />} />

//         {/* Patient Dashboard */}
//         <Route path="/patient/:patientId" element={<PatientDashboard />} />

//         {/* 🔥 FIXED: Book appointment route MUST contain patientId */}
//         <Route
//           path="/book-appointment/:patientId"
//           element={<BookAppointment />}
//         />
//       </Routes>
//     </Router>
//   );
// }

// export default App;
