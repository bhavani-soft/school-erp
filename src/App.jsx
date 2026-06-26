import React, { useState, useEffect } from 'react';
import { DatabaseProvider, useDatabase } from './context/DatabaseContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import StaffDashboard from './pages/staff/StaffDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import ParentDashboard from './pages/parent/ParentDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import ErrorBoundary from './components/ErrorBoundary';

function AppContent() {
  const { user, isAuthenticated, logout } = useAuth();
  const { loadData, activeSchoolId, changeActiveSchoolContext, schoolName } = useDatabase();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sync active school context based on user role/school on login
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'SuperAdmin') {
        const cached = localStorage.getItem("active_school_id");
        if (!cached || cached === 'undefined') {
          changeActiveSchoolContext('ALL');
        }
      } else if (user.schoolId && user.schoolId !== 'ALL' && activeSchoolId !== user.schoolId) {
        changeActiveSchoolContext(user.schoolId);
      }
    }
  }, [isAuthenticated, user]);

  // Load all workspace tables once successfully logged in
  useEffect(() => {
    if (isAuthenticated && activeSchoolId) {
      loadData(activeSchoolId);
    }
  }, [isAuthenticated, activeSchoolId]);

  // Reset tab to dashboard on logout or user role change
  useEffect(() => {
    setActiveTab('dashboard');
  }, [user]);


  if (!isAuthenticated) {
    return <Login />;
  }

  const renderDashboardByRole = () => {
    switch (user.role) {
      case 'SuperAdmin':
      case 'Admin':
        return <AdminDashboard activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'Staff':
        return <StaffDashboard activeTab={activeTab} />;
      case 'Student':
        return <StudentDashboard activeTab={activeTab} />;
      case 'Parent':
        return <ParentDashboard activeTab={activeTab} />;
      case 'Teacher':
        return <TeacherDashboard activeTab={activeTab} setActiveTab={setActiveTab} />;
      default:
        return (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h3>Error: Invalid user role access</h3>
          </div>
        );
    }
  };

  const showSidebar = true;

  return (
    <div className="app-container">
      {/* Mobile Top Navigation Bar */}
      {showSidebar && (
        <div className="mobile-header-bar">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="hamburger-btn" style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.25rem'
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>
          </button>
          <span className="mobile-school-name">{schoolName || 'School ERP'}</span>
          <div style={{ width: '40px' }}></div>
        </div>
      )}

      {showSidebar && (
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          mobileOpen={mobileOpen} 
          setMobileOpen={setMobileOpen} 
        />
      )}
      
      {/* Drawer backdrop overlay for mobile */}
      {showSidebar && mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)} 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 9998,
            animation: 'fadeIn 0.2s ease-out forwards'
          }} 
        />
      )}

      <main className="main-content">
        <ErrorBoundary>
          {renderDashboardByRole()}
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <DatabaseProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </DatabaseProvider>
  );
}
