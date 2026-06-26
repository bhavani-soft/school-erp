import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDatabase } from '../context/DatabaseContext';
import { BookOpen, Mail, Lock, Eye, EyeOff, ShieldAlert, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login, error } = useAuth();
  const { schoolName, schoolLogo } = useDatabase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPw) => {
    setEmail(demoEmail);
    setPassword(demoPw);
    setIsSubmitting(true);
    try {
      await login(demoEmail, demoPw);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-backdrop"></div>
      
      <div className="login-container glass-card animate-fade-in">
        <div className="login-brand">
          <div className="brand-logo">
            {schoolLogo ? (
              <img src={schoolLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
            ) : (
              <BookOpen size={30} className="logo-icon" />
            )}
          </div>
          <h1 style={{ fontSize: '1.75rem', wordBreak: 'break-word', padding: '0 0.5rem' }}>{schoolName}</h1>
          <p>Next-Gen School ERP System</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-banner">
              <ShieldAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@school.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                required
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="btn-toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-submit">
            {isSubmitting ? "Authenticating..." : "Sign In"}
            {!isSubmitting && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="demo-accounts">
          <h3>Quick Demo Logins</h3>
          <div className="demo-buttons-grid">
            <button 
              onClick={() => handleDemoLogin('superadmin@school.com', 'superadmin123')}
              className="demo-btn superadmin"
            >
              <span>SuperAdmin</span>
              <span className="demo-sub">superadmin@school.com</span>
            </button>
            <button 
              onClick={() => handleDemoLogin('admin@school.com', 'admin123')}
              className="demo-btn admin"
            >
              <span>Admin</span>
              <span className="demo-sub">admin@school.com</span>
            </button>
            <button 
              onClick={() => handleDemoLogin('teacher1@school.com', 'teacher123')}
              className="demo-btn teacher"
            >
              <span>Teacher</span>
              <span className="demo-sub">teacher1@school.com</span>
            </button>
            <button 
              onClick={() => handleDemoLogin('parent@school.com', 'parent123')}
              className="demo-btn parent"
            >
              <span>Parent</span>
              <span className="demo-sub">parent@school.com</span>
            </button>
            <button 
              onClick={() => handleDemoLogin('staff@school.com', 'staff123')}
              className="demo-btn staff"
            >
              <span>Staff</span>
              <span className="demo-sub">staff@school.com</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          width: 100vw;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          background: #060913;
          padding: 1.5rem;
          overflow: hidden;
        }

        .login-backdrop {
          position: absolute;
          inset: 0;
          background-image: 
            radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.1) 0%, transparent 40%);
          z-index: 1;
        }

        .login-container {
          width: 100%;
          max-width: 460px;
          z-index: 10;
          padding: 2.5rem;
          background: rgba(15, 22, 42, 0.7);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-brand {
          text-align: center;
          margin-bottom: 2rem;
        }

        .login-brand .brand-logo {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          width: 60px;
          height: 60px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
          box-shadow: 0 8px 24px rgba(99, 102, 241, 0.4);
        }

        .login-brand h1 {
          font-size: 2rem;
          background: linear-gradient(to right, #ffffff, #c084fc);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .login-brand p {
          color: var(--text-secondary);
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }

        .error-banner {
          background: rgba(244, 63, 94, 0.1);
          border: 1px solid rgba(244, 63, 94, 0.2);
          color: var(--danger);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          margin-bottom: 1.5rem;
        }

        .input-with-icon {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .input-with-icon .input-field {
          padding-left: 2.5rem;
        }

        .btn-toggle-pw {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
        }

        .btn-toggle-pw:hover {
          color: var(--text-primary);
        }

        .btn-submit {
          width: 100%;
          margin-top: 1.5rem;
          padding: 0.875rem;
          font-size: 0.95rem;
        }

        .demo-accounts {
          margin-top: 2rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 1.5rem;
        }

        .demo-accounts h3 {
          font-size: 0.8125rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          text-align: center;
          margin-bottom: 1rem;
        }

        .demo-buttons-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.6rem;
        }

        .demo-btn {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding: 0.6rem 0.8rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition-smooth);
          color: var(--text-primary);
        }

        .demo-btn span {
          font-size: 0.8125rem;
          font-weight: 700;
        }

        .demo-btn .demo-sub {
          font-size: 0.6875rem;
          color: var(--text-muted);
          font-weight: 400;
        }

        .demo-btn:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.15);
          transform: translateY(-1px);
        }

        .demo-btn.superadmin:hover { border-color: rgba(239, 68, 68, 0.4); }
        .demo-btn.admin:hover { border-color: rgba(99, 102, 241, 0.4); }
        .demo-btn.teacher:hover { border-color: rgba(168, 85, 247, 0.4); }
        .demo-btn.parent:hover { border-color: rgba(16, 185, 129, 0.4); }
        .demo-btn.staff:hover { border-color: rgba(14, 165, 233, 0.4); }
      `}</style>
    </div>
  );
}
