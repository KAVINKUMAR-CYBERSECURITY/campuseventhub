import React from 'react';
import { useAuth } from '../context/AuthContext';
import StudentDashboard from './StudentDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const { user } = useAuth();
  if (user?.role === 'college_admin' || user?.role === 'super_admin') return <AdminDashboard />;
  return <StudentDashboard />;
};

export default Dashboard;
