import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDatabase } from '../context/DatabaseContext';
import { 
  LayoutDashboard, Users, BookOpen, UserCheck, 
  IndianRupee, Activity, FileText, Database, 
  LogOut, ClipboardList, BookCheck, ShieldAlert, ClipboardCheck,
  GraduationCap, Megaphone, CalendarClock, Ticket, Package, FileSpreadsheet,
  Settings, Building, User, Bus, Mail, TrendingUp, Award, HelpCircle, Receipt, ChevronDown, ChevronLeft, ChevronRight, ShieldCheck
} from 'lucide-react';

// Define the comprehensive nested menu items for Admin
const adminMenus = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  {
    id: 'student',
    label: 'Student',
    icon: GraduationCap,
    subItems: [
      { id: 'student-admit', label: 'Admit Student' },
      { id: 'student-update', label: 'Update Student' },
      { id: 'student-promotion', label: 'Student Promotion' },
      { id: 'student-transfer', label: 'Student Transfer' }
    ]
  },
  {
    id: 'employee',
    label: 'Employee',
    icon: Users,
    subItems: [
      { id: 'employee-manage', label: 'Manage Employees' },
      { id: 'employee-transfer', label: 'Manage Transfer' },
      { id: 'employee-promotion', label: 'Manage Promotion' },
      { id: 'employee-designations', label: 'Manage Designations' }
    ]
  },
  {
    id: 'academic',
    label: 'Academic',
    icon: BookOpen,
    subItems: [
      { id: 'academic-classes', label: 'Manage Classes' },
      { id: 'academic-sections', label: 'Manage Sections' },
      { id: 'academic-teachers', label: 'Manage Teachers' },
      { id: 'academic-timetable', label: 'Manage Time Table' },
      { id: 'academic-timetable-arrange', label: 'Time Table Arrangement' },
      { id: 'academic-timetable-report', label: 'Time Table Report' },
      { id: 'academic-syllabus', label: 'Syllabus & Study Material' }
    ]
  },
  {
    id: 'fee',
    label: 'Fee',
    icon: IndianRupee,
    subItems: [
      { id: 'fee-receipt', label: 'Fee Receipt' },
      { id: 'fee-invoice', label: 'Fee Invoice' },
      { id: 'fee-structure', label: 'Fee Structure' },
      { id: 'fee-heads', label: 'Fee Heads' },
      { id: 'fee-transport-fare', label: 'Transport Fare' }
    ]
  },
  {
    id: 'idcard',
    label: 'Identity Card',
    icon: Ticket,
    subItems: [
      { id: 'idcard-student', label: 'Student Idcard' },
      { id: 'idcard-design', label: 'Idcard Design' }
    ]
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: Mail,
    subItems: [
      { id: 'messages-app', label: 'App Message' },
      { id: 'messages-send-sms', label: 'Send New SMS' },
      { id: 'messages-sms-report', label: 'SMS Report' },
      { id: 'messages-group', label: 'Manage Group' }
    ]
  },
  { id: 'noticeboard', label: 'Noticeboard', icon: Megaphone },
  { id: 'report', label: 'Report', icon: FileSpreadsheet },
  {
    id: 'enquiry',
    label: 'Enquiry Management',
    icon: HelpCircle,
    subItems: [
      { id: 'enquiry-manage', label: 'Manage Enquiry' },
      { id: 'enquiry-add', label: 'Add New Enquiry' }
    ]
  },
  {
    id: 'exam',
    label: 'Exam Module',
    icon: ClipboardList,
    subItems: [
      { id: 'exam-new', label: 'New Exam' },
      { id: 'exam-update', label: 'Update Exam' },
      { id: 'exam-grade-type', label: 'Grade Type' }
    ]
  },
  {
    id: 'finance',
    label: 'Finance Management',
    icon: TrendingUp,
    subItems: [
      { id: 'finance-income', label: 'Income' },
      { id: 'finance-expenditure', label: 'Expenditure' },
      { id: 'finance-major-head', label: 'Major Head' },
      { id: 'finance-sub-major-head', label: 'Sub Major Head' },
      { id: 'finance-minor-head', label: 'Minor Head' }
    ]
  },
  {
    id: 'reportcard',
    label: 'Report Card',
    icon: Award,
    subItems: [
      { id: 'reportcard-element', label: 'Report Card Element' },
      { id: 'reportcard-download', label: 'Report Card Download' },
      { id: 'reportcard-marks', label: 'Marks List' }
    ]
  },
  {
    id: 'transport',
    label: 'Transport Module',
    icon: Bus,
    subItems: [
      { id: 'transport-duty', label: 'Duty Roster' },
      { id: 'transport-route', label: 'Manage Route' },
      { id: 'transport-trip', label: 'Manage Trip' },
      { id: 'transport-vehicle', label: 'Manage Vehicle' },
      { id: 'transport-place', label: 'Transport Place' }
    ]
  },
  {
    id: 'library',
    label: 'Library Module',
    icon: BookCheck,
    subItems: [
      { id: 'library-books', label: 'Manage Books' },
      { id: 'library-requests', label: 'Issue & Return' }
    ]
  },
  {
    id: 'compliance',
    label: 'Statutory Compliance',
    icon: ShieldCheck,
    subItems: [
      { id: 'compliance-dpdp', label: 'DPDP Privacy' },
      { id: 'compliance-nep', label: 'NEP 2020 Guidelines' },
      { id: 'compliance-gov', label: 'Gov Reporting & Tax' },
      { id: 'compliance-transport', label: 'Transport Safety' }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    subItems: [
      { id: 'settings-school', label: 'School Settings' },
      { id: 'settings-master', label: 'Master Entries' }
    ]
  },
  { id: 'eod-audit', label: 'EOD Auditing Desk', icon: FileSpreadsheet },
  { id: 'admin-profile', label: 'Admin Profile', icon: User },
  { id: 'billing', label: 'Billing', icon: Receipt }
];

