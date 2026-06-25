import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import PremiumModal from './components/PremiumModal';

// Pages lazy/direct imports
import Login from './pages/Login';
import Register from './pages/Register';
import JobsList from './pages/JobsList';
import JobDetail from './pages/JobDetail';
import DashboardRouter from './pages/DashboardRouter';
import Chat from './pages/Chat';

// Seeker Pages
import Profile from './pages/seeker/Profile';
import Applications from './pages/seeker/Applications';
import AIResumeReview from './pages/seeker/AIResumeReview';
import AICareerRoadmap from './pages/seeker/AICareerRoadmap';
import AIMockInterview from './pages/seeker/AIMockInterview';

// Recruiter Pages
import CompanyProfile from './pages/recruiter/CompanyProfile';
import PostJob from './pages/recruiter/PostJob';
import ManageJobs from './pages/recruiter/ManageJobs';
import JobApplicants from './pages/recruiter/JobApplicants';

// Agency Pages
import AgencyProfile from './pages/agency/AgencyProfile';
import Clients from './pages/agency/Clients';

// Admin Pages
import Verifications from './pages/admin/Verifications';
import Users from './pages/admin/Users';

export default function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const location = useLocation();

  // Pages where we don't want the default navbar/sidebar layout
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      {!isAuthPage && <Navbar onOpenPremium={() => setPremiumOpen(true)} />}
      
      <div className="flex flex-1">
        {isAuthenticated && !isAuthPage && <Sidebar role={user?.role} />}
        
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          <Routes>
            {/* Public search routes */}
            <Route path="/" element={<Navigate to="/jobs" />} />
            <Route path="/jobs" element={<JobsList />} />
            <Route path="/jobs/:id" element={<JobDetail />} />

            {/* Auth */}
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={isAuthenticated ? <DashboardRouter /> : <Navigate to="/login" />} />
            <Route path="/chat" element={isAuthenticated ? <Chat /> : <Navigate to="/login" />} />

            {/* Seeker Dashboard options */}
            <Route path="/profile" element={isAuthenticated && user?.role === 'seeker' ? <Profile /> : <Navigate to="/login" />} />
            <Route path="/applications" element={isAuthenticated && user?.role === 'seeker' ? <Applications /> : <Navigate to="/login" />} />
            <Route path="/ai-review" element={isAuthenticated && user?.role === 'seeker' ? <AIResumeReview /> : <Navigate to="/login" />} />
            <Route path="/ai-roadmap" element={isAuthenticated && user?.role === 'seeker' ? <AICareerRoadmap /> : <Navigate to="/login" />} />
            <Route path="/ai-mock" element={isAuthenticated && user?.role === 'seeker' ? <AIMockInterview /> : <Navigate to="/login" />} />

            {/* Recruiter Options */}
            <Route path="/company-profile" element={isAuthenticated && user?.role === 'recruiter' ? <CompanyProfile /> : <Navigate to="/login" />} />
            <Route path="/post-job" element={isAuthenticated && (user?.role === 'recruiter' || user?.role === 'agency') ? <PostJob /> : <Navigate to="/login" />} />
            <Route path="/recruiter-jobs" element={isAuthenticated && user?.role === 'recruiter' ? <ManageJobs /> : <Navigate to="/login" />} />
            <Route path="/recruiter-jobs/:id/applicants" element={isAuthenticated && user?.role === 'recruiter' ? <JobApplicants /> : <Navigate to="/login" />} />

            {/* Agency Options */}
            <Route path="/agency-profile" element={isAuthenticated && user?.role === 'agency' ? <AgencyProfile /> : <Navigate to="/login" />} />
            <Route path="/agency-clients" element={isAuthenticated && user?.role === 'agency' ? <Clients /> : <Navigate to="/login" />} />

            {/* Admin Options */}
            <Route path="/admin/verifications" element={isAuthenticated && user?.role === 'admin' ? <Verifications /> : <Navigate to="/login" />} />
            <Route path="/admin/users" element={isAuthenticated && user?.role === 'admin' ? <Users /> : <Navigate to="/login" />} />
            <Route path="/admin/subscriptions" element={isAuthenticated && user?.role === 'admin' ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>

      {!isAuthPage && <Footer />}

      <PremiumModal isOpen={premiumOpen} onClose={() => setPremiumOpen(false)} />
    </div>
  );
}
