import React, { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';
import { useAuth } from '../context/AuthContext';
import { Bell, Database, Wifi, WifiOff, Calendar } from 'lucide-react';

export default function Header() {
  const { schools, activeSchoolId, changeActiveSchoolContext, isLoading } = useDatabase();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const isSuperAdmin = user?.role === 'SuperAdmin';

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const notifications = [
    { id: 1, text: "Welcome to your EduSphere ERP Dashboard!", type: "info", time: "Just now" },
    { id: 2, text: "Term fees for Grade 5 S1 invoice generated.", type: "warning", time: "1 hour ago" },
    { id: 3, text: "Weekly activity report submitted by Class Teacher.", type: "success", time: "3 hours ago" }
  ];

  return (
    <header className="app-header glass-card">
      <div className="header-left">
        <div className="welcome-section">
          <h3>Welcome Back, {user?.name.split(' ')[0]}</h3>
          <span className="subtitle">Let's manage today's schedule.</span>
        </div>
      </div>

      <div className="header-right">
        <div className="header-date">
          <Calendar size={16} />
          <span>{today}</span>
        </div>

        {/* SuperAdmin School Context Selector */}
        {isSuperAdmin && schools && schools.length > 0 && (
          <div className="school-selector">
            <select 
              value={activeSchoolId} 
              onChange={(e) => changeActiveSchoolContext(e.target.value)}
              className="input-field" 
              style={{ 
                padding: '0.4rem 1.8rem 0.4rem 0.8rem', 
                fontSize: '0.8125rem', 
                height: 'auto', 
                minWidth: '220px', 
                borderRadius: '9999px', 
                background: 'rgba(255,255,255,0.05)', 
                border: '1px solid rgba(255,255,255,0.1)', 
                color: 'white',
                cursor: 'pointer'
              }}
            >
              {schools.map(s => (
                <option key={s.id} value={s.id} style={{ background: '#0f172a', color: 'white' }}>{s.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Database Status Indicator */}
        <div className="db-status-badge live">
          <Database size={14} />
          <span>PostgreSQL Active</span>
          <span className="pulse-dot"></span>
        </div>

        {/* Notifications */}
        <div className="notification-trigger" onClick={() => setShowNotifications(!showNotifications)}>
          <button className="btn-icon">
            <Bell size={18} />
            <span className="bell-badge"></span>
          </button>

          {showNotifications && (
            <div className="notifications-dropdown glass-card animate-fade-in">
              <div className="dropdown-header">
                <h4>Notifications</h4>
                <span>Mark all as read</span>
              </div>
              <div className="dropdown-body">
                {notifications.map(n => (
                  <div key={n.id} className="notification-item">
                    <div className={`n-dot ${n.type}`}></div>
                    <div className="n-content">
                      <p>{n.text}</p>
                      <span>{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .app-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 2rem;
          border-radius: 0;
          border-left: none;
          border-top: none;
          border-right: none;
          background: rgba(10, 15, 30, 0.4);
          position: sticky;
          top: 0;
          z-index: 90;
        }

        .welcome-section h3 {
          font-size: 1.15rem;
          font-weight: 700;
        }

        .welcome-section .subtitle {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .header-date {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          color: var(--text-secondary);
          background: rgba(255, 255, 255, 0.03);
          padding: 0.4rem 0.8rem;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .db-status-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          padding: 0.4rem 0.8rem;
          border-radius: 9999px;
          font-weight: 600;
          position: relative;
        }

        .db-status-badge.live {
          background: rgba(16, 185, 129, 0.1);
          color: var(--success);
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .db-status-badge.mock {
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
          border: 1px solid rgba(99, 102, 241, 0.2);
        }

        .pulse-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }

        .db-status-badge.live .pulse-dot {
          background: var(--success);
          box-shadow: 0 0 8px var(--success);
          animation: pulse 2s infinite;
        }

        .db-status-badge.mock .pulse-dot {
          background: var(--primary);
          box-shadow: 0 0 8px var(--primary);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(0.9); opacity: 0.6; }
          50% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(0.9); opacity: 0.6; }
        }

        .notification-trigger {
          position: relative;
        }

        .btn-icon {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-primary);
          cursor: pointer;
          position: relative;
          transition: var(--transition-smooth);
        }

        .btn-icon:hover {
          background: rgba(255, 255, 255, 0.08);
          color: white;
        }

        .bell-badge {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--danger);
          box-shadow: 0 0 4px var(--danger);
        }

        .notifications-dropdown {
          position: absolute;
          top: 45px;
          right: 0;
          width: 320px;
          padding: 1rem;
          z-index: 1000;
          background: #0f172a;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
        }

        .dropdown-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .dropdown-header h4 {
          font-size: 0.9rem;
        }

        .dropdown-header span {
          font-size: 0.7rem;
          color: var(--primary);
          cursor: pointer;
        }

        .dropdown-body {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .notification-item {
          display: flex;
          gap: 0.75rem;
          font-size: 0.8rem;
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          transition: var(--transition-smooth);
        }

        .notification-item:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .n-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          margin-top: 5px;
          flex-shrink: 0;
        }

        .n-dot.info { background: var(--info); }
        .n-dot.warning { background: var(--warning); }
        .n-dot.success { background: var(--success); }

        .n-content p {
          color: var(--text-primary);
          line-height: 1.3;
          margin-bottom: 0.15rem;
        }

        .n-content span {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        @media (max-width: 768px) {
          .app-header {
            padding: 1rem;
          }
          .welcome-section {
            display: none;
          }
          .header-date {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}
