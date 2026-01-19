import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import ReportIssue from './pages/ReportIssue.jsx';
import About from './pages/About.jsx';
import Stories from './pages/Stories.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Profile from './pages/Profile.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import WaterLeakageDashboard from './pages/WaterLeakageDashboard.jsx';
import MyWaterLeakageIssues from './pages/MyWaterLeakageIssues.jsx';
import MyIssues from './pages/MyIssues.jsx';
import './App.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

const App = () => {
  const location = useLocation();
  
  // Force re-render when location changes
  React.useEffect(() => {
    console.log('Route changed to:', location.pathname);
  }, [location]);

  return (
    <div key={location.pathname}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/about" element={<About />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/water-leakage-dashboard" element={<WaterLeakageDashboard />} />
        <Route path="/my-water-leakage-issues" element={<MyWaterLeakageIssues />} />
        <Route path="/my-issues" element={<MyIssues />} />
      </Routes>
    </div>
  );
};

export default App;