const serviceByMenuId = {
  student: 'Admissions',
  fee: 'Fees',
  academic: 'Academics',
  exam: 'Academics',
  finance: 'Fees',
  reportcard: 'Academics',
  transport: 'Fees',
  noticeboard: 'Notices',
  library: 'Academics',
  'eod-audit': 'Academics'
};

// ─── School Selector Box (matches light sidebar theme) ─────────────────────
function SchoolSelectorBox({ schools, activeSchoolId, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const allOption = { id: 'ALL', name: 'Global Overview', isGlobal: true };
  const options = [allOption, ...(schools || [])];
  const active = options.find(s => s.id === (activeSchoolId || 'ALL')) || allOption;
  const isLoading = !schools || schools.length === 0;

  return (
    <div ref={ref} style={{
      marginBottom: '1.5rem',
      paddingBottom: '1.5rem',
      borderBottom: '1px solid var(--border-color)',
      position: 'relative'
    }}>
      {/* Section Label — same style as sidebar-nav-section h3 */}
      <div style={{
        fontSize: '0.6875rem',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
        letterSpacing: '0.05em',
        marginBottom: '0.5rem',
        paddingLeft: '0.25rem',
        fontWeight: 600
      }}>
        School Context
      </div>

      {/* Selector trigger — same card style as .sidebar-user */}
      <button
        onClick={() => !isLoading && setOpen(o => !o)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '0.625rem',
          padding: '0.625rem 0.75rem',
          background: open ? 'var(--primary-light)' : 'var(--bg-card-alt)',
          border: open
            ? '1px solid var(--primary-border)'
            : '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          cursor: isLoading ? 'default' : 'pointer',
          transition: 'all 0.2s ease',
          textAlign: 'left',
          outline: 'none',
          boxShadow: open ? '0 0 0 3px var(--primary-light)' : 'none',
          fontFamily: 'var(--font-sans)'
        }}
      >
        {/* Icon pill — same as user-avatar */}
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: active.isGlobal ? 'var(--primary-light)' : 'rgba(16,185,129,0.1)',
          border: active.isGlobal ? '1px solid var(--primary-border)' : '1px solid rgba(16,185,129,0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1rem',
          flexShrink: 0
        }}>
          {active.isGlobal ? '🌐' : '🏫'}
        </div>

        {/* Text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {isLoading ? (
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Loading...
            </span>
          ) : (
            <>
              <div style={{
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: open ? 'var(--primary)' : 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: 1.3
              }}>
                {active.name}
              </div>
              <div style={{
                fontSize: '0.6875rem',
                color: 'var(--text-secondary)',
                fontWeight: 500
              }}>
                {active.isGlobal ? 'All Schools' : 'School Portal'}
              </div>
            </>
          )}
        </div>

        {/* Chevron — same muted color as sidebar text */}
        <ChevronDown
          size={14}
          style={{
            color: open ? 'var(--primary)' : 'var(--text-muted)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s ease, color 0.2s ease',
            flexShrink: 0
          }}
        />
      </button>

      {/* Dropdown Panel — white card, same shadow as modals */}
      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          right: 0,
          background: '#ffffff',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 10000,
          overflow: 'hidden',
          animation: 'dropdownSlide 0.15s ease'
        }}>
          {/* Panel header */}
          <div style={{
            padding: '0.5rem 0.75rem',
            borderBottom: '1px solid var(--border-color)',
            fontSize: '0.6875rem',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Select School
          </div>

          {/* Options list */}
          <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
            {options.map((school) => {
              const isActive = (activeSchoolId || 'ALL') === school.id;
              return (
                <button
                  key={school.id}
                  onClick={() => { onSelect(school.id); setOpen(false); }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.55rem 0.75rem',
                    background: isActive ? 'var(--primary-light)' : 'transparent',
                    border: 'none',
                    borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.15s',
                    outline: 'none',
                    fontFamily: 'var(--font-sans)'
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--bg-card-alt)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  {/* Icon */}
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: 'var(--radius-sm)',
                    background: school.isGlobal ? 'var(--primary-light)' : 'rgba(16,185,129,0.1)',
                    border: school.isGlobal ? '1px solid var(--primary-border)' : '1px solid rgba(16,185,129,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8rem',
                    flexShrink: 0
                  }}>
                    {school.isGlobal ? '🌐' : '🏫'}
                  </div>

                  {/* Name + plan */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.8125rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? 'var(--primary)' : 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {school.name}
                    </div>
                    {!school.isGlobal && school.plan && (
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        {school.plan} Plan
                      </div>
                    )}
                  </div>

                  {/* Active dot */}
                  {isActive && (
                    <div style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      background: 'var(--primary)',
                      flexShrink: 0
                    }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) {

  const { user, logout } = useAuth();
  const { schoolName, schoolLogo, isServiceEnabled, schools, activeSchoolId, changeActiveSchoolContext } = useDatabase();
  const [expandedMenus, setExpandedMenus] = useState({});
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;

  const isAdminOrSuperAdmin = user.role === 'Admin' || user.role === 'SuperAdmin';

  // Toggle dropdown expansion (enforce only one dropdown opened at once)
  const toggleMenu = (menuId) => {
    setExpandedMenus(prev => {
      const isCurrentlyExpanded = prev[menuId];
      return {
        [menuId]: !isCurrentlyExpanded
      };
    });
  };

  // Auto-expand menu on load if one of its sub-items is active (enforce only one dropdown opened at once)
  useEffect(() => {
    if (isAdminOrSuperAdmin) {
      const activeParent = adminMenus.find(m => m.subItems && m.subItems.some(sub => sub.id === activeTab));
      if (activeParent) {
        setExpandedMenus({
          [activeParent.id]: true
        });
      } else if (user.role === 'SuperAdmin') {
        const isSaasActive = ['accounts', 'db-setup'].includes(activeTab);
        if (isSaasActive) {
          setExpandedMenus({
            'saas-platform': true
          });
        }
      }
    }
  }, [activeTab, isAdminOrSuperAdmin, user.role]);

  // Define sidebar sections based on role (for non-admin users)
  const sectionsByRole = {
    Staff: [
      {
        title: "Overview",
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
        ]
      },
      {
        title: "Records",
        items: [
          { id: 'students', label: 'Admissions', icon: Users },
          { id: 'fees', label: 'Fee Counter', icon: IndianRupee },
          { id: 'payroll', label: 'Payroll & Salaries', icon: TrendingUp },
          { id: 'inventory', label: 'Stock Inventory', icon: Package },
          { id: 'notices', label: 'Notice Board', icon: Megaphone }
        ]
      }
    ],
    Student: [
      {
        title: "Overview",
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
        ]
      },
      {
        title: "Academic",
        items: [
          { id: 'timetable', label: 'Class Timetable', icon: CalendarClock },
          { id: 'syllabus', label: 'Syllabus Curriculum', icon: BookOpen },
          { id: 'homework', label: 'Homework Tasks', icon: FileText },
          { id: 'results', label: 'Report Card', icon: Award }
        ]
      },
      {
        title: "Financial",
        items: [
          { id: 'fees', label: 'Fee Invoices', icon: IndianRupee }
        ]
      }
    ],
    Parent: [
      {
        title: "Overview",
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
        ]
      },
      {
        title: "Academic Progress",
        items: [
          { id: 'academics', label: 'Academics & Grades', icon: BookOpen }
        ]
      },
      {
        title: "Financial",
        items: [
          { id: 'fees', label: 'Fee Ledger', icon: IndianRupee }
        ]
      },
      {
        title: "Services",
        items: [
          { id: 'leaves', label: 'Leave Application', icon: ClipboardList }
        ]
      }
    ],
    Teacher: [
      {
        title: "Overview",
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
        ]
      },
      {
        title: "Academic",
        items: [
          { id: 'academics', label: 'Gradebook Ledger', icon: Award },
          { id: 'eod', label: 'EOD Daily Reports', icon: FileText }
        ]
      },
      {
        title: "Attendance",
        items: [
          { id: 'attendance', label: 'Mark Attendance', icon: ClipboardList }
        ]
      },
      {
        title: "Account",
        items: [
          { id: 'profile', label: 'Teacher Profile', icon: User }
        ]
      }
    ]
  };

  const serviceByTabId = {
    students: 'Admissions',
    fees: 'Fees',
    inventory: 'Inventory',
    notices: 'Notices',
    timetable: 'Academics',
    'marks-entry': 'Academics',
    attendance: 'Attendance',
    'pta-slots': 'PTM',
    'pta-bookings': 'PTM',
    discipline: 'Discipline',
    activities: 'Admissions',
    homework: 'Academics',
    leaves: 'Attendance',
    payroll: 'Fees',
    syllabus: 'Academics',
    results: 'Academics',
    academics: 'Academics',
    eod: 'Academics',
    'eod-audit': 'Academics'
  };

  // Get Admin filtered menus
  const getFilteredAdminMenus = () => {
    let menus = [];
    
    if (user.role === 'SuperAdmin') {
      // Base menus for SuperAdmin in global mode
      menus = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        {
          id: 'saas-platform',
          label: 'SaaS Platform',
          icon: Database,
          subItems: [
            { id: 'accounts', label: 'User Accounts' },
            { id: 'db-setup', label: 'Database Config' }
          ]
        }
      ];
      
      // If a specific school context is selected, append all school-specific menus!
      if (activeSchoolId && activeSchoolId !== 'ALL') {
        // Find all school menus except dashboard (which is already there)
        const schoolMenus = adminMenus.filter(m => m.id !== 'dashboard');
        // Insert them before the SaaS Platform menu
        menus.splice(1, 0, ...schoolMenus);
      }
    } else {
      // Standard Admin
      menus = [...adminMenus];
    }

    return menus.filter(menu => {
      const serviceName = serviceByMenuId[menu.id];
      if (serviceName && isServiceEnabled) {
        return isServiceEnabled(serviceName);
      }
      return true;
    });
  };


  // Filter sections by enabled services (for non-admin roles)
  const currentRoleSections = sectionsByRole[user.role] || [];
  const filteredSections = currentRoleSections.map(section => {
    const filteredItems = section.items.filter(item => {
      const serviceName = serviceByTabId[item.id];
      if (serviceName && isServiceEnabled) {
        return isServiceEnabled(serviceName);
      }
      return true;
    });
    return { ...section, items: filteredItems };
  }).filter(section => section.items.length > 0);

  const adminFilteredMenus = isAdminOrSuperAdmin ? getFilteredAdminMenus() : [];

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand" style={{ display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'space-between', position: 'relative', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-logo">
            {schoolLogo ? (
              <img src={schoolLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
            ) : (
              <BookOpen size={18} className="logo-icon" />
            )}
          </div>
          <div className="brand-details">
            <h2 style={{ fontSize: '0.95rem', wordBreak: 'break-word', lineHeight: '1.2' }}>{schoolName}</h2>
            <span>ERP System</span>
          </div>
        </div>
        <button 
          onClick={() => {
            setIsCollapsed(!isCollapsed);
            if (!isCollapsed) {
              setExpandedMenus({});
            }
          }} 
          className="sidebar-collapse-toggle-btn"
          style={{
            background: 'rgba(0,0,0,0.03)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-color)',
            cursor: 'pointer',
            padding: '0.35rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            transition: 'background 0.2s',
            zIndex: 10
          }}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">
          {user.name.charAt(0)}
        </div>
        <div className="user-info">
          <h4>{user.name}</h4>
          <span className="role-tag">{user.role}</span>
        </div>
      </div>


      {user.role === 'SuperAdmin' && (
        <SchoolSelectorBox
          schools={schools}
          activeSchoolId={activeSchoolId}
          onSelect={changeActiveSchoolContext}
        />
      )}






      <div className="sidebar-menu-scroll" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto', paddingRight: '4px' }}>
        {isAdminOrSuperAdmin ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {adminFilteredMenus.map((menu) => {
              const Icon = menu.icon;
              const hasSubItems = menu.subItems && menu.subItems.length > 0;
              const isExpanded = expandedMenus[menu.id];
              const isMenuLinkActive = activeTab === menu.id;
              const isSubActive = hasSubItems && menu.subItems.some(sub => activeTab === sub.id);

              return (
                <div key={menu.id} className="sidebar-menu-item-group" style={{ display: 'flex', flexDirection: 'column' }}>
                  {hasSubItems ? (
                    <>
                      <button
                        onClick={() => toggleMenu(menu.id)}
                        className={`nav-item ${isSubActive ? 'active-parent' : ''}`}
                        style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <Icon size={16} />
                          <span>{menu.label}</span>
                        </div>
                        <ChevronDown 
                          size={14} 
                          style={{ 
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', 
                            transition: 'transform 0.2s ease',
                            opacity: 0.7
                          }} 
                        />
                      </button>
                      
                      {isExpanded && (
                        <div className="sidebar-submenu-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', paddingLeft: '2rem', marginTop: '0.2rem', borderLeft: '1px solid rgba(255,255,255,0.06)', marginLeft: '1.25rem' }}>
                          {menu.subItems.map((sub) => (
                            <button
                              key={sub.id}
                              onClick={() => { setActiveTab(sub.id); setMobileOpen && setMobileOpen(false); }}
                              className={`submenu-nav-item ${activeTab === sub.id ? 'active' : ''}`}
                            >
                              <span>{sub.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => { setActiveTab(menu.id); setMobileOpen && setMobileOpen(false); }}
                      className={`nav-item ${isMenuLinkActive ? 'active' : ''}`}
                      style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '0.75rem' }}
                    >
                      <Icon size={16} />
                      <span>{menu.label}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          filteredSections.map((section, idx) => (
            <div key={idx} className="sidebar-nav-section">
              <h3>{section.title}</h3>
              <nav className="sidebar-nav">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setMobileOpen && setMobileOpen(false); }}
                      className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          ))
        )}
      </div>

      <div className="sidebar-footer" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
        <button onClick={() => { logout(); setMobileOpen && setMobileOpen(false); }} className="nav-item logout-btn">
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

