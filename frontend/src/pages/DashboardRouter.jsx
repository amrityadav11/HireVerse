import React from 'react';
import { useSelector } from 'react-redux';
import SeekerDashboard from './seeker/SeekerDashboard';
import RecruiterDashboard from './recruiter/RecruiterDashboard';
import AgencyDashboard from './agency/AgencyDashboard';
import AdminDashboard from './admin/AdminDashboard';

export default function DashboardRouter() {
  const { user } = useSelector((state) => state.auth);

  if (!user) return <div className="text-center py-12">Loading Profile...</div>;

  switch (user.role) {
    case 'seeker':
      return <SeekerDashboard />;
    case 'recruiter':
      return <RecruiterDashboard />;
    case 'agency':
      return <AgencyDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <div className="text-center py-12 text-red-400">Error: Invalid Role Type</div>;
  }
}
