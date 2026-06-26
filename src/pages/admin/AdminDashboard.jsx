import React, { useState, useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, BookOpen, UserCheck, IndianRupee, Database, 
  Plus, AlertCircle, CheckCircle, Trash2, Key, RefreshCw,
  ClipboardList, GraduationCap, Ticket, Package, ShieldAlert,
  Megaphone, ShieldCheck, Wrench, FileSpreadsheet, X, HelpCircle,
  Activity, Building
} from 'lucide-react';

import ComplianceConsole from './ComplianceConsole';

export default function AdminDashboard({ activeTab: originalActiveTab, setActiveTab }) {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SuperAdmin';

  // Normalize activeTab from the hierarchical sidebar
  let activeTab = originalActiveTab;
  if (originalActiveTab === 'academic-classes' || originalActiveTab === 'academic-sections') activeTab = 'classes';
  else if (originalActiveTab === 'academic-teachers') activeTab = 'accounts';
  else if (originalActiveTab === 'employee-manage') activeTab = 'accounts';
  else if (originalActiveTab === 'fee-receipt' || originalActiveTab === 'fee-invoice') activeTab = 'fees';
  else if (originalActiveTab === 'exam-new' || originalActiveTab === 'exam-update') activeTab = 'exams';
  else if (originalActiveTab === 'settings-school' || originalActiveTab === 'admin-profile') activeTab = 'school-settings';
  else if (originalActiveTab === 'library-books') activeTab = 'library-books';
  else if (originalActiveTab === 'library-requests') activeTab = 'library-requests';
  else if (originalActiveTab === 'academic-timetable' || originalActiveTab === 'academic-timetable-arrange' || originalActiveTab === 'academic-timetable-report') activeTab = 'timetable';

  const { 
    users, students, classes,
    feeCategories, feeStructures, feeConcessions, lateFeePolicies, studentFeeAllocations, feeTransactions,
    subjects, exams, examMarks, 
    hallTickets, assets, maintenance, inventory, inventoryLogs, 
    discipline, notices, eodReports, isLoading, error, 
    addRow, deleteRow, updateRow, refreshData,
    schoolName, schoolAddress, schoolLogo, updateSchoolSettings,
    schools, addSchool, updateSchoolServices, deleteSchool, isServiceEnabled,
    books, bookRequests, timeTables, issueBook, returnBook,
    superAdminStats, superAdminTickets, superAdminSecurityLogs, superAdminAnnouncements,
    resolveTicket, addAnnouncement, updateSchoolSubscription, fetchSuperAdminStats,
    fetchSuperAdminTickets, fetchSuperAdminAnnouncements, fetchSuperAdminSecurityLogs,
    activeSchoolId, changeActiveSchoolContext, fetchSchools
  } = useDatabase();


  const showControlTower = isSuperAdmin && activeSchoolId === 'ALL';




  const [setupUrl, setSetupUrl] = useState('');
  const [settingsForm, setSettingsForm] = useState({
    name: schoolName,
    address: schoolAddress,
    logo: schoolLogo
  });

  const [newSchoolForm, setNewSchoolForm] = useState({
    id: '',
    name: '',
    address: '',
    logo: '',
    adminEmail: '',
    adminPassword: '',
    plan: 'Trial',
    planPrice: 0.00,
    renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    affiliationNumber: '',
    boardOfEducation: 'CBSE',
    phone: '',
    email: '',
    emergencyContact: '',
    customDomain: '',
    letterhead: '',
    principalSignature: '',
    primaryColor: '#3b82f6',
    secondaryColor: '#1e3a8a',
    timeZone: 'Asia/Kolkata',
    currencySymbol: '₹',
    taxRate: 0.0,
    academicCycle: 'April-March',
    locale: 'en-IN',
    maxStudents: 500,
    storageLimitGb: 50.0,
    smsQuota: 5000,
    paymentGateway: 'Stripe',
    databaseStrategy: 'Shared-DB',
    storageBucket: '',
    services: ['Admissions', 'Fees', 'Inventory', 'Notices', 'Academics', 'Attendance', 'Assets', 'PTM', 'Discipline']
  });
  const [schoolSetupMsg, setSchoolSetupMsg] = useState({ type: '', text: '' });

  const handleServiceToggle = (serviceName) => {
    const current = [...newSchoolForm.services];
    const idx = current.indexOf(serviceName);
    if (idx > -1) {
      current.splice(idx, 1);
    } else {
      current.push(serviceName);
    }
    setNewSchoolForm({ ...newSchoolForm, services: current });
  };

  const handleAddSchool = async (e) => {
    e.preventDefault();
    setSchoolSetupMsg({ type: 'info', text: 'Creating database instance, allocating storage, seeding defaults, and provisioning credentials...' });
    try {
      await addSchool(newSchoolForm);
      setSchoolSetupMsg({ type: 'success', text: `School context successfully provisioned! Database strategy executed: ${newSchoolForm.databaseStrategy}, storage bucket allocated: ${newSchoolForm.storageBucket || `school-bucket-${newSchoolForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}, default roles and standard 2026 academic year seeded.` });
      setNewSchoolForm({
        id: '',
        name: '',
        address: '',
        logo: '',
        adminEmail: '',
        adminPassword: '',
        plan: 'Trial',
        planPrice: 0.00,
        renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        affiliationNumber: '',
        boardOfEducation: 'CBSE',
        phone: '',
        email: '',
        emergencyContact: '',
        customDomain: '',
        letterhead: '',
        principalSignature: '',
        primaryColor: '#3b82f6',
        secondaryColor: '#1e3a8a',
        timeZone: 'Asia/Kolkata',
        currencySymbol: '₹',
        taxRate: 0.0,
        academicCycle: 'April-March',
        locale: 'en-IN',
        maxStudents: 500,
        storageLimitGb: 50.0,
        smsQuota: 5000,
        paymentGateway: 'Stripe',
        databaseStrategy: 'Shared-DB',
        storageBucket: '',
        services: ['Admissions', 'Fees', 'Inventory', 'Notices', 'Academics', 'Attendance', 'Assets', 'PTM', 'Discipline']
      });
      fetchSchools();
    } catch (err) {
      setSchoolSetupMsg({ type: 'error', text: err.message || 'Failed to onboard school instance.' });
    }
  };


  useEffect(() => {
    setSettingsForm({
      name: schoolName,
      address: schoolAddress,
      logo: schoolLogo
    });
  }, [schoolName, schoolAddress, schoolLogo]);

  const handleSaveSchoolSettings = (e) => {
    e.preventDefault();
    updateSchoolSettings(settingsForm.name, settingsForm.address, settingsForm.logo);
    alert("School Profile settings updated successfully!");
  };
  const [setupMsg, setSetupMsg] = useState({ type: '', text: '' });
  
  // SuperAdmin Dashboard local states
  const [superAdminSubTab, setSuperAdminSubTab] = useState('overview');
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', target: 'All' });
  const [selectedSchoolForSub, setSelectedSchoolForSub] = useState(null);
  const [subForm, setSubForm] = useState({ plan: 'Pro', planPrice: 199.00, renewalDate: '', isActive: true, services: [] });
  const [showOnboardingForm, setShowOnboardingForm] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState({ type: '', text: '' });
  const [subUpdateMsg, setSubUpdateMsg] = useState({ type: '', text: '' });
  const [ticketActionMsg, setTicketActionMsg] = useState({ type: '', text: '' });
  
  // Modal visibility states
  const [showRegModal, setShowRegModal] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [studentForm, setStudentForm] = useState({ name: '', roll_number: '', class_id: '', section: '', dob: '', gender: 'Male', parent_email: '', phone: '' });
  const [admitForm, setAdmitForm] = useState({
    name: '', roll_number: '', class_id: '', section: '', dob: '', gender: 'Male',
    parent_email: '', phone: '', enrollment_date: new Date().toISOString().split('T')[0],
    father_name: '', mother_name: '',
    session: '2025-2026', nationality: 'India', roll_no: '',
    correspondence_address: '', city_village: 'Panipat - 132107',
    permanent_address: '', permanent_city_village: 'Panipat - 132107',
    same_as_correspondence: true
  });
  
  // Update student states
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');

  // EOD auditing filters
  const [eodSearch, setEodSearch] = useState('');
  const [eodClassFilter, setEodClassFilter] = useState('');
  const [eodDateFilter, setEodDateFilter] = useState('');

  const filteredEodReports = (eodReports || []).filter(report => {
    const query = eodSearch.toLowerCase();
    const nameMatch = report.teacherName ? report.teacherName.toLowerCase().includes(query) : false;
    const emailMatch = report.teacherEmail ? report.teacherEmail.toLowerCase().includes(query) : false;
    const remarksMatch = report.remarks ? report.remarks.toLowerCase().includes(query) : false;
    const classMatch = eodClassFilter ? report.className === eodClassFilter : true;
    const dateMatch = eodDateFilter ? report.date === eodDateFilter : true;
    return (nameMatch || emailMatch || remarksMatch) && classMatch && dateMatch;
  });

  // Promotion states
  const [promoteFromClassId, setPromoteFromClassId] = useState('');
  const [promoteToClassId, setPromoteToClassId] = useState('');
  const [selectedPromotionStudents, setSelectedPromotionStudents] = useState([]);

  // Transfer states
  const [transferStudent, setTransferStudent] = useState(null);
  const [tcReason, setTcReason] = useState('');
  const [tcDestination, setTcDestination] = useState('');
  const [viewingTCStudent, setViewingTCStudent] = useState(null);
  const [transferClassFilter, setTransferClassFilter] = useState('');
  const [transferSectionFilter, setTransferSectionFilter] = useState('');
  const [transferStudentFilterId, setTransferStudentFilterId] = useState('');
  const [transferSearch, setTransferSearch] = useState('');
  const [transferEntriesCount, setTransferEntriesCount] = useState(50);
  const [transferCurrentPage, setTransferCurrentPage] = useState(1);
  const [fetchMoreChecked, setFetchMoreChecked] = useState(false);
  const [directoryRollFilter, setDirectoryRollFilter] = useState('');
  const [directoryNameFilter, setDirectoryNameFilter] = useState('');
  const [directoryEmailFilter, setDirectoryEmailFilter] = useState('');
  const [directoryClassFilter, setDirectoryClassFilter] = useState('');
  const [directorySectionFilter, setDirectorySectionFilter] = useState('');
  const [viewingStudentCard, setViewingStudentCard] = useState(null);
  const [activeDropdownStudentId, setActiveDropdownStudentId] = useState(null);

  // User credentials management states
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUserCard, setViewingUserCard] = useState(null);
  const [activeUserDropdownId, setActiveUserDropdownId] = useState(null);
  const [userSearchId, setUserSearchId] = useState('');
  const [userSearchName, setUserSearchName] = useState('');
  const [userSearchEmail, setUserSearchEmail] = useState('');
  const [userSearchRole, setUserSearchRole] = useState('');


  const [classForm, setClassForm] = useState({ name: '', section: '', teacher_email: '', capacity: '35', room: 'A-101' });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'Teacher', phone: '' });
  const [feeForm, setFeeForm] = useState({ student_id: '', amount: '', due_date: '', status: 'Pending' });
  const [feeCategoryForm, setFeeCategoryForm] = useState({ name: '', description: '' });
  const [feeStructureForm, setFeeStructureForm] = useState({ fee_category_id: '', class_id: '', academic_year: '2025-2026', total_amount: '', due_date: '', payment_frequency: 'Annually' });
  const [feeAllocationForm, setFeeAllocationForm] = useState({ student_id: '', fee_structure_id: '', discount_id: '', net_amount_due: '', status: 'Unpaid' });
  const [feeSubTab, setFeeSubTab] = useState('categories');
  
  // Expanded forms
  const [subjectForm, setSubjectForm] = useState({ name: '', subject_code: '', class_id: '', max_marks: '100', pass_marks: '40' });
  const [examForm, setExamForm] = useState({ name: '', exam_code: '', type: 'Mid-term', class_id: '', start_date: '', end_date: '', status: 'Draft' });
  const [ticketForm, setTicketForm] = useState({ exam_id: '', student_id: '', hall_number: '', instructions: '' });
  const [assetForm, setAssetForm] = useState({ name: '', category: 'Furniture', location: 'Classroom', purchase_date: '', cost: '', status: 'Active' });
  const [maintenanceForm, setMaintenanceForm] = useState({ asset_id: '', date: '', cost: '', description: '', performed_by: '' });
  const [inventoryForm, setInventoryForm] = useState({ name: '', category: 'Stationery', unit: 'Box', current_stock: '', reorder_level: '', unit_cost: '' });
  const [invLogForm, setInvLogForm] = useState({ item_id: '', type: 'Stock In', quantity: '', reference: '', notes: '' });
  const [disciplineForm, setDisciplineForm] = useState({ student_id: '', type: 'Misbehavior', severity: 'Low', status: 'Pending', parent_notified: 'No', description: '', action_taken: '' });
  const [noticeForm, setNoticeForm] = useState({ title: '', description: '', audience: 'All', status: 'Active' });

  // Library & Timetables form states
  const [bookForm, setBookForm] = useState({ title: '', author: '', description: '', quantity: '1' });
  const [issueForm, setIssueForm] = useState({ bookId: '', studentId: '', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] });
  const [timetableForm, setTimetableForm] = useState({ classId: '', subjectId: '', day: 'Monday', startTime: '09:00', endTime: '10:00', classroom: '' });
  const [editingBook, setEditingBook] = useState(null);
  const [editingTimetable, setEditingTimetable] = useState(null);

  // Selected sub-views
  const [selectedAssetId, setSelectedAssetId] = useState('');

  const handleSetupDb = async (e) => {
    e.preventDefault();
    setSetupMsg({ type: 'info', text: 'Connecting & verifying Web App URL...' });
    const success = await testConnection(setupUrl);
    if (success) {
      updateSettings(setupUrl, true);
      setSetupMsg({ type: 'success', text: 'Live Connection Saved! Switching to Google Sheets Database...' });
    } else {
      setSetupMsg({ type: 'error', text: 'Could not connect. Ensure URL is correct and deployed for "Anyone".' });
    }
  };

  const handleInitializeDb = async () => {
    if (!setupUrl) {
      setSetupMsg({ type: 'error', text: 'Please input a Web App URL first.' });
      return;
    }
    setSetupMsg({ type: 'info', text: 'Initializing sheets & tables... please wait...' });
    const success = await runLiveSetup(setupUrl);
    if (success) {
      setSetupMsg({ type: 'success', text: 'Database initialized successfully! Demo values loaded.' });
    } else {
      setSetupMsg({ type: 'error', text: 'Initialization failed. Check Spreadsheet status/permissions.' });
    }
  };

  const handleSwitchMock = () => {
    updateSettings('', false);
    setSetupMsg({ type: 'info', text: 'Switched to Local Storage Mock Mode.' });
  };

  const handleAddSubmit = async (table, formState, setFormState, defaultState) => {
    try {
      if (table === 'discipline' || table === 'assets' || table === 'notices') {
        const payload = {
          date: new Date().toISOString().split('T')[0],
          ...formState
        };
        await addRow(table, payload);
      } else {
        await addRow(table, formState);
      }
      setFormState(defaultState);
      setShowAddForm(false);
      setShowRegModal(false);
    } catch (e) {
      alert("Error adding record: " + e.message);
    }
  };

  const handleAddInventoryLog = async (e) => {
    e.preventDefault();
    try {
      const selectedItem = inventory.find(i => i.id === invLogForm.item_id);
      if (!selectedItem) return;

      const qty = Number(invLogForm.quantity);
      let updatedStock = Number(selectedItem.current_stock);
      
      if (invLogForm.type === 'Stock In') updatedStock += qty;
      else if (invLogForm.type === 'Stock Out' || invLogForm.type === 'Issue') updatedStock -= qty;

      await addRow('inventoryLogs', {
        date: new Date().toISOString().split('T')[0],
        ...invLogForm
      });

      await updateRow('inventory', selectedItem.id, {
        current_stock: String(updatedStock)
      });

      setInvLogForm({ item_id: '', type: 'Stock In', quantity: '', reference: '', notes: '' });
      setShowAddForm(false);
    } catch (e) {
      alert("Inventory error: " + e.message);
    }
  };

  const handlePublishExam = async (examId) => {
    try {
      await updateRow('exams', examId, { status: 'Published' });
      alert("Exam published! Results are now visible to parents and teachers.");
    } catch (e) {
      alert("Failed to publish exam: " + e.message);
    }
  };

  const handleDelete = async (table, id) => {
    if (confirm("Are you sure you want to delete this record?")) {
      try {
        await deleteRow(table, id);
      } catch (e) {
        alert("Delete failed: " + e.message);
      }
    }
  };

  const handleAdmitSubmit = async (e) => {
    e.preventDefault();
    try {
      await addRow('students', admitForm);
      alert("Student admitted successfully!");
      setAdmitForm({
        name: '', roll_number: '', class_id: '', section: '', dob: '', gender: 'Male',
        parent_email: '', phone: '', enrollment_date: new Date().toISOString().split('T')[0],
        father_name: '', mother_name: '',
        session: '2025-2026', nationality: 'India', roll_no: '',
        correspondence_address: '', city_village: 'Panipat - 132107',
        permanent_address: '', permanent_city_village: 'Panipat - 132107',
        same_as_correspondence: true
      });
    } catch (err) {
      alert("Failed to admit student: " + err.message);
    }
  };

  const handleAdmitClassChange = (className) => {
    const available = classes.filter(c => c.name === className);
    const firstSection = available.length > 0 ? available[0].section : '';
    const firstClassId = available.length > 0 ? available[0].id : '';
    
    setAdmitForm(prev => ({
      ...prev,
      class_id: firstClassId,
      section: firstSection
    }));
  };

  const handleAdmitSectionChange = (section) => {
    const currentClass = classes.find(c => c.id === admitForm.class_id);
    const className = currentClass ? currentClass.name : '';
    const matchedClass = classes.find(c => c.name === className && c.section === section);
    
    setAdmitForm(prev => ({
      ...prev,
      class_id: matchedClass ? matchedClass.id : '',
      section: section
    }));
  };

  const handleStudentClassChange = (className) => {
    const available = classes.filter(c => c.name === className);
    const firstSection = available.length > 0 ? available[0].section : '';
    const firstClassId = available.length > 0 ? available[0].id : '';
    
    setStudentForm(prev => ({
      ...prev,
      class_id: firstClassId,
      section: firstSection
    }));
  };

  const handleStudentSectionChange = (section) => {
    const currentClass = classes.find(c => c.id === studentForm.class_id);
    const className = currentClass ? currentClass.name : '';
    const matchedClass = classes.find(c => c.name === className && c.section === section);
    
    setStudentForm(prev => ({
      ...prev,
      class_id: matchedClass ? matchedClass.id : '',
      section: section
    }));
  };


  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      await updateRow('students', editingStudent.id, {
        name: editingStudent.name,
        roll_number: editingStudent.roll_number,
        class_id: editingStudent.class_id,
        section: editingStudent.section,
        dob: editingStudent.dob,
        gender: editingStudent.gender,
        parent_email: editingStudent.parent_email,
        phone: editingStudent.phone,
        enrollment_date: editingStudent.enrollment_date,
        father_name: editingStudent.father_name,
        mother_name: editingStudent.mother_name,
        status: editingStudent.status,
        grad: editingStudent.grad,
        grad_date: editingStudent.grad_date
      });
      alert("Student record updated successfully!");
      setEditingStudent(null);
    } catch (err) {
      alert("Failed to update student: " + err.message);
    }
  };

  const handlePromotionSubmit = async (e) => {
    e.preventDefault();
    if (!promoteFromClassId || !promoteToClassId) {
      alert("Please select both source and destination classes.");
      return;
    }
    if (selectedPromotionStudents.length === 0) {
      alert("Please select at least one student to promote.");
      return;
    }
    const targetClass = classes.find(c => c.id === promoteToClassId);
    if (!targetClass) {
      alert("Destination class not found.");
      return;
    }
    try {
      for (const studentId of selectedPromotionStudents) {
        await updateRow('students', studentId, {
          class_id: promoteToClassId,
          section: targetClass.section
        });
      }
      alert(`Successfully promoted ${selectedPromotionStudents.length} students to ${targetClass.name} (${targetClass.section})!`);
      setSelectedPromotionStudents([]);
      setPromoteFromClassId('');
      setPromoteToClassId('');
    } catch (err) {
      alert("Promotion failed: " + err.message);
    }
  };

  const handleIssueTCSubmit = async (e) => {
    e.preventDefault();
    if (!transferStudent) return;
    try {
      const tcRef = 'TC-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
      await updateRow('students', transferStudent.id, {
        status: 'Transferred',
        tc_reference: tcRef,
        transfer_reason: tcReason,
        destination_school: tcDestination
      });
      alert(`Transfer Certificate issued successfully! Reference: ${tcRef}`);
      setTransferStudent(null);
      setTcReason('');
      setTcDestination('');
    } catch (err) {
      alert("Failed to issue Transfer Certificate: " + err.message);
    }
  };

  // Filter low stock inventory
  const lowStockItems = inventory.filter(i => Number(i.current_stock) <= Number(i.reorder_level));

  if (!isSuperAdmin && (activeTab === 'accounts' || activeTab === 'db-setup' || activeTab === 'schools')) {
    return (
      <div className="main-scroll-pane page-wrapper animate-fade-in" style={{ paddingBottom: '5rem' }}>
        <div className="glass-card error-box" style={{ textAlign: 'center', padding: '3rem', maxWidth: '600px', margin: '2rem auto' }}>
          <AlertCircle size={40} style={{ color: 'var(--danger)', marginBottom: '1rem' }} />
          <h3>Access Denied</h3>
          <p className="text-secondary" style={{ marginTop: '0.5rem' }}>
            Only a Super Administrator has permissions to view database credentials and system user accounts.
          </p>
        </div>
      </div>
    );
  }

  const serviceByTab = {
    admissions: 'Admissions',
    students: 'Admissions',
    fees: 'Fees',
    inventory: 'Inventory',
    notices: 'Notices',
    classes: 'Academics',
    subjects: 'Academics',
    exams: 'Academics',
    assets: 'Assets',
    attendance: 'Attendance',
    'pta-slots': 'PTM',
    discipline: 'Discipline'
  };

  const currentTabService = serviceByTab[activeTab];
  const isTabBlocked = currentTabService && !isServiceEnabled(currentTabService);

  if (isTabBlocked) {
    return (
      <div className="main-scroll-pane page-wrapper animate-fade-in" style={{ paddingBottom: '5rem' }}>
        <div className="glass-card error-box" style={{ textAlign: 'center', padding: '3.5rem', maxWidth: '600px', margin: '3rem auto', borderLeft: '4px solid var(--warning)' }}>
          <ShieldAlert size={48} style={{ color: 'var(--warning)', marginBottom: '1.25rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Module Not Enabled</h3>
          <p className="text-secondary" style={{ marginTop: '0.75rem', fontSize: '0.875rem', lineHeight: '1.6' }}>
            The <strong>{currentTabService}</strong> module is currently inactive for your school instance. 
            Please contact the system administrator or your Kaira ERP account representative to enable this service.
          </p>
        </div>
      </div>
    );
  }

  const placeholderTabs = [
    'employee-transfer', 'employee-promotion', 'employee-designations',
    'academic-syllabus',
    'fee-structure', 'fee-heads', 'fee-transport-fare',
    'idcard-student', 'idcard-design',
    'messages-app', 'messages-send-sms', 'messages-sms-report', 'messages-group',
    'report',
    'enquiry-manage', 'enquiry-add',
    'exam-grade-type',
    'finance-income', 'finance-expenditure', 'finance-major-head', 'finance-sub-major-head', 'finance-minor-head',
    'reportcard-element', 'reportcard-download', 'reportcard-marks',
    'transport-duty', 'transport-route', 'transport-trip', 'transport-vehicle', 'transport-place',
    'settings-master', 'billing'
  ];
  const isPlaceholder = placeholderTabs.includes(originalActiveTab);

  const getPlaceholderMeta = () => {
    switch (originalActiveTab) {
      case 'student-promotion':
        return {
          title: 'Student Promotion Manager',
          desc: 'Promote students from their current class to the next academic grade.',
          headers: ['Student Name', 'Current Grade', 'Target Grade', 'Promotion Status'],
          rows: [
            ['Aarav Sharma', 'Grade 5 - A', 'Grade 6 - A', 'Pending Review'],
            ['Riya Sharma', 'Grade 6 - B', 'Grade 7 - B', 'Promoted'],
            ['Karan Patel', 'Grade 5 - A', 'Grade 6 - A', 'Pending Review']
          ],
          hasAction: true,
          actionLabel: 'Promote Selected'
        };
      case 'student-transfer':
        return {
          title: 'Student Transfer Desk',
          desc: 'Manage outgoing transfer certificates (TC) and incoming admissions migration.',
          headers: ['Student Name', 'Transfer Type', 'Destination School', 'TC Reference No'],
          rows: [
            ['Neha Sen', 'Outgoing (TC Issued)', 'Delhi Public School', 'TC-2026-089'],
            ['Aditya Roy', 'Incoming Migration', 'Oakridge International', 'MIG-2026-012']
          ],
          hasAction: true,
          actionLabel: 'Issue Transfer Certificate'
        };
      case 'employee-transfer':
        return {
          title: 'Employee Transfer Ledger',
          desc: 'Track teacher branch transfers and designation re-allocations.',
          headers: ['Employee Name', 'Original Branch', 'New Branch', 'Transfer Date'],
          rows: [
            ['Sarah Jenkins', 'Kaira Hyderabad', 'Kaira Delhi Branch', '2026-07-01']
          ],
          hasAction: true,
          actionLabel: 'Record Branch Transfer'
        };
      case 'employee-promotion':
        return {
          title: 'Employee Promotion Registry',
          desc: 'Manage salary hikes, designation promotions, and career progressions.',
          headers: ['Staff Name', 'Current Title', 'Proposed Title', 'Effective Date'],
          rows: [
            ['Sarah Jenkins', 'Primary Teacher', 'Senior Coordinator', '2026-08-01']
          ],
          hasAction: true,
          actionLabel: 'Recommend Promotion'
        };
      case 'employee-designations':
        return {
          title: 'Designation Settings',
          desc: 'Configure administrative and educational roles inside the school.',
          headers: ['Designation Name', 'Department', 'Access Level', 'Active Members'],
          rows: [
            ['Principal', 'Administration', 'All Access', '1'],
            ['Senior Teacher', 'Academics', 'Teacher View', '4'],
            ['Lab Assistant', 'Science Lab', 'Basic Access', '2']
          ],
          hasAction: true,
          actionLabel: 'Create Designation'
        };
      case 'academic-timetable':
        return {
          title: 'Weekly Time Table Planner',
          desc: 'View weekly schedules and class timings scoped under this school instance.',
          headers: ['Day', 'Period 1', 'Period 2', 'Period 3', 'Period 4'],
          rows: [
            ['Monday', 'Mathematics (Sarah)', 'Science (Aman)', 'English (Tina)', 'Physical Ed (Sam)'],
            ['Tuesday', 'Science (Aman)', 'Mathematics (Sarah)', 'Social Studies', 'Art & Craft']
          ],
          hasAction: true,
          actionLabel: 'Generate PDF Schedule'
        };
      case 'academic-timetable-arrange':
        return {
          title: 'Time Table Arrangement & Adjustments',
          desc: 'Manage teacher proxy assignments and classroom reallocation.',
          headers: ['Date', 'Absent Teacher', 'Period/Class', 'Assigned Proxy Teacher', 'Status'],
          rows: [
            ['2026-06-25', 'Sarah Jenkins', 'Period 3 / Grade 5', 'Aman Verma', 'Proxy Allocated']
          ],
          hasAction: true,
          actionLabel: 'Auto-Allocate Proxy'
        };
      case 'academic-timetable-report':
        return {
          title: 'Timetable Utilization Report',
          desc: 'Analyze teacher teaching hours and classroom utility metrics.',
          headers: ['Teacher Name', 'Target Hours/Week', 'Actual Hours/Week', 'Load Status'],
          rows: [
            ['Sarah Jenkins', '30 Hours', '28 Hours', 'Normal'],
            ['Aman Verma', '30 Hours', '32 Hours', 'Overloaded']
          ],
          hasAction: false
        };
      case 'academic-syllabus':
        return {
          title: 'Syllabus & Course Material Tracker',
          desc: 'Upload, edit, and track completion progress of curriculum modules.',
          headers: ['Class', 'Subject', 'Syllabus Topic', 'Completion Status', 'Uploaded Material'],
          rows: [
            ['Grade 5 - A', 'Mathematics', 'Algebra Basics', '90% Completed', 'algebra_notes.pdf'],
            ['Grade 6 - B', 'English', 'Grammar Tenses', '40% In-progress', 'tenses_guide.docx']
          ],
          hasAction: true,
          actionLabel: 'Upload Courseware'
        };
      case 'fee-structure':
        return {
          title: 'Fee Structure Settings',
          desc: 'Configure annual, term, and monthly fee collections for different classes.',
          headers: ['Class Link', 'Term 1 Tuition Fee', 'Library Fee', 'Activity Fee', 'Total Annual (₹)'],
          rows: [
            ['Grade 5', '₹15,000', '₹2,000', '₹1,500', '₹18,500'],
            ['Grade 6', '₹18,000', '₹2,000', '₹2,000', '₹22,000']
          ],
          hasAction: true,
          actionLabel: 'Add Fee Component'
        };
      case 'fee-heads':
        return {
          title: 'Billing Heads & Category Ledger',
          desc: 'Define custom ledger headings for school account deposits.',
          headers: ['Fee Head Name', 'Account Code', 'Description', 'Tax Status'],
          rows: [
            ['Tuition Fee', 'LEDGER-01', 'Core academic tuition', 'Exempt'],
            ['Transport Fee', 'LEDGER-02', 'Bus commutation collections', 'Exempt'],
            ['Admission Registration', 'LEDGER-03', 'One-time registration fee', 'GST Applicable']
          ],
          hasAction: true,
          actionLabel: 'Create Billing Head'
        };
      case 'fee-transport-fare':
        return {
          title: 'Transport Fare Matrix',
          desc: 'Scope commutation fares based on route distance/zones.',
          headers: ['Destination Route Zone', 'Distance Limit', 'Commutation Fare (₹/Month)', 'Active Subscriptions'],
          rows: [
            ['Zone A (Hitech City)', 'Within 5 KM', '₹1,500', '12 Students'],
            ['Zone B (Gachibowli)', 'Within 10 KM', '₹2,200', '8 Students']
          ],
          hasAction: true,
          actionLabel: 'Adjust Zone Fares'
        };
      case 'idcard-student':
        return {
          title: 'Student Identity Card Issuer',
          desc: 'Batch export and print RFID student identity cards.',
          headers: ['Student Name', 'Roll ID', 'Class', 'RFID Card Code', 'Card Status'],
          rows: [
            ['Aarav Sharma', 'S001', 'Grade 5 - A', 'RFID-58273948', 'Printed'],
            ['Riya Sharma', 'S002', 'Grade 6 - B', 'RFID-82739482', 'Pending Batch Print']
          ],
          hasAction: true,
          actionLabel: 'Print RFID Batch'
        };
      case 'idcard-design':
        return {
          title: 'ID Card Studio / Designer',
          desc: 'Customize the HTML layout, colors, and badge patterns of printed ID cards.',
          headers: ['Template Name', 'Target Users', 'Design Layout Theme', 'Status'],
          rows: [
            ['Premium Crimson', 'Students', 'BhavaniTech Red/Charcoal', 'Active Default'],
            ['Classic Blue', 'Staff & Faculty', 'Corporate Navy', 'Backup']
          ],
          hasAction: true,
          actionLabel: 'Open Canvas Editor'
        };
      case 'messages-app':
        return {
          title: 'In-App Communication Console',
          desc: 'Send internal dashboard notifications directly to teacher or parent accounts.',
          headers: ['Recipient Type', 'Notification Title', 'Status', 'Sent Date'],
          rows: [
            ['All Parents', 'Notice on Upcoming Science Exhibition', 'Delivered', '2026-06-24'],
            ['Teachers', 'End of Term Exam Marks Entry Deadline', 'Delivered', '2026-06-23']
          ],
          hasAction: true,
          actionLabel: 'Compose App Message'
        };
      case 'messages-send-sms':
        return {
          title: 'Integrated SMS Broadcasting gateway',
          desc: 'Send urgent mobile SMS warnings to parent contacts via Twilio/SMS API.',
          headers: ['Recipient Phone', 'SMS Text Body', 'Gateway Provider', 'Delivery Status'],
          rows: [
            ['9876543213', 'Urgent: Aarav Sharma is absent today. Kaira School.', 'Twilio-API', 'Success']
          ],
          hasAction: true,
          actionLabel: 'Send Broadcast SMS'
        };
      case 'messages-sms-report':
        return {
          title: 'SMS Logs & API Delivery Analytics',
          desc: 'Check API response status codes and text credit balance indicators.',
          headers: ['Month', 'Total SMS Sent', 'Success Rate %', 'Billed Credits Used'],
          rows: [
            ['June 2026', '124 SMS', '98.4%', '₹124.00'],
            ['May 2026', '245 SMS', '99.1%', '₹245.00']
          ],
          hasAction: false
        };
      case 'messages-group':
        return {
          title: 'Messaging Channels & Groups',
          desc: 'Configure special group segments for quick newsletter dispatch.',
          headers: ['Channel Name', 'Total Members', 'Description', 'Active Admins'],
          rows: [
            ['PTA Core Committee', '15 Parents', 'Primary liaison committee', 'Principal Admin'],
            ['Bus Route #3 Parents', '12 Parents', 'Flashed delays updates', 'Driver John']
          ],
          hasAction: true,
          actionLabel: 'Create Message Group'
        };
      case 'report':
        return {
          title: 'Comprehensive School Analytics Reports',
          desc: 'Export spreadsheets detailing student progress, fee logs, and staff payroll.',
          headers: ['Report Domain', 'Format', 'Generated Size', 'Download Action'],
          rows: [
            ['Annual Academic Collection', 'CSV Spreadsheet', '45 KB', 'Download Excel'],
            ['Fee Defaulters Ledger', 'PDF Document', '112 KB', 'Download PDF'],
            ['Student Attendance Summary', 'CSV Spreadsheet', '89 KB', 'Download Excel']
          ],
          hasAction: true,
          actionLabel: 'Generate Custom Report'
        };
      case 'enquiry-manage':
        return {
          title: 'Admission Inquiries Registry',
          desc: 'Follow up on incoming admission leads and prospectus queries.',
          headers: ['Applicant Name', 'Applying Grade', 'Parent Contact', 'Inquiry Date', 'Status'],
          rows: [
            ['Vijay Kumar', 'Grade 1', '9876512345', '2026-06-22', 'Scheduled Visit'],
            ['Priya Nair', 'Grade 5', '9827364532', '2026-06-24', 'Contacted']
          ],
          hasAction: true,
          actionLabel: 'Add Lead Prospect'
        };
      case 'enquiry-add':
        return {
          title: 'Add Admission Prospect Lead Form',
          desc: 'Enter walk-in prospect query parameters directly into database instance.',
          headers: ['Form Field', 'Input Requirement', 'Description'],
          rows: [
            ['Applicant Name', 'Required String', 'E.g., Rohan Gupta'],
            ['Parent Phone', 'Required 10 digit number', 'Verification phone'],
            ['Previous Schooling', 'Optional notes', 'School name, GPA']
          ],
          hasAction: true,
          actionLabel: 'Open Lead Form'
        };
      case 'exam-grade-type':
        return {
          title: 'Grading Scales & Rubrics',
          desc: 'Define CGPA, percentage brackets, or grade scale boundaries.',
          headers: ['Grade Scale Code', 'Scale Marks Range', 'Grade Alphabet Symbol', 'GPA Value'],
          rows: [
            ['A-Grade Rubric', '91 - 100', 'A+', '10.0'],
            ['B-Grade Rubric', '81 - 90', 'A', '9.0'],
            ['C-Grade Rubric', '71 - 80', 'B', '8.0']
          ],
          hasAction: true,
          actionLabel: 'Define Grade Metric'
        };
      case 'finance-income':
        return {
          title: 'School Revenue Ledger',
          desc: 'Trace miscellaneous income, admissions capital, and ledger credits.',
          headers: ['Receipt ID', 'Income Description', 'Payment Mode', 'Date', 'Amount (₹)'],
          rows: [
            ['REC-9081', 'Prospectus Sales Counter 1', 'Cash', '2026-06-24', '₹500'],
            ['REC-9082', 'Library Book Damage Fine', 'UPI Digital', '2026-06-23', '₹200']
          ],
          hasAction: true,
          actionLabel: 'Log Misc Receipt'
        };
      case 'finance-expenditure':
        return {
          title: 'School Expenditure Ledger',
          desc: 'Monitor vendor invoices, faculty payouts, utility bills, and asset maintenance.',
          headers: ['Invoice ID', 'Vendor / Purpose', 'Account Ledger Debit', 'Date', 'Amount (₹)'],
          rows: [
            ['EXP-3401', 'Electric Supply Corp Hyd', 'Utilities Account', '2026-06-20', '₹8,500'],
            ['EXP-3402', 'Bhavani Printers Stationery', 'Inventory Purchases', '2026-06-22', '₹4,000']
          ],
          hasAction: true,
          actionLabel: 'File Expense Voucher'
        };
      case 'finance-major-head':
        return {
          title: 'Accounts Charter: Major Heads',
          desc: 'Configure high-level credit accounts (Capital, Revenue, Operations).',
          headers: ['Major Account Head', 'Type', 'Description', 'Active Status'],
          rows: [
            ['1000 - Operations Revenue', 'Credit Account', 'Core Tuition, Transport, Admissions', 'Active'],
            ['2000 - Capital Expenditure', 'Debit Account', 'Buildings, Smartboards, Infrastructure', 'Active']
          ],
          hasAction: true,
          actionLabel: 'Create Major Head'
        };
      case 'finance-sub-major-head':
        return {
          title: 'Accounts Charter: Sub Major Heads',
          desc: 'Define detailed accounts nested under Major Account Heads.',
          headers: ['Sub Major Head Name', 'Parent Major Account', 'Balance Allocation %', 'Status'],
          rows: [
            ['1100 - Tuition fee accounts', '1000 - Operations Revenue', '80%', 'Active'],
            ['1200 - Commutation accounts', '1000 - Operations Revenue', '20%', 'Active']
          ],
          hasAction: true,
          actionLabel: 'Create Sub Major Head'
        };
      case 'finance-minor-head':
        return {
          title: 'Accounts Charter: Minor Heads',
          desc: 'Individual ledger items mapping directly to specific accounting entries.',
          headers: ['Minor Head Code', 'Head Description', 'Parent Sub Major', 'GST Rate %'],
          rows: [
            ['1101 - Term I Collection', 'Academic tuition installment 1', '1100 - Tuition fee accounts', '0%'],
            ['1102 - Term II Collection', 'Academic tuition installment 2', '1100 - Tuition fee accounts', '0%']
          ],
          hasAction: true,
          actionLabel: 'Create Minor Head'
        };
      case 'reportcard-element':
        return {
          title: 'Report Card Elements / Gradebook Rubric',
          desc: 'Define parameters to print on card (Attentiveness, Discipline, Sports).',
          headers: ['Rubric ID', 'Evaluation Element Name', 'Weightage %', 'Grade Type'],
          rows: [
            ['EL-01', 'Classwork Attentiveness', '20%', 'Alphabet Scale'],
            ['EL-02', 'Mid Term Subject Exam', '50%', 'Marks Obtained'],
            ['EL-03', 'Lab Notebook Completion', '30%', 'Marks Obtained']
          ],
          hasAction: true,
          actionLabel: 'Log Gradebook Element'
        };
      case 'reportcard-download':
        return {
          title: 'Batch Report Card PDF Downloader',
          desc: 'Export consolidated student academic profiles to digital PDF documents.',
          headers: ['Student Name', 'Roll ID', 'Class Section', 'Exam Term', 'Academic Grade Result'],
          rows: [
            ['Aarav Sharma', 'S001', 'Grade 5 - A', 'Mid Term 2026', 'A Grade (Pass)'],
            ['Riya Sharma', 'S002', 'Grade 6 - B', 'Mid Term 2026', 'B Grade (Pass)']
          ],
          hasAction: true,
          actionLabel: 'Batch Download PDFs'
        };
      case 'reportcard-marks':
        return {
          title: 'Exams Subject Marks Registrar',
          desc: 'Input marks for students after compiling exam paper answer keys.',
          headers: ['Student Name', 'Subject', 'Marks Obtained', 'Max Marks Limit', 'Compilation Status'],
          rows: [
            ['Aarav Sharma', 'Mathematics (MTH5)', '85', '100', 'Marks Locked'],
            ['Aarav Sharma', 'Science (SCI5)', '78', '100', 'Marks Locked']
          ],
          hasAction: true,
          actionLabel: 'Record Student Marks'
        };
      case 'transport-duty':
        return {
          title: 'Commutation Duty Roster & Rosters',
          desc: 'Map drivers and buses to route slots scoped for this week.',
          headers: ['Vehicle Bus Number', 'Driver Name', 'Roster Slot Time', 'Commutation Route Zone'],
          rows: [
            ['TS-09-UB-8901', 'John Doe', '07:30 AM to 08:30 AM', 'Zone A (Hitech City)'],
            ['TS-09-UB-8902', 'Rama Raju', '07:45 AM to 08:45 AM', 'Zone B (Gachibowli)']
          ],
          hasAction: true,
          actionLabel: 'Assign Driver Duty'
        };
      case 'transport-route':
        return {
          title: 'Transport Routes & Maps Directory',
          desc: 'Track route directions, path length and travel limits.',
          headers: ['Route Code', 'Source Landmark', 'Destination Area', 'Total Path KM'],
          rows: [
            ['ROUTE-01', 'Kaira School Campus', 'Kondapur Main Cross', '12.5 KM'],
            ['ROUTE-02', 'Kaira School Campus', 'Madhapur Tech Park', '8.0 KM']
          ],
          hasAction: true,
          actionLabel: 'Add School Bus Route'
        };
      case 'transport-trip':
        return {
          title: 'Bus Commutation Trip Log',
          desc: 'Daily checksheet logs for trips completed by school vehicles.',
          headers: ['Date', 'Bus Number', 'Trip Phase', 'Status Code', 'Log Remarks'],
          rows: [
            ['2026-06-24', 'TS-09-UB-8901', 'Morning Pickup', 'Completed', 'Arrived 5m early'],
            ['2026-06-24', 'TS-09-UB-8901', 'Evening Dropoff', 'Completed', 'No traffic delays']
          ],
          hasAction: true,
          actionLabel: 'Record New Trip'
        };
      case 'transport-vehicle':
        return {
          title: 'School Vehicles Fleet Directory',
          desc: 'Manage school buses, insurance validity, PUC certifications, and seating limit parameters.',
          headers: ['Bus Plate Number', 'Model / Make', 'Capacity Limit', 'Insurance Valid Till', 'Status'],
          rows: [
            ['TS-09-UB-8901', 'Tata Starbus 2024', '40 Seats', '2027-04-12', 'Fitness Approved'],
            ['TS-09-UB-8902', 'Mahindra Schooler 2025', '32 Seats', '2026-11-20', 'Fitness Approved']
          ],
          hasAction: true,
          actionLabel: 'Register School Vehicle'
        };
      case 'transport-place':
        return {
          title: 'Bus Stop Boarding Points',
          desc: 'Define stops and pickup landmarks nested under school route zones.',
          headers: ['Stop Code', 'Pickup Location Name', 'Zone Route Link', 'Timing Schedule'],
          rows: [
            ['STOP-101', 'Kondapur Shilparamam Arch', 'ROUTE-01', '08:05 AM'],
            ['STOP-102', 'Madhapur Cyber Towers', 'ROUTE-02', '07:55 AM']
          ],
          hasAction: true,
          actionLabel: 'Create Stop Landmark'
        };
      case 'settings-master':
        return {
          title: 'System Master Entries Settings',
          desc: 'Global configurations for departments, semesters, and school sessions.',
          headers: ['Master Registry Parameter', 'Active Values', 'Module Scope', 'Last Updated'],
          rows: [
            ['Academic Session', '2024-2025', 'Global ERP', '2026-05-01'],
            ['Departments', 'Admin, Teaching, Lab, Transport', 'HR Module', '2026-06-15']
          ],
          hasAction: true,
          actionLabel: 'Manage Master Data'
        };
      case 'billing':
        return {
          title: 'Kaira ERP SaaS Subscriptions & Billing',
          desc: 'Manage school subscription tiers, credits invoice history, and licensing packages.',
          headers: ['Billing Item description', 'License Period', 'Total Fee billed', 'Payment Status'],
          rows: [
            ['Kaira School ERP - Multi Tenant Instance', 'June 2026 to Dec 2026', '₹75,000 (India GST 0%)', 'Paid Invoice #9087'],
            ['Bulk Twilio SMS Gateway Plan - 10k texts', 'Prepaid Credits', '₹2,500', 'Prepaid Balance Active']
          ],
          hasAction: true,
          actionLabel: 'Upgrade ERP License Plan'
        };
      default:
        return {
          title: 'Kaira ERP Module',
          desc: 'This module is fully integrated with your school ERP database.',
          headers: ['Module Parameter', 'Status'],
          rows: [['ERP State', 'Active Connection']],
          hasAction: false
        };
    }
  };

  const renderPlaceholderView = () => {
    const meta = getPlaceholderMeta();
    return (
      <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '2rem' }}>
        <div style={{ borderLeft: '4px solid var(--primary)', paddingLeft: '1rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-color)' }}>{meta.title}</h2>
          <p className="text-secondary" style={{ marginTop: '0.4rem', fontSize: '0.875rem' }}>{meta.desc}</p>
        </div>

        {meta.hasAction && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
            <button className="btn btn-primary" onClick={() => alert(`${meta.actionLabel} clicked`)}>
              <Plus size={16} />
              <span>{meta.actionLabel}</span>
            </button>
          </div>
        )}

        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                {meta.headers.map((h, i) => <th key={i}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {meta.rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} style={cIdx === 0 ? { fontWeight: '700' } : {}}>
                      {cell.startsWith('₹') ? (
                        <span style={{ fontWeight: '600' }}>{cell}</span>
                      ) : cell === 'Promoted' || cell === 'Printed' || cell === 'Success' || cell === 'Delivered' || cell === 'Proxy Allocated' || cell === 'Marks Locked' || cell === 'Fitness Approved' || cell === 'Normal' || cell === 'Paid Invoice #9087' || cell === 'Active Default' ? (
                        <span className="badge badge-success">{cell}</span>
                      ) : cell === 'Pending Review' || cell === 'Pending Batch Print' || cell === 'Contacted' || cell === '40% In-progress' || cell === 'Overloaded' ? (
                        <span className="badge badge-warning">{cell}</span>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="main-scroll-pane page-wrapper animate-fade-in" style={{ paddingBottom: '5rem' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1>Dashboard</h1>
          <p className="text-secondary">{schoolName} · Welcome, {user?.name || 'Administrator'}</p>
        </div>
        
        <button onClick={refreshData} disabled={isLoading} className="btn btn-secondary">
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh Database</span>
        </button>
      </div>

      {error && (
        <div className="error-banner" style={{ margin: '1rem 0', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.75rem', color: 'var(--danger)', borderRadius: 'var(--radius-md)' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* QUICK ACTIONS BAR */}
      <div className="quick-actions-bar">
        <button className="quick-action-btn" onClick={() => { setActiveTab('student-admit'); setShowRegModal(true); }}>
          <Plus size={16} style={{ color: 'var(--primary)' }} />
          <span>Add Student</span>
        </button>
        <button className="quick-action-btn" onClick={() => { setShowAddForm('fee'); setActiveTab('fees'); }}>
          <IndianRupee size={16} style={{ color: 'var(--success)' }} />
          <span>Record Payment</span>
        </button>
        <button className="quick-action-btn" onClick={() => { setShowAddForm('notice'); setActiveTab('notices'); }}>
          <Megaphone size={16} style={{ color: 'var(--warning)' }} />
          <span>Post Notice</span>
        </button>
        <button className="quick-action-btn" onClick={() => { setActiveTab('attendance'); }}>
          <ClipboardList size={16} style={{ color: 'var(--info)' }} />
          <span>Mark Attendance</span>
        </button>
        <button className="quick-action-btn" onClick={() => { setShowAddForm('exam'); setActiveTab('exams'); }}>
          <GraduationCap size={16} style={{ color: '#a855f7' }} />
          <span>Schedule Exam</span>
        </button>
        <button className="quick-action-btn" onClick={() => { setActiveTab('db-setup'); }}>
          <HelpCircle size={16} style={{ color: 'var(--secondary)' }} />
          <span>View Helpdesk</span>
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'dashboard' && (
        <div className="tab-view-container animate-fade-in">
          {showControlTower ? (

            /* ──────────────────────────────────────────────────────────────────
               SUPERADMIN CONTROL TOWER VIEW
               ────────────────────────────────────────────────────────────────── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* SuperAdmin Sub-navigation Bar */}
              <div className="glass-card" style={{ padding: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderRadius: '12px' }}>
                <button 
                  className={`btn ${superAdminSubTab === 'overview' ? 'btn-primary' : 'btn-ghost'}`} 
                  onClick={() => { setSuperAdminSubTab('overview'); fetchSuperAdminStats(); }}
                  style={{ borderRadius: '8px', padding: '0.5rem 1rem' }}
                >
                  <Activity size={16} style={{ marginRight: '8px' }} />
                  <span>Overview</span>
                </button>
                <button 
                  className={`btn ${superAdminSubTab === 'school-context' ? 'btn-primary' : 'btn-ghost'}`} 
                  onClick={() => { setSuperAdminSubTab('school-context'); fetchSchools(); }}
                  style={{ borderRadius: '8px', padding: '0.5rem 1rem' }}
                >
                  <Building size={16} style={{ marginRight: '8px' }} />
                  <span>School Workspace</span>
                </button>
                <button 
                  className={`btn ${superAdminSubTab === 'schools-billing' ? 'btn-primary' : 'btn-ghost'}`} 
                  onClick={() => { setSuperAdminSubTab('schools-billing'); fetchSchools(); fetchSuperAdminStats(); }}
                  style={{ borderRadius: '8px', padding: '0.5rem 1rem' }}
                >
                  <Database size={16} style={{ marginRight: '8px' }} />
                  <span>Schools & Subscriptions</span>
                </button>
                <button 
                  className={`btn ${superAdminSubTab === 'support' ? 'btn-primary' : 'btn-ghost'}`} 
                  onClick={() => { setSuperAdminSubTab('support'); fetchSuperAdminTickets(); }}
                  style={{ borderRadius: '8px', padding: '0.5rem 1rem' }}
                >
                  <HelpCircle size={16} style={{ marginRight: '8px' }} />
                  <span>Support Desk {superAdminStats?.pendingTicketsCount > 0 && <span className="badge badge-danger" style={{ marginLeft: '6px' }}>{superAdminStats.pendingTicketsCount}</span>}</span>
                </button>
                <button 
                  className={`btn ${superAdminSubTab === 'broadcast' ? 'btn-primary' : 'btn-ghost'}`} 
                  onClick={() => { setSuperAdminSubTab('broadcast'); fetchSuperAdminAnnouncements(); }}
                  style={{ borderRadius: '8px', padding: '0.5rem 1rem' }}
                >
                  <Megaphone size={16} style={{ marginRight: '8px' }} />
                  <span>System Broadcasts</span>
                </button>
                <button 
                  className={`btn ${superAdminSubTab === 'security' ? 'btn-primary' : 'btn-ghost'}`} 
                  onClick={() => { setSuperAdminSubTab('security'); fetchSuperAdminSecurityLogs(); }}
                  style={{ borderRadius: '8px', padding: '0.5rem 1rem' }}
                >
                  <ShieldCheck size={16} style={{ marginRight: '8px' }} />
                  <span>Security & Audits</span>
                </button>
              </div>

              {/* B2. SCHOOL WORKSPACE CONTEXT SUB-TAB */}
              {superAdminSubTab === 'school-context' && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
                  <div className="glass-card" style={{ padding: '2.5rem', maxWidth: '600px', width: '100%', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '2rem', alignItems: 'center', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center', textAlign: 'center' }}>
                      <div style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(37,99,235,0.05) 100%)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(59,130,246,0.25)', marginBottom: '0.5rem', boxShadow: '0 0 20px rgba(59,130,246,0.1)' }}>
                        <Building size={36} style={{ color: 'var(--primary)' }} />
                      </div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, letterSpacing: '-0.02em' }}>Select School Workspace</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: '1.5', maxWidth: '420px', margin: 0 }}>
                        Select a subscribed school to enter its management workspace. Once selected, all school-specific operations (Students, Employees, Academics, Fees, etc.) will be unlocked in your sidebar.
                      </p>
                    </div>

                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>School / Tenant Workspace</label>
                      <select 
                        value={activeSchoolId} 
                        onChange={(e) => changeActiveSchoolContext(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.75rem 1rem',
                          fontSize: '0.9rem',
                          borderRadius: '8px',
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          outline: 'none',
                          transition: 'border-color 0.2s',
                          fontWeight: '500'
                        }}
                      >
                        <option value="ALL" style={{ background: '#111111', color: 'white' }}>None (Global SaaS Control Tower)</option>
                        {schools.map(s => (
                          <option key={s.id} value={s.id} style={{ background: '#111111', color: 'white' }}>{s.name} ({s.subdomain || 'no subdomain'})</option>
                        ))}
                      </select>
                    </div>

                    {activeSchoolId && activeSchoolId !== 'ALL' ? (
                      <div className="glass-card" style={{ width: '100%', padding: '1.25rem', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--success)' }}>
                          <ShieldCheck size={20} />
                          <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>Active Workspace: {schoolName}</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
                          You have successfully entered the workspace for <strong>{schoolName}</strong>. All school-specific features (Admissions, Employee payroll, Fees records, Exams, Noticeboard) are now fully operational in your sidebar.
                        </p>
                        <button 
                          className="btn btn-ghost" 
                          onClick={() => changeActiveSchoolContext('ALL')}
                          style={{ marginTop: '0.25rem', alignSelf: 'flex-start', fontSize: '0.75rem', padding: '0.35rem 0.75rem', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '6px' }}
                        >
                          Exit School Workspace (Return to Global)
                        </button>
                      </div>
                    ) : (
                      <div className="glass-card" style={{ width: '100%', padding: '1.25rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-muted)' }}>
                          <Building size={20} />
                          <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>Global Control Context</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
                          No school context selected. School-specific options are hidden from the sidebar to prevent data exposure or confusion. Select a school above to start managing a tenant workspace.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}


              {/* A. OVERVIEW SUB-TAB */}
              {superAdminSubTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {/* Top Row KPI Blocks */}
                  <div className="grid-cols-4">
                    <div className="stat-card blue" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.1) 0%, rgba(29,78,216,0.05) 100%)', border: '1px solid rgba(37,99,235,0.2)' }}>
                      <div className="stat-icon" style={{ backgroundColor: 'rgba(37,99,235,0.2)', color: 'var(--primary)' }}><IndianRupee size={22} /></div>
                      <div className="stat-details">
                        <span>Total Revenue (MRR)</span>
                        <h3>₹{(superAdminStats?.mrr || 0).toLocaleString('en-IN')}</h3>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--success)', fontWeight: '600' }}>₹{(superAdminStats?.arr || 0).toLocaleString('en-IN')} ARR</span>
                      </div>
                    </div>

                    <div className="stat-card green" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(4,120,87,0.05) 100%)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <div className="stat-icon" style={{ backgroundColor: 'rgba(16,185,129,0.2)', color: 'var(--success)' }}><BookOpen size={22} /></div>
                      <div className="stat-details">
                        <span>Active Schools</span>
                        <h3>{superAdminStats?.activeSchoolsCount || 0}</h3>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{superAdminStats?.totalSchoolsCount || 0} registered total</span>
                      </div>
                    </div>

                    <div className="stat-card purple" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(109,40,217,0.05) 100%)', border: '1px solid rgba(139,92,246,0.2)' }}>
                      <div className="stat-icon" style={{ backgroundColor: 'rgba(139,92,246,0.2)', color: '#8b5cf6' }}><Users size={22} /></div>
                      <div className="stat-details">
                        <span>Total Active Users</span>
                        <h3>{(superAdminStats?.totalUsersCount || 0).toLocaleString()}</h3>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Students, teachers, parents</span>
                      </div>
                    </div>

                    <div className="stat-card coral" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.1) 0%, rgba(185,28,28,0.05) 100%)', border: '1px solid rgba(239,68,68,0.2)' }}>
                      <div className="stat-icon" style={{ backgroundColor: 'rgba(239,68,68,0.2)', color: 'var(--danger)' }}><HelpCircle size={22} /></div>
                      <div className="stat-details">
                        <span>Pending Tickets</span>
                        <h3 style={{ color: 'var(--danger)' }}>{superAdminStats?.pendingTicketsCount || 0}</h3>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Requiring support response</span>
                      </div>
                    </div>
                  </div>

                  {/* Middle Row: Visual Revenue Growth & System Health */}
                  <div className="grid-cols-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
                    {/* Revenue Growth SVG Chart */}
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyItems: 'stretch' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Activity size={18} style={{ color: 'var(--primary)' }} />
                        <span>SaaS Revenue Growth (Last 6 Months)</span>
                      </h3>
                      <div style={{ width: '100%', height: '220px', position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingTop: '10px' }}>
                        {superAdminStats?.revenueGrowth?.map((item, idx) => {
                          const maxVal = Math.max(...superAdminStats.revenueGrowth.map(r => r.revenue), 1);
                          const heightPct = (item.revenue / maxVal) * 85; // cap at 85% height
                          return (
                            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' }}>
                              {/* Hover Tooltip Value */}
                              <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--primary)', marginBottom: '4px' }}>
                                ₹{item.revenue.toLocaleString()}
                              </span>
                              {/* Bar */}
                              <div 
                                style={{ 
                                  width: '45px', 
                                  height: `${heightPct}%`, 
                                  background: 'linear-gradient(to top, var(--primary) 0%, rgba(37,99,235,0.6) 100%)', 
                                  borderRadius: '6px 6px 0 0',
                                  transition: 'all 0.3s ease',
                                  cursor: 'pointer',
                                  boxShadow: '0 4px 12px rgba(37,99,235,0.2)'
                                }}
                                title={`₹${item.revenue.toLocaleString()}`}
                              />
                              {/* X-Label */}
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', fontWeight: '600' }}>
                                {item.month}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* System Health Status */}
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Wrench size={18} style={{ color: '#8b5cf6' }} />
                        <span>System Server Status</span>
                      </h3>

                      {/* Uptime and DB stats */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)', animation: 'pulse 1.5s infinite' }} />
                          <span style={{ fontSize: '0.8125rem', fontWeight: '600' }}>API Gateway Uptime</span>
                        </div>
                        <span className="badge badge-success" style={{ fontWeight: '700' }}>99.9% Online</span>
                      </div>

                      {/* CPU Bar */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>CPU LOAD</span>
                          <span style={{ color: superAdminStats?.serverHealth?.cpuLoad > 80 ? 'var(--danger)' : 'var(--text-color)' }}>
                            {superAdminStats?.serverHealth?.cpuLoad || 0}%
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div 
                            style={{ 
                              width: `${superAdminStats?.serverHealth?.cpuLoad || 0}%`, 
                              height: '100%', 
                              backgroundColor: superAdminStats?.serverHealth?.cpuLoad > 80 ? 'var(--danger)' : 'var(--primary)',
                              borderRadius: '3px'
                            }} 
                          />
                        </div>
                      </div>

                      {/* Memory Bar */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>MEMORY ALLOCATION</span>
                          <span style={{ color: superAdminStats?.serverHealth?.memoryUsedPercentage > 85 ? 'var(--danger)' : 'var(--text-color)' }}>
                            {superAdminStats?.serverHealth?.memoryUsedPercentage || 0}%
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div 
                            style={{ 
                              width: `${superAdminStats?.serverHealth?.memoryUsedPercentage || 0}%`, 
                              height: '100%', 
                              backgroundColor: superAdminStats?.serverHealth?.memoryUsedPercentage > 85 ? 'var(--danger)' : '#8b5cf6',
                              borderRadius: '3px'
                            }} 
                          />
                        </div>
                      </div>

                      {/* DB Size */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600', padding: '0.25rem 0' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>DATABASE SIZE</span>
                        <span style={{ color: 'var(--text-color)' }}>{superAdminStats?.serverHealth?.dbSize || '12.4 MB'}</span>
                      </div>

                      {/* VM Uptime */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600', padding: '0.25rem 0' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>SERVER RUNTIME</span>
                        <span style={{ color: 'var(--text-color)' }}>
                          {superAdminStats?.serverHealth?.uptime ? `${Math.floor(superAdminStats.serverHealth.uptime / 3600)}h ${Math.floor((superAdminStats.serverHealth.uptime % 3600) / 60)}m` : '0h 0m'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Top Using Schools & Support Alert List */}
                  <div className="grid-cols-2">
                    {/* Top Schools */}
                    <div className="glass-card" style={{ padding: '1.5rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <GraduationCap size={18} style={{ color: 'var(--success)' }} />
                        <span>Top Active Schools (User Scales)</span>
                      </h3>
                      <div className="table-container">
                        <table className="premium-table">
                          <thead>
                            <tr>
                              <th>School Name</th>
                              <th style={{ textAlign: 'center' }}>Total Users</th>
                              <th style={{ textAlign: 'center' }}>Storage Size</th>
                            </tr>
                          </thead>
                          <tbody>
                            {superAdminStats?.topUsingSchools?.map((school, idx) => (
                              <tr key={school.id || idx}>
                                <td style={{ fontWeight: '700' }}>{school.name}</td>
                                <td style={{ textAlign: 'center', fontWeight: '600' }}>{school.userCount} users</td>
                                <td style={{ textAlign: 'center' }}><span className="badge badge-info">{school.storageGb} GB</span></td>
                              </tr>
                            ))}
                            {(!superAdminStats?.topUsingSchools || superAdminStats.topUsingSchools.length === 0) && (
                              <tr>
                                <td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No schools active.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Support desk notifications */}
                    <div className="glass-card" style={{ padding: '1.5rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <HelpCircle size={18} style={{ color: 'var(--danger)' }} />
                        <span>Recent Open Support Tickets</span>
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {superAdminStats?.recentTickets?.slice(0, 3).map((ticket, idx) => (
                          <div key={ticket.id || idx} style={{ padding: '0.875rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(255,255,255,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)' }}>{ticket.school_name}</span>
                              <strong style={{ fontSize: '0.875rem', color: 'var(--text-color)' }}>{ticket.subject}</strong>
                              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{ticket.description.slice(0, 80)}{ticket.description.length > 80 ? '...' : ''}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                              <span className={`badge ${ticket.priority === 'Critical' || ticket.priority === 'High' ? 'badge-danger' : 'badge-warning'}`}>
                                {ticket.priority}
                              </span>
                              <button 
                                className="btn btn-ghost" 
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', height: 'auto', color: 'var(--success)' }}
                                onClick={async () => {
                                  if (confirm("Resolve this support ticket?")) {
                                    try {
                                      await resolveTicket(ticket.id);
                                      alert("Ticket resolved successfully!");
                                    } catch (e) {
                                      alert("Failed to resolve: " + e.message);
                                    }
                                  }
                                }}
                              >
                                <CheckCircle size={12} style={{ marginRight: '4px' }} />
                                <span>Resolve</span>
                              </button>
                            </div>
                          </div>
                        ))}
                        {(!superAdminStats?.recentTickets || superAdminStats.recentTickets.length === 0) && (
                          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                            All clear! No pending support tickets.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* B. SCHOOLS & BILLING SUB-TAB */}
              {superAdminSubTab === 'schools-billing' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {showOnboardingForm ? (
                    <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '2rem' }}>
                      <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                        <h3 style={{ margin: 0 }}>SaaS Tenant Onboarding & Technical Provisioning</h3>
                        <button className="btn btn-secondary" onClick={() => setShowOnboardingForm(false)}>
                          <span>Back to Directory</span>
                        </button>
                      </div>

                      {schoolSetupMsg.text && (
                        <div className={`status-alert ${schoolSetupMsg.type}`} style={{ margin: '1rem 0', padding: '0.75rem', borderRadius: 'var(--radius-sm)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          {schoolSetupMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                          <span style={{ fontSize: '0.85rem' }}>{schoolSetupMsg.text}</span>
                        </div>
                      )}

                      {/* Onboarding Form */}
                      <form onSubmit={handleAddSchool} className="glass-card form-box" style={{ borderLeft: '3px solid var(--primary)', padding: '2rem' }}>
                        <h4 style={{ fontSize: '1.25rem', fontWeight: '800', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Building size={20} style={{ color: 'var(--primary)' }} />
                          <span>SaaS Tenant Onboarding & Technical Provisioning</span>
                        </h4>

                        {/* Section 1: Basic Identity & Branding */}
                        <div style={{ marginBottom: '2rem' }}>
                          <h5 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>1. Basic School Identity & Branding</h5>
                          <div className="grid-cols-3" style={{ gap: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label">School Code / ID *</label>
                              <input type="text" required className="input-field" placeholder="SCH002" value={newSchoolForm.id} onChange={e => setNewSchoolForm({...newSchoolForm, id: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Official School Name *</label>
                              <input type="text" required className="input-field" placeholder="Horizon Academy" value={newSchoolForm.name} onChange={e => setNewSchoolForm({...newSchoolForm, name: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Board of Education *</label>
                              <select className="input-field" value={newSchoolForm.boardOfEducation} onChange={e => setNewSchoolForm({...newSchoolForm, boardOfEducation: e.target.value})}>
                                <option value="CBSE">CBSE (Central Board)</option>
                                <option value="ICSE">ICSE / ISC</option>
                                <option value="IB">IB (International Baccalaureate)</option>
                                <option value="Cambridge">Cambridge IGCSE</option>
                                <option value="State Board">State Board</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Affiliation / Reg Number</label>
                              <input type="text" className="input-field" placeholder="AFF-987654" value={newSchoolForm.affiliationNumber} onChange={e => setNewSchoolForm({...newSchoolForm, affiliationNumber: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Primary Phone</label>
                              <input type="text" className="input-field" placeholder="+91 98765 43210" value={newSchoolForm.phone} onChange={e => setNewSchoolForm({...newSchoolForm, phone: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Official Email</label>
                              <input type="email" className="input-field" placeholder="info@horizon.com" value={newSchoolForm.email} onChange={e => setNewSchoolForm({...newSchoolForm, email: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Emergency Contact Phone</label>
                              <input type="text" className="input-field" placeholder="+91 99999 88888" value={newSchoolForm.emergencyContact} onChange={e => setNewSchoolForm({...newSchoolForm, emergencyContact: e.target.value})} />
                            </div>
                            <div className="form-group" style={{ gridColumn: 'span 2' }}>
                              <label className="form-label">Official Address *</label>
                              <input type="text" required className="input-field" placeholder="456 Skyline Blvd" value={newSchoolForm.address} onChange={e => setNewSchoolForm({...newSchoolForm, address: e.target.value})} />
                            </div>
                          </div>

                          <div className="grid-cols-3" style={{ gap: '1rem', marginTop: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label">School Logo URL</label>
                              <input type="url" className="input-field" placeholder="https://example.com/logo.png" value={newSchoolForm.logo} onChange={e => setNewSchoolForm({...newSchoolForm, logo: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Letterhead Graphic URL</label>
                              <input type="url" className="input-field" placeholder="https://example.com/letterhead.png" value={newSchoolForm.letterhead} onChange={e => setNewSchoolForm({...newSchoolForm, letterhead: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Principal Signature URL</label>
                              <input type="url" className="input-field" placeholder="https://example.com/signature.png" value={newSchoolForm.principalSignature} onChange={e => setNewSchoolForm({...newSchoolForm, principalSignature: e.target.value})} />
                            </div>
                          </div>

                          <div className="grid-cols-3" style={{ gap: '1rem', marginTop: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <span>Primary Brand Color</span>
                                <input type="color" value={newSchoolForm.primaryColor} onChange={e => setNewSchoolForm({...newSchoolForm, primaryColor: e.target.value})} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, width: '20px', height: '20px' }} />
                              </label>
                              <input type="text" className="input-field" value={newSchoolForm.primaryColor} onChange={e => setNewSchoolForm({...newSchoolForm, primaryColor: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <span>Secondary Brand Color</span>
                                <input type="color" value={newSchoolForm.secondaryColor} onChange={e => setNewSchoolForm({...newSchoolForm, secondaryColor: e.target.value})} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, width: '20px', height: '20px' }} />
                              </label>
                              <input type="text" className="input-field" value={newSchoolForm.secondaryColor} onChange={e => setNewSchoolForm({...newSchoolForm, secondaryColor: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Custom Subdomain / Sub-Route *</label>
                              <input type="text" required className="input-field" placeholder="horizon" value={newSchoolForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')} disabled style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)' }} />
                            </div>
                          </div>
                        </div>

                        {/* Section 2: Localization & Regional Settings */}
                        <div style={{ marginBottom: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                          <h5 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>2. Localization & Regional Settings</h5>
                          <div className="grid-cols-4" style={{ gap: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label">Time Zone *</label>
                              <select className="input-field" value={newSchoolForm.timeZone} onChange={e => setNewSchoolForm({...newSchoolForm, timeZone: e.target.value})}>
                                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                <option value="UTC">UTC</option>
                                <option value="US/Eastern">US/Eastern (EST)</option>
                                <option value="Europe/London">Europe/London (GMT)</option>
                                <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Currency Symbol *</label>
                              <input type="text" required className="input-field" placeholder="₹" value={newSchoolForm.currencySymbol} onChange={e => setNewSchoolForm({...newSchoolForm, currencySymbol: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Tax Rate (VAT/GST) %</label>
                              <input type="number" step="0.01" className="input-field" placeholder="18.00" value={newSchoolForm.taxRate} onChange={e => setNewSchoolForm({...newSchoolForm, taxRate: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Academic Calendar Cycle *</label>
                              <select className="input-field" value={newSchoolForm.academicCycle} onChange={e => setNewSchoolForm({...newSchoolForm, academicCycle: e.target.value})}>
                                <option value="April-March">April to March</option>
                                <option value="September-June">September to June</option>
                                <option value="January-December">January to December</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Language Locale *</label>
                              <select className="input-field" value={newSchoolForm.locale} onChange={e => setNewSchoolForm({...newSchoolForm, locale: e.target.value})}>
                                <option value="en-IN">English (India) - en-IN</option>
                                <option value="en-US">English (US) - en-US</option>
                                <option value="es-ES">Spanish - es-ES</option>
                                <option value="fr-FR">French - fr-FR</option>
                                <option value="hi-IN">Hindi - hi-IN</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Section 3: Subscription, Billing & Feature Toggling */}
                        <div style={{ marginBottom: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                          <h5 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>3. Subscription & Feature Flags</h5>
                          <div className="grid-cols-3" style={{ gap: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label">Plan Tier *</label>
                              <select className="input-field" value={newSchoolForm.plan} onChange={e => setNewSchoolForm({...newSchoolForm, plan: e.target.value})}>
                                <option value="Trial">Trial Plan</option>
                                <option value="Basic">Basic Plan</option>
                                <option value="Pro">Pro Plan</option>
                                <option value="Enterprise">Enterprise Plan</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Plan Price (Monthly) *</label>
                              <input type="number" required className="input-field" placeholder="199.00" value={newSchoolForm.planPrice} onChange={e => setNewSchoolForm({...newSchoolForm, planPrice: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Renewal / Expiry Date *</label>
                              <input type="date" required className="input-field" value={newSchoolForm.renewalDate} onChange={e => setNewSchoolForm({...newSchoolForm, renewalDate: e.target.value})} />
                            </div>
                          </div>

                          <div style={{ marginTop: '1.25rem' }}>
                            <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Module Access (Feature Flags)</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.75rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '8px' }}>
                              {['Admissions', 'Fees', 'Inventory', 'Notices', 'Academics', 'Attendance', 'Assets', 'PTM', 'Discipline'].map(service => (
                                <label key={service} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                                  <input 
                                    type="checkbox" 
                                    checked={newSchoolForm.services.includes(service)} 
                                    onChange={() => handleServiceToggle(service)} 
                                    style={{ width: '15px', height: '15px', cursor: 'pointer' }}
                                  />
                                  <span>{service}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Section 4: Resource Isolation & Usage Caps */}
                        <div style={{ marginBottom: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                          <h5 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>4. Resource Isolation & Usage Caps</h5>
                          <div className="grid-cols-3" style={{ gap: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label">Custom Domain Mapping</label>
                              <input type="text" className="input-field" placeholder="erp.horizonacademy.edu" value={newSchoolForm.customDomain} onChange={e => setNewSchoolForm({...newSchoolForm, customDomain: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Database Strategy *</label>
                              <select className="input-field" value={newSchoolForm.databaseStrategy} onChange={e => setNewSchoolForm({...newSchoolForm, databaseStrategy: e.target.value})}>
                                <option value="Shared-DB">Shared PostgreSQL (Schema Isolation)</option>
                                <option value="Multi-DB">Dedicated PostgreSQL Instance (Physical Isolation)</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Dedicated Storage Bucket *</label>
                              <input type="text" className="input-field" placeholder="horizon-academy-bucket" value={newSchoolForm.storageBucket} onChange={e => setNewSchoolForm({...newSchoolForm, storageBucket: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Max Active Students CAP *</label>
                              <input type="number" required className="input-field" value={newSchoolForm.maxStudents} onChange={e => setNewSchoolForm({...newSchoolForm, maxStudents: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Cloud Storage Limit (GB) *</label>
                              <input type="number" required className="input-field" value={newSchoolForm.storageLimitGb} onChange={e => setNewSchoolForm({...newSchoolForm, storageLimitGb: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Monthly SMS/WhatsApp Notification Quota *</label>
                              <input type="number" required className="input-field" value={newSchoolForm.smsQuota} onChange={e => setNewSchoolForm({...newSchoolForm, smsQuota: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Invoicing & Payment Gateway *</label>
                              <select className="input-field" value={newSchoolForm.paymentGateway} onChange={e => setNewSchoolForm({...newSchoolForm, paymentGateway: e.target.value})}>
                                <option value="Stripe">Stripe Card</option>
                                <option value="Razorpay">Razorpay UPI</option>
                                <option value="PayPal">PayPal Invoice</option>
                                <option value="Bank">Bank Transfer</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Section 5: First Admin (Root User) Creation */}
                        <div style={{ marginBottom: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                          <h5 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>5. Root Administrator Credentials</h5>
                          <div className="grid-cols-2" style={{ gap: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label">Root Admin Email Address *</label>
                              <input type="email" required className="input-field" placeholder="admin@horizon.com" value={newSchoolForm.adminEmail} onChange={e => setNewSchoolForm({...newSchoolForm, adminEmail: e.target.value})} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Root Admin Password *</label>
                              <input type="password" required className="input-field" placeholder="••••••••" value={newSchoolForm.adminPassword} onChange={e => setNewSchoolForm({...newSchoolForm, adminPassword: e.target.value})} />
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.25rem' }}>
                          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}>
                            <Plus size={18} style={{ marginRight: '8px' }} />
                            <span>Onboard School & Provision Infrastructure</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <>
                      {/* Shortcut Toolbar */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text-color)' }}>Onboarded Schools Directory</h3>
                        <button className="btn btn-primary" onClick={() => {
                          setSchoolSetupMsg({ type: '', text: '' });
                          setShowOnboardingForm(true);
                        }}>
                          <Plus size={16} style={{ marginRight: '8px' }} />
                          <span>Onboard New School</span>
                        </button>
                      </div>

                      {subUpdateMsg.text && (
                        <div className={`glass-card alert-${subUpdateMsg.type === 'error' ? 'danger' : 'success'}`} style={{ padding: '1rem', borderLeft: '4px solid' }}>
                          {subUpdateMsg.text}
                        </div>
                      )}

                      {schoolSetupMsg.text && (
                        <div className={`status-alert ${schoolSetupMsg.type}`} style={{ margin: '1rem 0', padding: '0.75rem', borderRadius: 'var(--radius-sm)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          {schoolSetupMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                          <span style={{ fontSize: '0.85rem' }}>{schoolSetupMsg.text}</span>
                        </div>
                      )}

                  {/* Plan distribution chart / visual */}
                  <div className="glass-card" style={{ padding: '1.25rem' }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>Plan Distribution Tiers</h4>
                    <div style={{ display: 'flex', height: '28px', borderRadius: '6px', overflow: 'hidden', width: '100%', border: '1px solid var(--border-color)' }}>
                      {superAdminStats?.planDistribution?.map((plan, idx) => {
                        const total = superAdminStats.totalSchoolsCount || 1;
                        const widthPct = (plan.count / total) * 100;
                        const colors = ['var(--primary)', '#8b5cf6', 'var(--success)', 'var(--warning)'];
                        if (widthPct === 0) return null;
                        return (
                          <div 
                            key={idx} 
                            style={{ 
                              width: `${widthPct}%`, 
                              height: '100%', 
                              backgroundColor: colors[idx % colors.length], 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              color: '#fff', 
                              fontSize: '0.6875rem', 
                              fontWeight: '700' 
                            }}
                            title={`${plan.name}: ${plan.count} schools (${Math.round(widthPct)}%)`}
                          >
                            {plan.name} ({plan.count})
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Schools directory table */}
                  <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <div className="table-container">
                      <table className="premium-table">
                        <thead>
                          <tr>
                            <th>School Details</th>
                            <th>Subdomain</th>
                            <th style={{ textAlign: 'center' }}>Plan Tier</th>
                            <th style={{ textAlign: 'center' }}>Price/mo</th>
                            <th style={{ textAlign: 'center' }}>Renewal</th>
                            <th style={{ textAlign: 'center' }}>Scales</th>
                            <th style={{ textAlign: 'center' }}>Status</th>
                            <th style={{ textAlign: 'center' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {schools?.map((school) => (
                            <tr key={school.id}>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  {school.logo ? (
                                    <img src={school.logo} alt="Logo" style={{ width: '32px', height: '32px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
                                  ) : (
                                    <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: 'var(--primary-hover)', color: '#fff', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.875rem' }}>
                                      {school.name[0]}
                                    </div>
                                  )}
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <strong style={{ color: 'var(--text-color)', fontSize: '0.875rem' }}>{school.name}</strong>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{school.address}</span>
                                  </div>
                                </div>
                              </td>
                              <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{school.subdomain}</td>
                              <td style={{ textAlign: 'center' }}>
                                <span className={`badge ${school.plan === 'Enterprise' ? 'badge-danger' : school.plan === 'Pro' ? 'badge-primary' : school.plan === 'Basic' ? 'badge-info' : 'badge-warning'}`}>
                                  {school.plan}
                                </span>
                              </td>
                              <td style={{ textAlign: 'center', fontWeight: '700' }}>
                                ₹{(school.plan_price || 199).toLocaleString()}
                              </td>
                              <td style={{ textAlign: 'center', fontSize: '0.8125rem' }}>
                                {school.renewal_date || 'N/A'}
                              </td>
                              <td style={{ textAlign: 'center', fontSize: '0.8125rem', fontWeight: '600' }}>
                                {school.userCount} u / {school.studentCount} s / {school.classCount} c
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <span className={`badge ${school.is_active !== false ? 'badge-success' : 'badge-danger'}`}>
                                  {school.is_active !== false ? 'Active' : 'Suspended'}
                                </span>
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                                  <button 
                                    className="btn btn-ghost" 
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', height: 'auto' }}
                                    onClick={() => {
                                      setSelectedSchoolForSub(school);
                                      setSubForm({
                                        plan: school.plan || 'Pro',
                                        planPrice: school.plan_price || 199.00,
                                        renewalDate: school.renewal_date || '',
                                        isActive: school.is_active !== false,
                                        services: school.services || []
                                      });
                                      setSubUpdateMsg({ type: '', text: '' });
                                    }}
                                  >
                                    <Wrench size={12} style={{ marginRight: '4px' }} />
                                    <span>Manage</span>
                                  </button>
                                  {school.id !== 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' && school.subdomain !== 'default' && (
                                    <button 
                                      className="btn btn-ghost" 
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', height: 'auto', color: 'var(--danger)' }}
                                      onClick={async () => {
                                        if (confirm(`Are you sure you want to permanently delete school "${school.name}"? This will delete all isolated users, students, fees, and database records for this tenant.`)) {
                                          try {
                                            await deleteSchool(school.id);
                                            alert("School and database context deleted successfully.");
                                          } catch (err) {
                                            alert("Failed to delete school: " + err.message);
                                          }
                                        }
                                      }}
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                          {(!schools || schools.length === 0) && (
                            <tr>
                              <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>No schools found. Use the button to onboard one.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Payment gateway transaction ledger */}
                  <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Payment Gateway SaaS Transactions</h4>
                    <div className="table-container">
                      <table className="premium-table">
                        <thead>
                          <tr>
                            <th>Transaction ID</th>
                            <th>School Name</th>
                            <th>Plan Tier</th>
                            <th>Billing Amount</th>
                            <th>Billing Gateway</th>
                            <th>Invoice Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {superAdminStats?.paymentLogs?.map((log, idx) => (
                            <tr key={log.id || idx}>
                              <td style={{ fontFamily: 'monospace', fontWeight: '700' }}>{log.id}</td>
                              <td style={{ fontWeight: '600' }}>{log.schoolName}</td>
                              <td><span className="badge badge-info">{log.plan}</span></td>
                              <td style={{ fontWeight: '700' }}>₹{log.amount.toLocaleString()}</td>
                              <td style={{ fontSize: '0.8125rem' }}>{log.paymentMethod}</td>
                              <td style={{ fontSize: '0.8125rem' }}>{log.date}</td>
                              <td>
                                <span className={`badge ${log.status === 'Success' ? 'badge-success' : 'badge-danger'}`}>
                                  {log.status === 'Success' ? 'Paid' : 'Failed'}
                                </span>
                              </td>
                            </tr>
                          ))}
                          {(!superAdminStats?.paymentLogs || superAdminStats.paymentLogs.length === 0) && (
                            <tr>
                              <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>No transactions recorded yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
              )}

              {/* C. SUPPORT DESK SUB-TAB */}
              {superAdminSubTab === 'support' && (
                <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text-color)' }}>Support Desk Tickets Queue</h3>

                  {ticketActionMsg.text && (
                    <div className={`glass-card alert-${ticketActionMsg.type === 'error' ? 'danger' : 'success'}`} style={{ padding: '1rem', borderLeft: '4px solid' }}>
                      {ticketActionMsg.text}
                    </div>
                  )}

                  <div className="table-container">
                    <table className="premium-table">
                      <thead>
                        <tr>
                          <th>School</th>
                          <th>Subject / Issue</th>
                          <th style={{ textAlign: 'center' }}>Priority</th>
                          <th style={{ textAlign: 'center' }}>Status</th>
                          <th style={{ textAlign: 'center' }}>Date Submitted</th>
                          <th style={{ textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {superAdminTickets?.map((ticket) => (
                          <tr key={ticket.id}>
                            <td style={{ fontWeight: '700' }}>{ticket.school_name}</td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <strong style={{ color: 'var(--text-color)' }}>{ticket.subject}</strong>
                                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{ticket.description}</span>
                              </div>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`badge ${ticket.priority === 'Critical' || ticket.priority === 'High' ? 'badge-danger' : ticket.priority === 'Medium' ? 'badge-warning' : 'badge-info'}`}>
                                {ticket.priority}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span className={`badge ${ticket.status === 'Resolved' ? 'badge-success' : ticket.status === 'In Progress' ? 'badge-primary' : 'badge-danger'}`}>
                                {ticket.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center', fontSize: '0.8125rem' }}>
                              {ticket.created_at ? new Date(ticket.created_at).toISOString().split('T')[0] : 'N/A'}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                {ticket.status !== 'Resolved' && (
                                  <>
                                    <button 
                                      className="btn btn-ghost" 
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', height: 'auto', color: 'var(--success)' }}
                                      onClick={async () => {
                                        if (confirm("Resolve this support ticket?")) {
                                          setTicketActionMsg({ type: 'info', text: 'Updating ticket...' });
                                          try {
                                            await resolveTicket(ticket.id, 'Resolved');
                                            setTicketActionMsg({ type: 'success', text: 'Ticket marked resolved!' });
                                          } catch (e) {
                                            setTicketActionMsg({ type: 'error', text: e.message });
                                          }
                                        }
                                      }}
                                    >
                                      <CheckCircle size={12} style={{ marginRight: '4px' }} />
                                      <span>Resolve</span>
                                    </button>
                                    {ticket.status === 'Open' && (
                                      <button 
                                        className="btn btn-ghost" 
                                        style={{ padding: '4px 8px', fontSize: '0.75rem', height: 'auto', color: 'var(--primary)' }}
                                        onClick={async () => {
                                          setTicketActionMsg({ type: 'info', text: 'Updating ticket...' });
                                          try {
                                            await resolveTicket(ticket.id, 'In Progress');
                                            setTicketActionMsg({ type: 'success', text: 'Ticket marked in progress.' });
                                          } catch (e) {
                                            setTicketActionMsg({ type: 'error', text: e.message });
                                          }
                                        }}
                                      >
                                        <span>Start</span>
                                      </button>
                                    )}
                                  </>
                                )}
                                {ticket.status === 'Resolved' && (
                                  <span style={{ color: 'var(--success)', fontSize: '0.75rem', fontWeight: '600' }}>✓ Resolved</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {(!superAdminTickets || superAdminTickets.length === 0) && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem 0' }}>No support tickets in queue. All systems clear.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* D. BROADCAST CONSOLE SUB-TAB */}
              {superAdminSubTab === 'broadcast' && (
                <div className="grid-cols-2" style={{ gridTemplateColumns: '1fr 2fr' }}>
                  {/* Dispatcher Form */}
                  <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Megaphone size={18} style={{ color: 'var(--primary)' }} />
                      <span>New System Broadcast</span>
                    </h3>

                    {broadcastMsg.text && (
                      <div className={`glass-card alert-${broadcastMsg.type === 'error' ? 'danger' : 'success'}`} style={{ padding: '0.75rem', borderLeft: '4px solid', marginBottom: '1rem' }}>
                        {broadcastMsg.text}
                      </div>
                    )}

                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      setBroadcastMsg({ type: 'info', text: 'Dispatching broadcast...' });
                      try {
                        await addAnnouncement(announcementForm);
                        setBroadcastMsg({ type: 'success', text: 'Broadcast dispatched successfully to all portals!' });
                        setAnnouncementForm({ title: '', content: '', target: 'All' });
                      } catch (e) {
                        setBroadcastMsg({ type: 'error', text: e.message });
                      }
                    }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div className="form-group">
                        <label>Broadcast Title</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required
                          value={announcementForm.title}
                          onChange={(e) => setAnnouncementForm({...announcementForm, title: e.target.value})}
                          placeholder="e.g. Scheduled System Maintenance" 
                        />
                      </div>

                      <div className="form-group">
                        <label>Broadcast Scope (Target Audience)</label>
                        <select 
                          className="form-control"
                          value={announcementForm.target}
                          onChange={(e) => setAnnouncementForm({...announcementForm, target: e.target.value})}
                        >
                          <option value="All">All Tenants & Users (Global)</option>
                          <option value="Admin">School Administrators Only</option>
                          <option value="Teacher">Faculty & Staff Portals</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Announcement Body Content</label>
                        <textarea 
                          className="form-control" 
                          required
                          rows="4"
                          value={announcementForm.content}
                          onChange={(e) => setAnnouncementForm({...announcementForm, content: e.target.value})}
                          placeholder="Provide detail on the maintenance schedule or ERP platform feature release..."
                          style={{ resize: 'none' }}
                        />
                      </div>

                      <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                        <Megaphone size={16} style={{ marginRight: '8px' }} />
                        <span>Dispatch Broadcast</span>
                      </button>
                    </form>
                  </div>

                  {/* Previous Broadcast Ledger */}
                  <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-color)', marginBottom: '1.25rem' }}>Broadcast Dispatch History</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                      {superAdminAnnouncements?.map((item) => (
                        <div key={item.id} style={{ padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong style={{ color: 'var(--text-color)', fontSize: '0.9375rem' }}>{item.title}</strong>
                            <span className="badge badge-info">{item.target} Audience</span>
                          </div>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0' }}>{item.content}</p>
                          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                            Dispatched on: {item.created_at ? new Date(item.created_at).toLocaleString() : 'N/A'}
                          </span>
                        </div>
                      ))}
                      {(!superAdminAnnouncements || superAdminAnnouncements.length === 0) && (
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '4rem 0' }}>
                          No broadcast history found.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* E. SECURITY & AUDIT TRAIL SUB-TAB */}
              {superAdminSubTab === 'security' && (
                <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text-color)' }}>Security Audit Trail Ledger</h3>
                    <span className="badge badge-danger" style={{ fontWeight: '700' }}>
                      {superAdminSecurityLogs?.filter(l => l.action === 'FAILED_LOGIN').length || 0} Failed Login Alerts
                    </span>
                  </div>

                  <div className="table-container">
                    <table className="premium-table">
                      <thead>
                        <tr>
                          <th>Timestamp</th>
                          <th>Operator / User</th>
                          <th>Security Event Action</th>
                          <th>Event Details</th>
                          <th>IP Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {superAdminSecurityLogs?.map((log) => (
                          <tr key={log.id} style={log.action === 'FAILED_LOGIN' ? { backgroundColor: 'rgba(239,68,68,0.03)' } : log.action === 'DATA_EXPORT' ? { backgroundColor: 'rgba(245,158,11,0.03)' } : {}}>
                            <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                              {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <strong style={{ color: 'var(--text-color)', fontSize: '0.875rem' }}>{log.user_name || 'System'}</strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.user_id || 'N/A'}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`badge ${log.action === 'FAILED_LOGIN' ? 'badge-danger' : log.action === 'DATA_EXPORT' ? 'badge-warning' : 'badge-success'}`}>
                                {log.action}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.8125rem', fontWeight: '500' }}>{log.details}</td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{log.ip_address || '127.0.0.1'}</td>
                          </tr>
                        ))}
                        {(!superAdminSecurityLogs || superAdminSecurityLogs.length === 0) && (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem 0' }}>No security incidents or audits logged.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUBSCRIPTION MANAGEMENT MODAL OVERLAY */}
              {selectedSchoolForSub && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                  <div className="glass-card" style={{ width: '450px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-color)', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: '700' }}>Manage Subscription: {selectedSchoolForSub.name}</h4>
                      <button className="btn btn-ghost" style={{ padding: '4px', height: 'auto' }} onClick={() => setSelectedSchoolForSub(null)}><X size={18} /></button>
                    </div>

                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      setSubUpdateMsg({ type: 'info', text: 'Updating school subscription & services...' });
                      try {
                        await updateSchoolSubscription(selectedSchoolForSub.id, subForm);
                        await updateSchoolServices(selectedSchoolForSub.id, subForm.services);
                        setSubUpdateMsg({ type: 'success', text: `Successfully updated subscription parameters & services for ${selectedSchoolForSub.name}!` });
                        setSelectedSchoolForSub(null);
                      } catch (err) {
                        setSubUpdateMsg({ type: 'error', text: err.message });
                      }
                    }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div className="form-group">
                        <label>Plan Tier</label>
                        <select 
                          className="form-control"
                          value={subForm.plan}
                          onChange={(e) => {
                            const selectedPlan = e.target.value;
                            const defaultPrices = { Basic: 99.00, Pro: 199.00, Enterprise: 499.00, Trial: 0.00 };
                            setSubForm({
                              ...subForm,
                              plan: selectedPlan,
                              planPrice: defaultPrices[selectedPlan] || 199.00
                            });
                          }}
                        >
                          <option value="Basic">Basic ($99/mo)</option>
                          <option value="Pro">Pro ($199/mo)</option>
                          <option value="Enterprise">Enterprise ($499/mo)</option>
                          <option value="Trial">Trial ($0/mo)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Subscription Price / Month (₹)</label>
                        <input 
                          type="number" 
                          className="form-control"
                          value={subForm.planPrice}
                          onChange={(e) => setSubForm({...subForm, planPrice: parseFloat(e.target.value)})}
                          required 
                        />
                      </div>

                      <div className="form-group">
                        <label>Subscription Renewal Date</label>
                        <input 
                          type="date" 
                          className="form-control"
                          value={subForm.renewalDate}
                          onChange={(e) => setSubForm({...subForm, renewalDate: e.target.value})}
                        />
                      </div>

                      <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '0.5rem' }}>
                        <input 
                          type="checkbox" 
                          id="schoolActiveStatus"
                          checked={subForm.isActive}
                          onChange={(e) => setSubForm({...subForm, isActive: e.target.checked})}
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        <label htmlFor="schoolActiveStatus" style={{ margin: 0, cursor: 'pointer', fontWeight: '600' }}>School Account Active (Un-suspended)</label>
                      </div>

                      <div className="form-group" style={{ marginTop: '0.5rem' }}>
                        <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block', fontSize: '0.85rem', fontWeight: '600' }}>Module Access (Feature Flags)</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: '6px' }}>
                          {['Admissions', 'Fees', 'Inventory', 'Notices', 'Academics', 'Attendance', 'Assets', 'PTM', 'Discipline'].map(service => {
                            const isChecked = subForm.services?.includes(service);
                            return (
                              <label key={service} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.75rem' }}>
                                <input 
                                  type="checkbox" 
                                  checked={isChecked} 
                                  onChange={() => {
                                    const current = [...(subForm.services || [])];
                                    const idx = current.indexOf(service);
                                    if (idx > -1) {
                                      current.splice(idx, 1);
                                    } else {
                                      current.push(service);
                                    }
                                    setSubForm({ ...subForm, services: current });
                                  }} 
                                  style={{ width: '14px', height: '14px', cursor: 'pointer' }}
                                />
                                <span>{service}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                        <CheckCircle size={16} style={{ marginRight: '8px' }} />
                        <span>Apply Changes</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ──────────────────────────────────────────────────────────────────
               SCHOOL ADMIN DASHBOARD VIEW (PREVIOUS STYLE PRESERVED)
               ────────────────────────────────────────────────────────────────── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Double-row KPI Cards */}
              <div className="grid-cols-5" style={{ marginBottom: '1.25rem' }}>
                <div className="stat-card blue">
                  <div className="stat-icon"><Users size={20} /></div>
                  <div className="stat-details">
                    <span>Active Students</span>
                    <h3>{students?.length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{students?.length || 0} total</span>
                  </div>
                </div>
                
                <div className="stat-card purple">
                  <div className="stat-icon"><UserCheck size={20} /></div>
                  <div className="stat-details">
                    <span>Teachers</span>
                    <h3>{users?.filter(u => u.role === 'Teacher').length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{users?.filter(u => u.role === 'Teacher').length || 0} staff total</span>
                  </div>
                </div>

                <div className="stat-card coral">
                  <div className="stat-icon"><BookOpen size={20} /></div>
                  <div className="stat-details">
                    <span>Classes</span>
                    <h3>{classes?.length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{classes?.reduce((acc, c) => acc + Number(c.capacity || 0), 0) || 0} seats</span>
                  </div>
                </div>

                <div className="stat-card green">
                  <div className="stat-icon"><ClipboardList size={20} /></div>
                  <div className="stat-details">
                    <span>Subjects</span>
                    <h3>{subjects?.length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{subjects?.length || 0} assignments</span>
                  </div>
                </div>

                <div className="stat-card amber">
                  <div className="stat-icon"><Users size={20} /></div>
                  <div className="stat-details">
                    <span>Parents</span>
                    <h3>{users?.filter(u => u.role === 'Parent').length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{users?.filter(u => u.role === 'Parent').length || 0} links</span>
                  </div>
                </div>
              </div>

              <div className="grid-cols-5" style={{ marginBottom: '1.5rem' }}>
                <div className="stat-card green">
                  <div className="stat-icon"><IndianRupee size={20} /></div>
                  <div className="stat-details">
                    <span>Today's Collection</span>
                    <h3>₹0</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>₹14,000 all-time</span>
                  </div>
                </div>

                <div className="stat-card coral">
                  <div className="stat-icon"><IndianRupee size={20} /></div>
                  <div className="stat-details">
                    <span>Outstanding</span>
                    <h3 style={{ color: 'var(--danger)' }}>₹{(studentFeeAllocations?.filter(a => a.status !== 'Paid').reduce((acc, a) => acc + Math.max(0, Number(a.net_amount_due || 0) - Number(a.amount_paid || 0)), 0) || 0).toLocaleString('en-IN')}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{studentFeeAllocations?.filter(a => a.status === 'Unpaid').length || 0} unpaid</span>
                  </div>
                </div>

                <div className="stat-card blue">
                  <div className="stat-icon"><Activity size={20} /></div>
                  <div className="stat-details">
                    <span>Today Attendance</span>
                    <h3>0%</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>0 records</span>
                  </div>
                </div>

                <div className="stat-card purple">
                  <div className="stat-icon"><GraduationCap size={20} /></div>
                  <div className="stat-details">
                    <span>Active Exams</span>
                    <h3>{exams?.length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{exams?.filter(e => e.status === 'Published').length || 0} published</span>
                  </div>
                </div>

                <div className="stat-card amber">
                  <div className="stat-icon"><ShieldAlert size={20} /></div>
                  <div className="stat-details">
                    <span>Open Incidents</span>
                    <h3>{discipline?.filter(d => d.status === 'Pending').length || 0}</h3>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{discipline?.filter(d => d.status === 'Pending').length || 0} critical</span>
                  </div>
                </div>
              </div>

              {/* Today's Accounts panel & Action Items alerts */}
              <div className="grid-cols-2" style={{ marginBottom: '1.5rem' }}>
                <div className="glass-card">
                  <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>Today's Accounts Ledger</h3>
                  <div style={{ display: 'flex', gap: '2rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>INCOME</span>
                      <h4 style={{ color: 'var(--success)' }}>+₹0</h4>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>EXPENSE</span>
                      <h4 style={{ color: 'var(--danger)' }}>-₹0</h4>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>NET BALANCE</span>
                      <h4>₹0</h4>
                    </div>
                  </div>
                </div>

                <div className="glass-card">
                  <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>Action items alerts</h3>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-success">0 Absent Today</span>
                    <span className="badge badge-danger">{studentFeeAllocations?.filter(a => a.status === 'Unpaid').length || 0} Overdue Fees</span>
                    <span className="badge badge-warning">2 Docs to verify</span>
                    <span className="badge badge-info">{lowStockItems.length} Low stock items</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADMISSIONS TAB */}
      {activeTab === 'admissions' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>New Registrations Registry</h3>
            <button onClick={() => setShowRegModal(true)} className="btn btn-primary">
              <Plus size={16} />
              <span>New Registration</span>
            </button>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>REG NO</th>
                  <th>APPLICANT NAME</th>
                  <th>APPLYING CLASS</th>
                  <th>PARENTS MOBILE</th>
                  <th>ADMISSION FEE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td>{s.roll_number}</td>
                    <td style={{ fontWeight: '700' }}>{s.name}</td>
                    <td>{classes.find(c => c.id === s.class_id)?.name || s.class_id} - {s.section}</td>
                    <td>{s.phone}</td>
                    <td>₹2000</td>
                    <td>
                      <span className="badge badge-success">Enrolled</span>
                    </td>
                    <td>
                      <button onClick={() => handleDelete('students', s.id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem' }}>
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REGISTRATION MODAL DIALOG (Screenshot Matching) */}
      {showRegModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>New Registration</h3>
              <button className="modal-close-btn" onClick={() => setShowRegModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <div className="modal-body">
              <form id="regForm" onSubmit={(e) => { e.preventDefault(); handleAddSubmit('students', studentForm, setStudentForm, { name: '', roll_number: '', class_id: '', section: '', dob: '', gender: 'Male', parent_email: '', phone: '' }); }}>
                
                {/* APPLICANT SECTION */}
                <div className="modal-section-title">
                  <UserCheck size={16} />
                  <span>Applicant Info</span>
                </div>
                <div className="grid-cols-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input type="text" required className="input-field" placeholder="Aarav Sharma" value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender *</label>
                    <select className="input-field" value={studentForm.gender} onChange={e => setStudentForm({...studentForm, gender: e.target.value})}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of Birth *</label>
                    <input type="date" required className="input-field" value={studentForm.dob} onChange={e => setStudentForm({...studentForm, dob: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Admission ID / Roll *</label>
                    <input type="text" required className="input-field" placeholder="101" value={studentForm.roll_number} onChange={e => setStudentForm({...studentForm, roll_number: e.target.value})} />
                  </div>
                </div>

                {/* APPLYING FOR SECTION */}
                <div className="modal-section-title" style={{ marginTop: '1.25rem' }}>
                  <BookOpen size={16} />
                  <span>Applying For</span>
                </div>
                <div className="grid-cols-2">
                  <div className="form-group">
                    <label className="form-label">Class Name *</label>
                    <select 
                      required 
                      className="input-field" 
                      value={classes.find(c => c.id === studentForm.class_id)?.name || ''} 
                      onChange={e => handleStudentClassChange(e.target.value)}
                    >
                      <option value="">Select Class</option>
                      {Array.from(new Set(classes.map(c => c.name))).map(name => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Class Section *</label>
                    <select 
                      required 
                      className="input-field" 
                      value={studentForm.section} 
                      onChange={e => handleStudentSectionChange(e.target.value)}
                      disabled={!(classes.find(c => c.id === studentForm.class_id)?.name)}
                    >
                      <option value="">Select Section</option>
                      {classes.filter(c => c.name === (classes.find(cls => cls.id === studentForm.class_id)?.name || '')).map(c => (
                        <option key={c.section} value={c.section}>{c.section}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* PARENTS / GUARDIAN SECTION */}
                <div className="modal-section-title" style={{ marginTop: '1.25rem' }}>
                  <Users size={16} />
                  <span>Parents / Guardian</span>
                </div>
                <div className="grid-cols-2">
                  <div className="form-group">
                    <label className="form-label">Father/Guardian Email *</label>
                    <input type="email" required className="input-field" placeholder="parent@school.com" value={studentForm.parent_email} onChange={e => setStudentForm({...studentForm, parent_email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Father Mobile *</label>
                    <input type="text" required className="input-field" placeholder="9876543213" value={studentForm.phone} onChange={e => setStudentForm({...studentForm, phone: e.target.value})} />
                  </div>
                </div>

              </form>
            </div>

            <div className="modal-footer">
              <button type="submit" form="regForm" className="btn btn-primary">Save Registration</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowRegModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* RENDER ADMIT STUDENT */}
      {activeTab === 'student-admit' && (
        <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '1.5rem' }}>
          
          <div className="admission-form-container">
            <div className="admission-form-header">
              <UserCheck size={18} />
              <span>Admission Form</span>
            </div>
            
            <div className="admission-form-body">
              <form onSubmit={handleAdmitSubmit}>
                <div className="admission-form-grid">
                  
                  {/* Row 1: Session */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Session *</label>
                    <div className="admission-form-input-wrapper">
                      <select 
                        required 
                        className="admission-pill-input" 
                        value={admitForm.session} 
                        onChange={e => setAdmitForm({...admitForm, session: e.target.value})}
                      >
                        <option value="2025-2026">2025-2026</option>
                        <option value="2024-2025">2024-2025</option>
                        <option value="2026-2027">2026-2027</option>
                      </select>
                    </div>
                  </div>
                  <div></div> {/* Spacer for 2-column layout row align */}

                  {/* Row 2: Admission No & Admission Date */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Admission No *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        required 
                        className="admission-pill-input" 
                        placeholder="241" 
                        value={admitForm.roll_number} 
                        onChange={e => setAdmitForm({...admitForm, roll_number: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Admission Date *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="date" 
                        required 
                        className="admission-pill-input" 
                        value={admitForm.enrollment_date} 
                        onChange={e => setAdmitForm({...admitForm, enrollment_date: e.target.value})} 
                      />
                    </div>
                  </div>

                  {/* Row 3: Class & Section */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Class *</label>
                    <div className="admission-form-input-wrapper">
                      <select 
                        required 
                        className="admission-pill-input" 
                        value={classes.find(c => c.id === admitForm.class_id)?.name || ''} 
                        onChange={e => handleAdmitClassChange(e.target.value)}
                      >
                        <option value="">Select Class</option>
                        {Array.from(new Set(classes.map(c => c.name))).map(name => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Section *</label>
                    <div className="admission-form-input-wrapper">
                      <select 
                        required 
                        className="admission-pill-input" 
                        value={admitForm.section} 
                        onChange={e => handleAdmitSectionChange(e.target.value)}
                        disabled={!(classes.find(c => c.id === admitForm.class_id)?.name)}
                      >
                        <option value="">Select Section</option>
                        {classes.filter(c => c.name === (classes.find(cls => cls.id === admitForm.class_id)?.name || '')).map(c => (
                          <option key={c.section} value={c.section}>{c.section}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 4: Roll No */}
                  <div className="admission-form-group admission-form-full-width">
                    <label className="admission-form-label">Roll No</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        className="admission-pill-input" 
                        style={{ width: '47.5%' }}
                        value={admitForm.roll_no} 
                        onChange={e => setAdmitForm({...admitForm, roll_no: e.target.value})} 
                      />
                      <span className="admission-form-note">
                        Note: Leave Roll no. blank if you want to add Roll no. automatically next to last Roll no. of the section.
                      </span>
                    </div>
                  </div>

                  {/* Row 5: Student Name & Nationality */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Student Name *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        required 
                        className="admission-pill-input" 
                        placeholder="Nancy" 
                        value={admitForm.name} 
                        onChange={e => setAdmitForm({...admitForm, name: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Nationality *</label>
                    <div className="admission-form-input-wrapper">
                      <select 
                        required 
                        className="admission-pill-input" 
                        value={admitForm.nationality} 
                        onChange={e => setAdmitForm({...admitForm, nationality: e.target.value})}
                      >
                        <option value="India">India</option>
                        <option value="USA">USA</option>
                        <option value="UK">UK</option>
                        <option value="Canada">Canada</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 6: Father's Name & Mother's Name */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Father's Name *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        required 
                        className="admission-pill-input input-soft-bg" 
                        placeholder="Surender Singh" 
                        value={admitForm.father_name} 
                        onChange={e => setAdmitForm({...admitForm, father_name: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Mother's Name *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        required 
                        className="admission-pill-input input-soft-bg" 
                        placeholder="LAKSHMI DEVI" 
                        value={admitForm.mother_name} 
                        onChange={e => setAdmitForm({...admitForm, mother_name: e.target.value})} 
                      />
                    </div>
                  </div>

                  {/* Row 7: Birthday & Gender */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Birthday *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="date" 
                        required 
                        className="admission-pill-input input-soft-bg" 
                        value={admitForm.dob} 
                        onChange={e => setAdmitForm({...admitForm, dob: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Gender *</label>
                    <div className="admission-form-input-wrapper">
                      <select 
                        required 
                        className="admission-pill-input" 
                        value={admitForm.gender} 
                        onChange={e => setAdmitForm({...admitForm, gender: e.target.value})}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 8: Phone No. & Email */}
                  <div className="admission-form-group">
                    <label className="admission-form-label">Phone No. *</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        required 
                        className="admission-pill-input input-soft-bg" 
                        placeholder="9053201011" 
                        value={admitForm.phone} 
                        onChange={e => setAdmitForm({...admitForm, phone: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Email</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="email" 
                        className="admission-pill-input" 
                        placeholder="parent@example.com" 
                        value={admitForm.parent_email} 
                        onChange={e => setAdmitForm({...admitForm, parent_email: e.target.value})} 
                      />
                    </div>
                  </div>

                  {/* Correspondence Address Section */}
                  <div className="admission-form-full-width address-section-header">
                    <span className="address-section-badge">Correspondence Address.</span>
                    <span className="address-section-note">
                      Note:- If City Or Village Not Found In The Given List Then Please Add From Setting-&gt;Master Entries-&gt;Add City Village.
                    </span>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">City/village</label>
                    <div className="admission-form-input-wrapper">
                      <select 
                        className="admission-pill-input" 
                        value={admitForm.city_village} 
                        onChange={e => {
                          const val = e.target.value;
                          setAdmitForm(prev => {
                            const updated = { ...prev, city_village: val };
                            if (prev.same_as_correspondence) {
                              updated.permanent_city_village = val;
                            }
                            return updated;
                          });
                        }}
                      >
                        <option value="Panipat - 132107">Panipat - 132107</option>
                        <option value="Karnal - 132001">Karnal - 132001</option>
                        <option value="Delhi - 110001">Delhi - 110001</option>
                        <option value="Hyderabad - 500081">Hyderabad - 500081</option>
                      </select>
                    </div>
                  </div>

                  <div className="admission-form-group">
                    <label className="admission-form-label">Address</label>
                    <div className="admission-form-input-wrapper">
                      <input 
                        type="text" 
                        className="admission-pill-input" 
                        placeholder="HN 123, Col" 
                        value={admitForm.correspondence_address} 
                        onChange={e => {
                          const val = e.target.value;
                          setAdmitForm(prev => {
                            const updated = { ...prev, correspondence_address: val };
                            if (prev.same_as_correspondence) {
                              updated.permanent_address = val;
                            }
                            return updated;
                          });
                        }} 
                      />
                    </div>
                  </div>

                  {/* Permanent Address Section */}
                  <div className="admission-form-full-width address-section-header">
                    <span className="address-section-badge">Permanent Address.</span>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: '600' }}>
                      <input 
                        type="checkbox" 
                        checked={admitForm.same_as_correspondence} 
                        onChange={e => {
                          const checked = e.target.checked;
                          setAdmitForm(prev => {
                            const updated = { ...prev, same_as_correspondence: checked };
                            if (checked) {
                              updated.permanent_address = prev.correspondence_address;
                              updated.permanent_city_village = prev.city_village;
                            }
                            return updated;
                          });
                        }} 
                      />
                      <span>Same as Correspondance Address</span>
                    </label>
                  </div>

                  {!admitForm.same_as_correspondence && (
                    <>
                      <div className="admission-form-group">
                        <label className="admission-form-label">City/village</label>
                        <div className="admission-form-input-wrapper">
                          <select 
                            className="admission-pill-input" 
                            value={admitForm.permanent_city_village} 
                            onChange={e => setAdmitForm({...admitForm, permanent_city_village: e.target.value})}
                          >
                            <option value="Panipat - 132107">Panipat - 132107</option>
                            <option value="Karnal - 132001">Karnal - 132001</option>
                            <option value="Delhi - 110001">Delhi - 110001</option>
                            <option value="Hyderabad - 500081">Hyderabad - 500081</option>
                          </select>
                        </div>
                      </div>

                      <div className="admission-form-group">
                        <label className="admission-form-label">Address</label>
                        <div className="admission-form-input-wrapper">
                          <input 
                            type="text" 
                            className="admission-pill-input" 
                            placeholder="Permanent Address Details" 
                            value={admitForm.permanent_address} 
                            onChange={e => setAdmitForm({...admitForm, permanent_address: e.target.value})} 
                          />
                        </div>
                      </div>
                    </>
                  )}

                </div>

                <div className="admission-submit-btn-container">
                  <button type="submit" className="admission-submit-btn">
                    Admit Student
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      )}

      {/* RENDER UPDATE STUDENT DIRECTORY */}
      {activeTab === 'student-update' && (() => {
        // Filter directory list using django-lms inspired fields
        const filteredStudents = students.filter(s => {
          if (directoryRollFilter && !s.roll_number.toLowerCase().includes(directoryRollFilter.toLowerCase())) return false;
          if (directoryNameFilter && !s.name.toLowerCase().includes(directoryNameFilter.toLowerCase())) return false;
          if (directoryEmailFilter && s.parent_email && !s.parent_email.toLowerCase().includes(directoryEmailFilter.toLowerCase())) return false;
          if (directoryClassFilter) {
            if (s.class_id !== directoryClassFilter) return false;
          }
          if (directorySectionFilter) {
            if (s.section !== directorySectionFilter) return false;
          }
          return true;
        });

        return (
          <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '2px solid #eaeaea', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ backgroundColor: 'var(--primary)', color: '#fff', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                  <Users size={20} />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-color)', margin: 0 }}>Student Directory</h2>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => {
                  let csvContent = "Roll ID,Student Name,Class,Section,Parent Email,Contact Phone,Status\n";
                  filteredStudents.forEach(s => {
                    const className = classes.find(c => c.id === s.class_id)?.name || '';
                    csvContent += `"${s.roll_number || ''}","${s.name || ''}","${className}","${s.section || ''}","${s.parent_email || ''}","${s.phone || ''}","${s.status || 'Active'}"\n`;
                  });
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.setAttribute("href", url);
                  link.setAttribute("download", "student_directory.csv");
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}>Download CSV</button>
                <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => window.print()}>Print List</button>
              </div>
            </div>

            {/* django-lms inspired advanced filter form fields */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>ID / Roll No</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. 101" 
                    value={directoryRollFilter} 
                    onChange={e => setDirectoryRollFilter(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Full Name</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. Aarav" 
                    value={directoryNameFilter} 
                    onChange={e => setDirectoryNameFilter(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Parent Email</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. parent@school.com" 
                    value={directoryEmailFilter} 
                    onChange={e => setDirectoryEmailFilter(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Class Group</label>
                  <select 
                    className="input-field" 
                    value={directoryClassFilter} 
                    onChange={e => {
                      setDirectoryClassFilter(e.target.value);
                      setDirectorySectionFilter('');
                    }}
                  >
                    <option value="">All Classes</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Section Group</label>
                  <select 
                    className="input-field" 
                    value={directorySectionFilter} 
                    onChange={e => setDirectorySectionFilter(e.target.value)}
                    disabled={!directoryClassFilter}
                  >
                    <option value="">All Sections</option>
                    {Array.from(new Set(classes.filter(c => c.id === directoryClassFilter).map(c => c.section))).map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
                <button 
                  className="btn btn-secondary" 
                  style={{ height: '38px', fontWeight: '600' }}
                  onClick={() => {
                    setDirectoryRollFilter('');
                    setDirectoryNameFilter('');
                    setDirectoryEmailFilter('');
                    setDirectoryClassFilter('');
                    setDirectorySectionFilter('');
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Roster Table */}
            <div className="table-container">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>#</th>
                    <th>Roll ID</th>
                    <th>Student Name</th>
                    <th>Class / Sec</th>
                    <th>Parent Email</th>
                    <th>Contact Phone</th>
                    <th>Status</th>
                    <th style={{ width: '100px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>No student records found matching the filters</td>
                    </tr>
                  ) : (
                    filteredStudents.map((s, index) => {
                      const className = classes.find(c => c.id === s.class_id)?.name || 'N/A';
                      return (
                        <tr key={s.id}>
                          <td>{index + 1}</td>
                          <td style={{ fontWeight: '600' }}>{s.roll_number}</td>
                          <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{s.name}</td>
                          <td>{className} - {s.section}</td>
                          <td>{s.parent_email || 'N/A'}</td>
                          <td>{s.phone || 'N/A'}</td>
                          <td>
                            <span className={`badge badge-${s.status === 'Active' ? 'success' : s.status === 'Transferred' ? 'danger' : 'warning'}`}>
                              {s.status || 'Active'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center', position: 'relative' }}>
                            {/* django-lms inspired Action Dropdown */}
                            <div style={{ display: 'inline-block' }}>
                              <button 
                                className="btn btn-secondary btn-sm" 
                                style={{ padding: '0.25rem 0.5rem', background: 'none', border: 'none', color: 'var(--text-color)', cursor: 'pointer' }}
                                onClick={() => setActiveDropdownStudentId(activeDropdownStudentId === s.id ? null : s.id)}
                              >
                                ⚙️
                              </button>
                              {activeDropdownStudentId === s.id && (
                                <div style={{ 
                                  position: 'absolute', 
                                  right: '10px', 
                                  top: '35px', 
                                  backgroundColor: 'var(--card-bg)', 
                                  border: '1px solid var(--border-color)', 
                                  borderRadius: '6px', 
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                                  zIndex: 100, 
                                  minWidth: '150px',
                                  textAlign: 'left',
                                  padding: '0.5rem 0'
                                }}>
                                  <button 
                                    className="dropdown-item" 
                                    style={{ display: 'block', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-color)' }}
                                    onClick={() => {
                                      setEditingStudent({...s});
                                      setActiveDropdownStudentId(null);
                                    }}
                                  >
                                    ✏️ Update Profile
                                  </button>
                                  <button 
                                    className="dropdown-item" 
                                    style={{ display: 'block', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-color)' }}
                                    onClick={() => {
                                      setViewingStudentCard(s);
                                      setActiveDropdownStudentId(null);
                                    }}
                                  >
                                    🪪 Print ID / Profile
                                  </button>
                                  <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.25rem 0' }}></div>
                                  <button 
                                    className="dropdown-item text-danger" 
                                    style={{ display: 'block', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--danger)' }}
                                    onClick={() => {
                                      if (confirm(`Are you sure you want to delete ${s.name}?`)) {
                                        handleDelete('students', s.id);
                                      }
                                      setActiveDropdownStudentId(null);
                                    }}
                                  >
                                    🗑️ Delete Record
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* EDIT STUDENT DIALOG MODAL */}
            {editingStudent && (
              <div className="modal-overlay">
                <div className="modal-card">
                  <div className="modal-header">
                    <h3>Edit Student Profile</h3>
                    <button className="modal-close-btn" onClick={() => setEditingStudent(null)}>
                      <X size={18} />
                    </button>
                  </div>
                  <div className="modal-body">
                    <form id="editStudentForm" onSubmit={handleUpdateSubmit}>
                      <div className="modal-section-title">
                        <UserCheck size={16} />
                        <span>Personal & Enrollment Details</span>
                      </div>
                      <div className="grid-cols-2">
                        <div className="form-group">
                          <label className="form-label">Full Name *</label>
                          <input type="text" required className="input-field" value={editingStudent.name} onChange={e => setEditingStudent({...editingStudent, name: e.target.value})} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Gender *</label>
                          <select className="input-field" value={editingStudent.gender} onChange={e => setEditingStudent({...editingStudent, gender: e.target.value})}>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Date of Birth *</label>
                          <input type="date" required className="input-field" value={editingStudent.dob || ''} onChange={e => setEditingStudent({...editingStudent, dob: e.target.value})} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Admission ID / Roll *</label>
                          <input type="text" required className="input-field" value={editingStudent.roll_number} onChange={e => setEditingStudent({...editingStudent, roll_number: e.target.value})} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Class Allocation *</label>
                          <select required className="input-field" value={editingStudent.class_id} onChange={e => {
                            const selectedClass = classes.find(c => c.id === e.target.value);
                            setEditingStudent({
                              ...editingStudent,
                              class_id: e.target.value,
                              section: selectedClass ? selectedClass.section : ''
                            });
                          }}>
                            <option value="">Select Class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Status *</label>
                          <select className="input-field" value={editingStudent.status || 'Active'} onChange={e => setEditingStudent({...editingStudent, status: e.target.value})}>
                            <option value="Active">Active</option>
                            <option value="Suspended">Suspended</option>
                            <option value="Transferred">Transferred</option>
                          </select>
                        </div>
                      </div>

                      <div className="modal-section-title" style={{ marginTop: '1.25rem' }}>
                        <Users size={16} />
                        <span>Parents & Contact Information</span>
                      </div>
                      <div className="grid-cols-2">
                        <div className="form-group">
                          <label className="form-label">Father/Guardian Name</label>
                          <input type="text" className="input-field" value={editingStudent.father_name || ''} onChange={e => setEditingStudent({...editingStudent, father_name: e.target.value})} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Mother's Name</label>
                          <input type="text" className="input-field" value={editingStudent.mother_name || ''} onChange={e => setEditingStudent({...editingStudent, mother_name: e.target.value})} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Parent Email Address *</label>
                          <input type="email" required className="input-field" value={editingStudent.parent_email} onChange={e => setEditingStudent({...editingStudent, parent_email: e.target.value})} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Contact Phone *</label>
                          <input type="text" required className="input-field" value={editingStudent.phone} onChange={e => setEditingStudent({...editingStudent, phone: e.target.value})} />
                        </div>
                      </div>
                    </form>
                  </div>
                  <div className="modal-footer">
                    <button type="submit" form="editStudentForm" className="btn btn-primary">Save Changes</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditingStudent(null)}>Cancel</button>
                  </div>
                </div>
              </div>
            )}

            {/* PRINTABLE SINGLE STUDENT PROFILE / ID CARD MODAL */}
            {viewingStudentCard && (
              <div className="modal-overlay">
                <div className="modal-card" style={{ maxWidth: '450px', width: '90%' }}>
                  <div className="modal-header no-print">
                    <h3>Student ID / Profile Card</h3>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary btn-sm" onClick={() => window.print()}>Print Card</button>
                      <button className="modal-close-btn" onClick={() => setViewingStudentCard(null)}>
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="modal-body printable-student-card" style={{ 
                    padding: '2rem', 
                    border: '5px solid var(--primary)', 
                    borderRadius: '12px', 
                    background: '#fff', 
                    color: '#222', 
                    fontFamily: 'Inter, sans-serif',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
                  }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                      <h4 style={{ margin: '0 0 0.25rem', color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem', textTransform: 'uppercase' }}>{schoolName}</h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: '#666' }}>{schoolAddress}</p>
                    </div>

                    {/* Student Info Layout */}
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                      {/* Avatar */}
                      <div style={{ 
                        width: '100px', 
                        height: '100px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        backgroundColor: '#f5f5f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2.5rem'
                      }}>
                        🧑‍🎓
                      </div>

                      {/* Detail details */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                        <div><strong style={{ color: '#555' }}>Name:</strong> <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>{viewingStudentCard.name}</span></div>
                        <div><strong style={{ color: '#555' }}>Roll ID:</strong> <span style={{ fontWeight: '600' }}>{viewingStudentCard.roll_number}</span></div>
                        <div><strong style={{ color: '#555' }}>Class:</strong> <span>{classes.find(c => c.id === viewingStudentCard.class_id)?.name || 'N/A'} - {viewingStudentCard.section}</span></div>
                        <div><strong style={{ color: '#555' }}>Gender:</strong> <span>{viewingStudentCard.gender}</span></div>
                        <div><strong style={{ color: '#555' }}>D.O.B:</strong> <span>{viewingStudentCard.dob || 'N/A'}</span></div>
                      </div>
                    </div>

                    {/* Details Rows */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', borderTop: '1px dashed #ddd', paddingTop: '1rem', borderBottom: '1px dashed #ddd', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                      <div><strong>Father Name:</strong> {viewingStudentCard.father_name || 'N/A'}</div>
                      <div><strong>Mother Name:</strong> {viewingStudentCard.mother_name || 'N/A'}</div>
                      <div><strong>Phone Number:</strong> {viewingStudentCard.phone || 'N/A'}</div>
                      <div><strong>Parent Email:</strong> {viewingStudentCard.parent_email || 'N/A'}</div>
                    </div>

                    {/* Footer */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.7rem' }}>
                      <div>
                        <strong>Status:</strong> <span style={{ color: viewingStudentCard.status === 'Active' ? 'green' : 'red', fontWeight: 'bold' }}>{viewingStudentCard.status || 'Active'}</span>
                      </div>
                      <div style={{ textAlign: 'center', width: '120px' }}>
                        <div style={{ borderBottom: '1px solid #333', height: '25px' }}></div>
                        <span style={{ fontSize: '0.65rem', display: 'block', marginTop: '0.25rem', color: '#555' }}>Principal Signature</span>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer no-print">
                    <button type="button" className="btn btn-secondary" onClick={() => setViewingStudentCard(null)}>Close Preview</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* RENDER STUDENT PROMOTION MANAGER */}
      {activeTab === 'student-promotion' && (
        <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '2rem' }}>
          <div style={{ borderLeft: '4px solid var(--primary)', paddingLeft: '1rem', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-color)' }}>Student Promotion Manager</h2>
            <p className="text-secondary" style={{ marginTop: '0.4rem', fontSize: '0.875rem' }}>Promote students from one grade class to another. Select the source class, select students, select the target destination class and click Promote.</p>
          </div>

          <form onSubmit={handlePromotionSubmit}>
            {/* Filter selection header */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap', background: 'rgba(0,0,0,0.01)', border: '1px solid var(--border-color)', alignItems: 'center' }}>
              <div style={{ flex: '1', minWidth: '200px' }}>
                <label className="form-label" style={{ fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>Promote From Class (Source) *</label>
                <select required className="input-field" value={promoteFromClassId} onChange={e => {
                  setPromoteFromClassId(e.target.value);
                  setSelectedPromotionStudents([]);
                }}>
                  <option value="">Select Source Class...</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
                </select>
              </div>

              <div style={{ width: '60px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', paddingTop: '1.5rem' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>→</span>
              </div>

              <div style={{ flex: '1', minWidth: '200px' }}>
                <label className="form-label" style={{ fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>Promote To Class (Destination) *</label>
                <select required className="input-field" value={promoteToClassId} onChange={e => setPromoteToClassId(e.target.value)}>
                  <option value="">Select Destination Class...</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
                </select>
              </div>
            </div>

            {/* Checklist of students */}
            {promoteFromClassId && (
              <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Student List in Selected Class</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input 
                      type="checkbox" 
                      id="selectAllPromo"
                      checked={
                        students.filter(s => s.class_id === promoteFromClassId && s.status !== 'Transferred').length > 0 &&
                        students.filter(s => s.class_id === promoteFromClassId && s.status !== 'Transferred').every(s => selectedPromotionStudents.includes(s.id))
                      }
                      onChange={e => {
                        const classStudents = students.filter(s => s.class_id === promoteFromClassId && s.status !== 'Transferred');
                        if (e.target.checked) {
                          setSelectedPromotionStudents(classStudents.map(s => s.id));
                        } else {
                          setSelectedPromotionStudents([]);
                        }
                      }}
                    />
                    <label htmlFor="selectAllPromo" style={{ fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer' }}>Select All Active</label>
                  </div>
                </div>

                <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th style={{ width: '50px' }}>Select</th>
                        <th>Roll No</th>
                        <th>Student Name</th>
                        <th>Gender</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.filter(s => s.class_id === promoteFromClassId).map(s => (
                        <tr key={s.id}>
                          <td>
                            <input 
                              type="checkbox" 
                              disabled={s.status === 'Transferred'}
                              checked={selectedPromotionStudents.includes(s.id)}
                              onChange={e => {
                                if (e.target.checked) {
                                  setSelectedPromotionStudents([...selectedPromotionStudents, s.id]);
                                } else {
                                  setSelectedPromotionStudents(selectedPromotionStudents.filter(id => id !== s.id));
                                }
                              }}
                            />
                          </td>
                          <td>{s.roll_number}</td>
                          <td style={{ fontWeight: '700' }}>{s.name}</td>
                          <td>{s.gender}</td>
                          <td>
                            <span className={`badge badge-${s.status === 'Active' ? 'success' : s.status === 'Transferred' ? 'danger' : 'warning'}`}>
                              {s.status || 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {students.filter(s => s.class_id === promoteFromClassId).length === 0 && (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No students enrolled in this class.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ padding: '0.75rem 2rem' }}
                disabled={selectedPromotionStudents.length === 0 || !promoteToClassId}
              >
                Promote Selected Students ({selectedPromotionStudents.length})
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RENDER STUDENT TRANSFER & TC DESK */}
      {activeTab === 'student-transfer' && (() => {
        // Compute filtered list once to share across table, pagination, copy, and export
        const filteredTransferred = students.filter(s => {
          if (s.status !== 'Transferred') return false;
          if (transferClassFilter) {
            const sClass = classes.find(c => c.id === s.class_id);
            if (!sClass || sClass.name !== transferClassFilter) return false;
          }
          if (transferSectionFilter) {
            if (s.section !== transferSectionFilter) return false;
          }
          if (!transferSearch) return true;
          const term = transferSearch.toLowerCase();
          const className = classes.find(c => c.id === s.class_id)?.name || '';
          return (
            s.name.toLowerCase().includes(term) ||
            (s.tc_reference && s.tc_reference.toLowerCase().includes(term)) ||
            className.toLowerCase().includes(term) ||
            (s.roll_number && s.roll_number.toLowerCase().includes(term)) ||
            (s.father_name && s.father_name.toLowerCase().includes(term))
          );
        });

        const totalEntries = filteredTransferred.length;
        const startIndex = (transferCurrentPage - 1) * transferEntriesCount;
        const endIndex = Math.min(startIndex + transferEntriesCount, totalEntries);
        const totalPages = Math.ceil(totalEntries / transferEntriesCount);
        const paginated = filteredTransferred.slice(startIndex, startIndex + transferEntriesCount);

        return (
          <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '2rem' }}>
            {/* Page Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', borderBottom: '2px solid #eaeaea', paddingBottom: '1rem' }}>
              <div style={{ backgroundColor: 'var(--primary)', color: '#fff', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                <RefreshCw size={20} style={{ transform: 'rotate(-45deg)' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-color)', margin: 0 }}>Student Transfer</h2>
              </div>
            </div>

            {/* Filters Form */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', alignItems: 'end' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Class</label>
                  <select 
                    className="input-field" 
                    value={transferClassFilter} 
                    onChange={e => {
                      setTransferClassFilter(e.target.value);
                      setTransferSectionFilter('');
                      setTransferStudentFilterId('');
                      setTransferCurrentPage(1);
                    }}
                  >
                    <option value="">Select</option>
                    {Array.from(new Set(classes.map(c => c.name))).map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Section</label>
                  <select 
                    className="input-field" 
                    value={transferSectionFilter} 
                    onChange={e => {
                      setTransferSectionFilter(e.target.value);
                      setTransferStudentFilterId('');
                      setTransferCurrentPage(1);
                    }}
                    disabled={!transferClassFilter}
                  >
                    <option value="">Select</option>
                    {Array.from(new Set(classes.filter(c => c.name === transferClassFilter).map(c => c.section))).map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Roll No - Name - Father Name</label>
                  <select 
                    className="input-field" 
                    value={transferStudentFilterId} 
                    onChange={e => setTransferStudentFilterId(e.target.value)}
                    disabled={!transferSectionFilter}
                  >
                    <option value="">Select</option>
                    {students.filter(s => {
                      if (s.status !== 'Active') return false;
                      const sClass = classes.find(c => c.id === s.class_id);
                      return sClass && sClass.name === transferClassFilter && sClass.section === transferSectionFilter;
                    }).map(s => (
                      <option key={s.id} value={s.id}>
                        {s.roll_number} - {s.name} - {s.father_name || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>

                <button 
                  className="btn btn-primary" 
                  style={{ height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--primary)', borderColor: 'var(--primary)', fontWeight: '600' }}
                  disabled={!transferStudentFilterId}
                  onClick={() => {
                    const student = students.find(s => s.id === transferStudentFilterId);
                    if (student) setTransferStudent(student);
                  }}
                >
                  Get Student Detail
                </button>
              </div>
            </div>

            {/* Action Bar (Theme Blue Title bar with Fetch More checkbox) */}
            <div style={{ 
              backgroundColor: 'var(--primary)', 
              color: '#fff', 
              padding: '0.75rem 1.25rem', 
              borderRadius: '4px 4px 0 0', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              fontWeight: '600',
              fontSize: '1.1rem'
            }}>
              <span>Student Transfer</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', margin: 0, fontSize: '0.9rem', fontWeight: '500' }}>
                <input 
                  type="checkbox" 
                  checked={fetchMoreChecked} 
                  onChange={e => setFetchMoreChecked(e.target.checked)} 
                  style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--primary)' }}
                />
                Fetch More
              </label>
            </div>

            {/* Table Controls Panel */}
            <div className="glass-card" style={{ padding: '1rem', borderTop: 'none', borderRadius: '0 0 4px 4px', border: '1px solid var(--border-color)', borderTop: 'none', backgroundColor: 'var(--card-bg)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                {/* Show entries select */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <span>Show</span>
                  <select 
                    className="input-field" 
                    style={{ width: '70px', padding: '0.25rem 0.5rem', height: '32px' }}
                    value={transferEntriesCount}
                    onChange={e => {
                      setTransferEntriesCount(Number(e.target.value));
                      setTransferCurrentPage(1);
                    }}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                  <span>entries</span>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => {
                    let csvContent = "TC No.,Student Name,Class,Issue Date,Adm.No.,Father Name,Mother Name,Birthday\n";
                    filteredTransferred.forEach(s => {
                      const className = classes.find(c => c.id === s.class_id)?.name || '';
                      csvContent += `"${s.tc_reference || ''}","${s.name || ''}","${className}","${s.parent_consent_date || ''}","${s.roll_number || ''}","${s.father_name || ''}","${s.mother_name || ''}","${s.dob || ''}"\n`;
                    });
                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.setAttribute("href", url);
                    link.setAttribute("download", "student_transfer_data.csv");
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}>Excel</button>
                  <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => window.print()}>PDF</button>
                  <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => window.print()}>Print</button>
                  <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => alert("Column visibility option clicked")}>Column visibility</button>
                  <button className="btn btn-primary btn-sm" style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }} onClick={() => {
                    let text = "TC No.\tStudent Name\tClass\tIssue Date\tAdm.No.\tFather Name\tMother Name\tBirthday\n";
                    filteredTransferred.forEach(s => {
                      const className = classes.find(c => c.id === s.class_id)?.name || '';
                      text += `${s.tc_reference || ''}\t${s.name || ''}\t${className}\t${s.parent_consent_date || ''}\t${s.roll_number || ''}\t${s.father_name || ''}\t${s.mother_name || ''}\t${s.dob || ''}\n`;
                    });
                    navigator.clipboard.writeText(text);
                    alert("Filtered table data successfully copied to clipboard!");
                  }}>Copy Table Data</button>
                </div>

                {/* Search filter */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <span>Search:</span>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ width: '200px', height: '32px', padding: '0.25rem 0.5rem' }} 
                    value={transferSearch}
                    onChange={e => {
                      setTransferSearch(e.target.value);
                      setTransferCurrentPage(1);
                    }}
                  />
                </div>
              </div>

              {/* Table */}
              <div className="table-container" style={{ overflowX: 'auto' }}>
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th style={{ width: '50px' }}>#</th>
                      <th>TC No.</th>
                      <th>Student Name</th>
                      <th>Class</th>
                      <th>Issue Date</th>
                      <th>Adm.No.</th>
                      <th>Father Name</th>
                      <th>Mother Name</th>
                      <th>Birthday</th>
                      <th style={{ textAlign: 'center' }}>Print</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '2rem' }}>No matching records found</td>
                      </tr>
                    ) : (
                      paginated.map((s, index) => {
                        const className = classes.find(c => c.id === s.class_id)?.name || 'N/A';
                        const showPrint = s.tc_reference && (s.tc_reference.includes('/') || Number(s.tc_reference) >= 10);
                        return (
                          <tr key={s.id}>
                            <td>{startIndex + index + 1}</td>
                            <td style={{ fontWeight: '600' }}>{s.tc_reference}</td>
                            <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{s.name}</td>
                            <td>{className}</td>
                            <td>{s.parent_consent_date || 'N/A'}</td>
                            <td>{s.roll_number}</td>
                            <td>{s.father_name || 'N/A'}</td>
                            <td>{s.mother_name || 'N/A'}</td>
                            <td>{s.dob || 'N/A'}</td>
                            <td style={{ textAlign: 'center' }}>
                              {showPrint ? (
                                <button 
                                  className="btn-link"
                                  style={{ color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                                  onClick={() => setViewingTCStudent(s)}
                                >
                                  🖨️ Print
                                </button>
                              ) : (
                                <span className="text-secondary">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer / Pagination */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem' }}>
                <div>
                  Showing {totalEntries > 0 ? startIndex + 1 : 0} to {endIndex} of {totalEntries} entries
                </div>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button 
                    className="btn btn-secondary btn-sm"
                    disabled={transferCurrentPage === 1}
                    onClick={() => setTransferCurrentPage(p => p - 1)}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages || 1 }).map((_, i) => (
                    <button
                      key={i}
                      className={`btn btn-sm ${transferCurrentPage === i + 1 ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setTransferCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button 
                    className="btn btn-secondary btn-sm"
                    disabled={transferCurrentPage === totalPages || totalPages === 0}
                    onClick={() => setTransferCurrentPage(p => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {/* ISSUE TC MODAL */}
            {transferStudent && (
              <div className="modal-overlay">
                <div className="modal-card" style={{ maxWidth: '500px' }}>
                  <div className="modal-header">
                    <h3>Issue Transfer Certificate</h3>
                    <button className="modal-close-btn" onClick={() => setTransferStudent(null)}>
                      <X size={18} />
                    </button>
                  </div>
                  <div className="modal-body">
                    <div style={{ marginBottom: '1.25rem', borderLeft: '3px solid var(--danger)', paddingLeft: '0.75rem' }}>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-color)' }}>
                        You are about to issue a Transfer Certificate for <strong>{transferStudent.name}</strong>. This will set their enrollment status to <strong>Transferred</strong>.
                      </p>
                    </div>
                    <form id="issueTcForm" onSubmit={handleIssueTCSubmit}>
                      <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label className="form-label">Destination School *</label>
                        <input 
                          type="text" 
                          required 
                          className="input-field" 
                          placeholder="e.g., Delhi Public School, Hyderabad" 
                          value={tcDestination} 
                          onChange={e => setTcDestination(e.target.value)} 
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label className="form-label">Reason for Transfer *</label>
                        <textarea 
                          required 
                          className="input-field" 
                          rows="3" 
                          placeholder="e.g., Parents relocation to Bangalore / Higher studies completion" 
                          value={tcReason} 
                          onChange={e => setTcReason(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">TC Reference / Certificate No. *</label>
                        <input 
                          type="text" 
                          className="input-field" 
                          placeholder="e.g., 16 / 2022" 
                          value={transferStudent.tc_reference || ''} 
                          onChange={e => {
                            const val = e.target.value;
                            setTransferStudent(s => ({ ...s, tc_reference: val }));
                          }}
                        />
                      </div>
                    </form>
                  </div>
                  <div className="modal-footer">
                    <button type="submit" form="issueTcForm" className="btn btn-danger">Confirm & Issue TC</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setTransferStudent(null)}>Cancel</button>
                  </div>
                </div>
              </div>
            )}

            {/* PRINTABLE TC PREVIEW MODAL */}
            {viewingTCStudent && (
              <div className="modal-overlay">
                <div className="modal-card" style={{ maxWidth: '800px', width: '90%' }}>
                  <div className="modal-header no-print">
                    <h3>Transfer Certificate Preview</h3>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary btn-sm" onClick={() => window.print()}>Print TC</button>
                      <button className="modal-close-btn" onClick={() => setViewingTCStudent(null)}>
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                  <div style={{ height: '70vh', overflowY: 'auto' }}>
                    <div className="modal-body printable-tc-card" style={{ padding: '3rem', border: '8px double var(--primary)', background: '#fff', color: '#111', fontFamily: 'serif', position: 'relative' }}>
                      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        {schoolLogo ? (
                          <img src={schoolLogo} alt="School Logo" style={{ height: '70px', marginBottom: '0.5rem' }} />
                        ) : (
                          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🏫</div>
                        )}
                        <h1 style={{ fontSize: '2.25rem', textTransform: 'uppercase', margin: '0', fontWeight: 'bold', fontFamily: 'Outfit, sans-serif', color: '#111' }}>{schoolName}</h1>
                        <p style={{ fontSize: '1rem', margin: '0.25rem 0 0.75rem', fontFamily: 'Inter, sans-serif', color: '#555' }}>{schoolAddress}</p>
                        <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '2px', borderBottom: '2px solid #111', display: 'inline-block', paddingBottom: '5px', marginTop: '1rem', fontWeight: '600' }}>Transfer Certificate</h2>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '1.05rem', borderBottom: '1px solid #ddd', paddingBottom: '0.75rem' }}>
                        <span><strong>TC Ref No:</strong> {viewingTCStudent.tc_reference}</span>
                        <span><strong>Date of Issue:</strong> {viewingTCStudent.parent_consent_date || new Date().toLocaleDateString('en-IN')}</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '1.1rem', lineHeight: '1.8' }}>
                        <p>This is to certify that Master/Miss <strong>{viewingTCStudent.name}</strong>, Son/Daughter of <strong>{viewingTCStudent.father_name || 'N/A'}</strong> (Father/Guardian) and <strong>{viewingTCStudent.mother_name || 'N/A'}</strong> (Mother), was admitted to this school on <strong>{viewingTCStudent.enrollment_date || 'N/A'}</strong>.</p>
                        <p>Their Date of Birth as recorded in the Admission Register is <strong>{viewingTCStudent.dob || 'N/A'}</strong>.</p>
                        <p>They have completed education up to class grade <strong>{classes.find(c => c.id === viewingTCStudent.class_id)?.name || viewingTCStudent.class_id}</strong> and was last enrolled in Section <strong>{viewingTCStudent.section}</strong>.</p>
                        <p>The student is leaving the school due to <strong>{viewingTCStudent.transfer_reason || 'Migrating to other school'}</strong>, and is migrating to <strong>{viewingTCStudent.destination_school || 'Higher education'}</strong>.</p>
                        <p>To the best of our knowledge, they bear a good moral character and all school dues have been cleared successfully.</p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5rem', paddingTop: '2rem' }}>
                        <div style={{ textAlign: 'center', width: '200px' }}>
                          <div style={{ borderBottom: '1px solid #111', height: '40px' }}></div>
                          <span style={{ fontSize: '0.9rem', display: 'block', marginTop: '0.5rem' }}>Prepared By</span>
                        </div>
                        <div style={{ textAlign: 'center', width: '200px' }}>
                          <div style={{ borderBottom: '1px solid #111', height: '40px' }}></div>
                          <span style={{ fontSize: '0.9rem', display: 'block', marginTop: '0.5rem' }}>Class Teacher</span>
                        </div>
                        <div style={{ textAlign: 'center', width: '200px' }}>
                          <div style={{ borderBottom: '1px solid #111', height: '40px', fontWeight: 'bold', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>{schoolName.substring(0, 5).toUpperCase()}-OFFICIAL</div>
                          <span style={{ fontSize: '0.9rem', display: 'block', marginTop: '0.5rem' }}>Principal Signature & Seal</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer no-print">
                    <button type="button" className="btn btn-secondary" onClick={() => setViewingTCStudent(null)}>Close Preview</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* RENDER CLASSES & SECTIONS (Screenshot Matching) */}
      {activeTab === 'classes' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Classes & Sections</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('class')} className="btn btn-primary">
                <Plus size={16} />
                <span>Add Class</span>
              </button>
            )}
          </div>

          {showAddForm === 'class' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('classes', classForm, setClassForm, { name: '', section: '', teacher_email: '', capacity: '35', room: 'A-101' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Add Classroom Planner Details</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Class Name</label>
                  <input type="text" required className="input-field" placeholder="Grade 5" value={classForm.name} onChange={e => setClassForm({...classForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Section</label>
                  <input type="text" required className="input-field" placeholder="A" value={classForm.section} onChange={e => setClassForm({...classForm, section: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Teacher Login Email</label>
                  <input type="email" required className="input-field" placeholder="teacher@school.com" value={classForm.teacher_email} onChange={e => setClassForm({...classForm, teacher_email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Student Capacity</label>
                  <input type="number" required className="input-field" placeholder="35" value={classForm.capacity} onChange={e => setClassForm({...classForm, capacity: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Room Allocation</label>
                  <input type="text" required className="input-field" placeholder="Room 102" value={classForm.room} onChange={e => setClassForm({...classForm, room: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Create Class</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* Table displaying progress capacity details */}
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Class ID</th>
                  <th>Class Name</th>
                  <th>Section</th>
                  <th>Teacher Email</th>
                  <th>Seat Capacity Status</th>
                  <th>Room</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.map(c => {
                  const enrolledCount = students.filter(s => s.class_id === c.id).length;
                  const limit = Number(c.capacity || 35);
                  const pct = Math.min((enrolledCount / limit) * 100, 100);

                  return (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td style={{ fontWeight: '700' }}>{c.name}</td>
                      <td>{c.section}</td>
                      <td>{c.teacher_email}</td>
                      <td>
                        <div className="capacity-cell">
                          <span className="capacity-val">{enrolledCount} / {limit} Seats</span>
                          <div className="capacity-bar-wrapper">
                            <div className="capacity-bar-fill" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td>{c.room || 'N/A'}</td>
                      <td>
                        <span className="badge badge-success">Active</span>
                      </td>
                      <td>
                        <button onClick={() => handleDelete('classes', c.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER SUBJECTS */}
      {activeTab === 'subjects' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Subject Catalog</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('subject')} className="btn btn-primary">
                <Plus size={16} />
                <span>Create Subject</span>
              </button>
            )}
          </div>

          {showAddForm === 'subject' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('subjects', subjectForm, setSubjectForm, { name: '', subject_code: '', class_id: '', max_marks: '100', pass_marks: '40' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Add Subject to Curriculum</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Subject Name</label>
                  <input type="text" required className="input-field" placeholder="Mathematics" value={subjectForm.name} onChange={e => setSubjectForm({...subjectForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject Code</label>
                  <input type="text" required className="input-field" placeholder="MTH5" value={subjectForm.subject_code} onChange={e => setSubjectForm({...subjectForm, subject_code: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Associated Class</label>
                  <select required className="input-field" value={subjectForm.class_id} onChange={e => setSubjectForm({...subjectForm, class_id: e.target.value})}>
                    <option value="">Select Class Link...</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Max Marks</label>
                  <input type="number" required className="input-field" value={subjectForm.max_marks} onChange={e => setSubjectForm({...subjectForm, max_marks: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Passing Marks</label>
                  <input type="number" required className="input-field" value={subjectForm.pass_marks} onChange={e => setSubjectForm({...subjectForm, pass_marks: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Add Subject</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Subject ID</th>
                  <th>Subject Name</th>
                  <th>Subject Code</th>
                  <th>Associated Class</th>
                  <th>Max Marks</th>
                  <th>Pass Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(s => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td style={{ fontWeight: '700' }}>{s.name}</td>
                    <td>{s.subject_code}</td>
                    <td>{classes.find(c => c.id === s.class_id)?.name || s.class_id}</td>
                    <td>{s.max_marks}</td>
                    <td>{s.pass_marks}</td>
                    <td>
                      <button onClick={() => handleDelete('subjects', s.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER EXAMS */}
      {activeTab === 'exams' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Scheduled Examinations</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('exam')} className="btn btn-primary">
                <Plus size={16} />
                <span>Create Exam Slot</span>
              </button>
            )}
          </div>

          {showAddForm === 'exam' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('exams', examForm, setExamForm, { name: '', exam_code: '', type: 'Mid-term', class_id: '', start_date: '', end_date: '', status: 'Draft' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Schedule New Exam Session</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Exam Title</label>
                  <input type="text" required className="input-field" placeholder="Final Term 2026" value={examForm.name} onChange={e => setExamForm({...examForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Exam Code</label>
                  <input type="text" required className="input-field" placeholder="EX2026" value={examForm.exam_code} onChange={e => setExamForm({...examForm, exam_code: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Exam Type</label>
                  <select className="input-field" value={examForm.type} onChange={e => setExamForm({...examForm, type: e.target.value})}>
                    <option value="Mid-term">Mid-term Exam</option>
                    <option value="Final">Final Examination</option>
                    <option value="Test">Weekly Test</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Target Class</label>
                  <select required className="input-field" value={examForm.class_id} onChange={e => setExamForm({...examForm, class_id: e.target.value})}>
                    <option value="">Choose Class...</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input type="date" required className="input-field" value={examForm.start_date} onChange={e => setExamForm({...examForm, start_date: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input type="date" required className="input-field" value={examForm.end_date} onChange={e => setExamForm({...examForm, end_date: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Schedule Exam</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Exam Title</th>
                  <th>Type</th>
                  <th>Target Class</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.map(ex => (
                  <tr key={ex.id}>
                    <td>{ex.exam_code}</td>
                    <td style={{ fontWeight: '700' }}>{ex.name}</td>
                    <td>{ex.type}</td>
                    <td>{classes.find(c => c.id === ex.class_id)?.name}</td>
                    <td>{ex.start_date} to {ex.end_date}</td>
                    <td>
                      <span className={`badge ${ex.status === 'Published' ? 'badge-success' : 'badge-warning'}`}>
                        {ex.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {ex.status === 'Draft' && (
                          <button onClick={() => handlePublishExam(ex.id)} className="btn btn-success btn-sm" style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}>
                            Publish
                          </button>
                        )}
                        <button onClick={() => handleDelete('exams', ex.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER HALL TICKETS */}
      {activeTab === 'halltickets' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Hall Tickets Registrar</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('ticket')} className="btn btn-primary">
                <Plus size={16} />
                <span>Issue Hall Ticket</span>
              </button>
            )}
          </div>

          {showAddForm === 'ticket' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('hallTickets', ticketForm, setTicketForm, { exam_id: '', student_id: '', hall_number: '', instructions: '' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Generate Ticket Allocation</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Exam Link</label>
                  <select required className="input-field" value={ticketForm.exam_id} onChange={e => setTicketForm({...ticketForm, exam_id: e.target.value})}>
                    <option value="">Select Exam...</option>
                    {exams.map(e => <option key={e.id} value={e.id}>{e.name} ({e.exam_code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Target Student</label>
                  <select required className="input-field" value={ticketForm.student_id} onChange={e => setTicketForm({...ticketForm, student_id: e.target.value})}>
                    <option value="">Select Student...</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name} (ID: {s.id})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Hall / Seat Location</label>
                  <input type="text" required className="input-field" placeholder="Exam Hall A, Room 102" value={ticketForm.hall_number} onChange={e => setTicketForm({...ticketForm, hall_number: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 3' }}>
                  <label className="form-label">Rules / Instructions</label>
                  <input type="text" className="input-field" placeholder="Report 15 minutes early." value={ticketForm.instructions} onChange={e => setTicketForm({...ticketForm, instructions: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Allocate Hall Ticket</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Student Profile</th>
                  <th>Exam Session</th>
                  <th>Seat Hall</th>
                  <th>Rules</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hallTickets.map(ht => (
                  <tr key={ht.id}>
                    <td>{ht.id}</td>
                    <td style={{ fontWeight: '700' }}>{students.find(s => s.id === ht.student_id)?.name}</td>
                    <td>{exams.find(e => e.id === ht.exam_id)?.name}</td>
                    <td>{ht.hall_number}</td>
                    <td>{ht.instructions}</td>
                    <td>
                      <button onClick={() => handleDelete('hallTickets', ht.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER ASSETS */}
      {activeTab === 'assets' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>School Assets</h3>
            {!showAddForm && (
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => setShowAddForm('asset')} className="btn btn-primary">
                  <Plus size={16} />
                  <span>Log Asset</span>
                </button>
                <button onClick={() => setShowAddForm('maintenance')} className="btn btn-secondary">
                  <Wrench size={16} />
                  <span>Record Repair Expense</span>
                </button>
              </div>
            )}
          </div>

          {showAddForm === 'asset' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('assets', assetForm, setAssetForm, { name: '', category: 'Furniture', location: 'Classroom', purchase_date: '', cost: '', status: 'Active' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Log Physical Asset Detail</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Asset Label Name</label>
                  <input type="text" required className="input-field" placeholder="Smartboard Projector" value={assetForm.name} onChange={e => setAssetForm({...assetForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Asset Category</label>
                  <select className="input-field" value={assetForm.category} onChange={e => setAssetForm({...assetForm, category: e.target.value})}>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Sports">Sports Equipment</option>
                    <option value="Lab">Lab Apparatus</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Room Location</label>
                  <input type="text" required className="input-field" placeholder="Science Lab A" value={assetForm.location} onChange={e => setAssetForm({...assetForm, location: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Purchase Date</label>
                  <input type="date" required className="input-field" value={assetForm.purchase_date} onChange={e => setAssetForm({...assetForm, purchase_date: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Billed Cost (₹)</label>
                  <input type="number" required className="input-field" placeholder="150" value={assetForm.cost} onChange={e => setAssetForm({...assetForm, cost: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Save Asset</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          {showAddForm === 'maintenance' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('maintenance', maintenanceForm, setMaintenanceForm, { asset_id: '', date: '', cost: '', description: '', performed_by: '' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Record Repair Details</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Link Asset</label>
                  <select required className="input-field" value={maintenanceForm.asset_id} onChange={e => setMaintenanceForm({...maintenanceForm, asset_id: e.target.value})}>
                    <option value="">Select Asset...</option>
                    {assets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Repair Cost (₹)</label>
                  <input type="number" required className="input-field" placeholder="30" value={maintenanceForm.cost} onChange={e => setMaintenanceForm({...maintenanceForm, cost: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Operator / Performed By</label>
                  <input type="text" required className="input-field" placeholder="John Doe" value={maintenanceForm.performed_by} onChange={e => setMaintenanceForm({...maintenanceForm, performed_by: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 3' }}>
                  <label className="form-label">Work Description</label>
                  <input type="text" required className="input-field" placeholder="Replacing lenses..." value={maintenanceForm.description} onChange={e => setMaintenanceForm({...maintenanceForm, description: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Save Expense Record</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="grid-cols-2">
            <div>
              <h4>Assets Directory</h4>
              <div className="table-container" style={{ marginTop: '1rem' }}>
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Cost</th>
                      <th>Checkups</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assets.map(a => (
                      <tr key={a.id} onClick={() => setSelectedAssetId(a.id)} style={{ cursor: 'pointer', background: selectedAssetId === a.id ? 'rgba(0, 0, 0, 0.05)' : '' }}>
                        <td>{a.id}</td>
                        <td style={{ fontWeight: '700' }}>{a.name}</td>
                        <td>{a.category}</td>
                        <td>{a.location}</td>
                        <td>₹{a.cost}</td>
                        <td>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>View repairs</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4>Repair Expenses History</h4>
              <div style={{ marginTop: '1rem' }}>
                {selectedAssetId ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {maintenance.filter(m => m.asset_id === selectedAssetId).map(log => (
                      <div key={log.id} className="glass-card inner-card" style={{ background: 'rgba(0,0,0,0.01)', padding: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                          <strong>Repair Billed: ₹{log.cost}</strong>
                          <span style={{ color: 'var(--text-muted)' }}>{log.date}</span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{log.description}</p>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>Operator: {log.performed_by}</span>
                      </div>
                    ))}
                    {maintenance.filter(m => m.asset_id === selectedAssetId).length === 0 && (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No maintenance reports.</span>
                    )}
                  </div>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Click an asset to view reports.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Office Stock & Inventory Ledger</h3>
            {!showAddForm && (
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => setShowAddForm('inventory')} className="btn btn-primary">
                  <Plus size={16} />
                  <span>Register Item</span>
                </button>
                <button onClick={() => setShowAddForm('invLog')} className="btn btn-secondary">
                  <RefreshCw size={16} />
                  <span>Log Stock Out / In</span>
                </button>
              </div>
            )}
          </div>

          {showAddForm === 'inventory' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('inventory', inventoryForm, setInventoryForm, { name: '', category: 'Stationery', unit: 'Box', current_stock: '', reorder_level: '', unit_cost: '' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Register Stationery Item</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Item Label Name</label>
                  <input type="text" required className="input-field" placeholder="A4 Paper Sheets" value={inventoryForm.name} onChange={e => setInventoryForm({...inventoryForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Packaging Unit</label>
                  <select className="input-field" value={inventoryForm.unit} onChange={e => setInventoryForm({...inventoryForm, unit: e.target.value})}>
                    <option value="Box">Box</option>
                    <option value="Pack">Pack</option>
                    <option value="Kg">Kg</option>
                    <option value="Litre">Litre</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Current Stock Count</label>
                  <input type="number" required className="input-field" placeholder="20" value={inventoryForm.current_stock} onChange={e => setInventoryForm({...inventoryForm, current_stock: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Reorder Limit Warning Threshold</label>
                  <input type="number" required className="input-field" placeholder="5" value={inventoryForm.reorder_level} onChange={e => setInventoryForm({...inventoryForm, reorder_level: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Estimated Unit Cost (₹)</label>
                  <input type="number" required className="input-field" placeholder="10" value={inventoryForm.unit_cost} onChange={e => setInventoryForm({...inventoryForm, unit_cost: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Save Item</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          {showAddForm === 'invLog' && (
            <form onSubmit={handleAddInventoryLog} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Log Stock Entry Checksheet</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Link Item</label>
                  <select required className="input-field" value={invLogForm.item_id} onChange={e => setInvLogForm({...invLogForm, item_id: e.target.value})}>
                    <option value="">Choose item...</option>
                    {inventory.map(i => <option key={i.id} value={i.id}>{i.name} (Stock: {i.current_stock})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Log Type</label>
                  <select className="input-field" value={invLogForm.type} onChange={e => setInvLogForm({...invLogForm, type: e.target.value})}>
                    <option value="Stock In">Stock In (Delivery)</option>
                    <option value="Stock Out">Stock Out (Disposal)</option>
                    <option value="Issue">Issue (To Class/Staff)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input type="number" required className="input-field" placeholder="5" value={invLogForm.quantity} onChange={e => setInvLogForm({...invLogForm, quantity: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Reference ID</label>
                  <input type="text" className="input-field" placeholder="REF8972" value={invLogForm.reference} onChange={e => setInvLogForm({...invLogForm, reference: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Notes</label>
                  <input type="text" className="input-field" placeholder="e.g. Issued to teacher Sarah for science lab." value={invLogForm.notes} onChange={e => setInvLogForm({...invLogForm, notes: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Process Log Entry</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Stationery Item</th>
                  <th>Category</th>
                  <th>Packaging Unit</th>
                  <th>Current Stock</th>
                  <th>Reorder limit</th>
                  <th>Unit Cost</th>
                  <th>Alert Warnings</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => {
                  const isAlert = Number(item.current_stock) <= Number(item.reorder_level);
                  return (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td style={{ fontWeight: '700' }}>{item.name}</td>
                      <td>{item.category}</td>
                      <td>{item.unit}</td>
                      <td>{item.current_stock}</td>
                      <td>{item.reorder_level}</td>
                      <td>₹{item.unit_cost}</td>
                      <td>
                        {isAlert ? (
                          <span className="badge badge-warning">Low Stock Limit</span>
                        ) : (
                          <span className="badge badge-success" style={{ display: 'flex', gap: '0.25rem', width: 'fit-content', alignItems: 'center' }}><ShieldCheck size={12} /> Adequate</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER DISCIPLINE LOGS */}
      {activeTab === 'discipline' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Discipline Incident Registry</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('discipline')} className="btn btn-primary">
                <Plus size={16} />
                <span>File Incident Report</span>
              </button>
            )}
          </div>

          {showAddForm === 'discipline' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('discipline', disciplineForm, setDisciplineForm, { student_id: '', type: 'Misbehavior', severity: 'Low', status: 'Pending', parent_notified: 'No', description: '', action_taken: '' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Report Behavior Incident</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Link Student Profile</label>
                  <select required className="input-field" value={disciplineForm.student_id} onChange={e => setDisciplineForm({...disciplineForm, student_id: e.target.value})}>
                    <option value="">Choose Student...</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Incident Type</label>
                  <select className="input-field" value={disciplineForm.type} onChange={e => setDisciplineForm({...disciplineForm, type: e.target.value})}>
                    <option value="Misbehavior">Classroom Misbehavior</option>
                    <option value="Latecomer">Latecomer</option>
                    <option value="Dress Code">Dress Code Infraction</option>
                    <option value="Property Damage">Property Damage</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Incident Severity</label>
                  <select className="input-field" value={disciplineForm.severity} onChange={e => setDisciplineForm({...disciplineForm, severity: e.target.value})}>
                    <option value="Low">Low Warning</option>
                    <option value="Medium">Medium Severity</option>
                    <option value="High">High Suspension Risk</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="input-field" value={disciplineForm.status} onChange={e => setDisciplineForm({...disciplineForm, status: e.target.value})}>
                    <option value="Pending">Pending Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Parent Notified?</label>
                  <select className="input-field" value={disciplineForm.parent_notified} onChange={e => setDisciplineForm({...disciplineForm, parent_notified: e.target.value})}>
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 3' }}>
                  <label className="form-label">Incident Notes</label>
                  <input type="text" required className="input-field" placeholder="Damaged peer's notebooks..." value={disciplineForm.description} onChange={e => setDisciplineForm({...disciplineForm, description: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 3' }}>
                  <label className="form-label">Action Taken Details</label>
                  <input type="text" className="input-field" placeholder="Detention or warning notes..." value={disciplineForm.action_taken} onChange={e => setDisciplineForm({...disciplineForm, action_taken: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">File Report</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student Profile</th>
                  <th>Incident Type</th>
                  <th>Severity</th>
                  <th>Parent Notified</th>
                  <th>Notes</th>
                  <th>Action Taken</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {discipline.map(d => (
                  <tr key={d.id}>
                    <td>{d.date}</td>
                    <td style={{ fontWeight: '700' }}>{students.find(s => s.id === d.student_id)?.name}</td>
                    <td>{d.type}</td>
                    <td>{d.severity}</td>
                    <td>{d.parent_notified}</td>
                    <td>{d.description}</td>
                    <td>{d.action_taken || <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Pending</span>}</td>
                    <td>
                      <span className={`badge ${d.status === 'Resolved' ? 'badge-success' : 'badge-warning'}`}>
                        {d.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER NOTICE BOARD */}
      {activeTab === 'notices' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Official Notice Board Announcements</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('notice')} className="btn btn-primary">
                <Plus size={16} />
                <span>Publish Notice Alert</span>
              </button>
            )}
          </div>

          {showAddForm === 'notice' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('notices', noticeForm, setNoticeForm, { title: '', description: '', audience: 'All', status: 'Active' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Compose Announcement</h4>
              <div className="grid-cols-2" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Notice Title</label>
                  <input type="text" required className="input-field" placeholder="Mid Term grade verification deadlines" value={noticeForm.title} onChange={e => setNoticeForm({...noticeForm, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Audience Channels</label>
                  <select className="input-field" value={noticeForm.audience} onChange={e => setNoticeForm({...noticeForm, audience: e.target.value})}>
                    <option value="All">All Roles</option>
                    <option value="Parents">Parents Only</option>
                    <option value="Teachers">Teachers Only</option>
                    <option value="Staff">Office Staff Only</option>
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Notice Message Details</label>
                  <textarea rows="3" required className="input-field" placeholder="Enter notice notes..." value={noticeForm.description} onChange={e => setNoticeForm({...noticeForm, description: e.target.value})} style={{ resize: 'none' }}></textarea>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Publish Notice</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Notice Title</th>
                  <th>Notification Message Details</th>
                  <th>Target Audience</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {notices.map(n => (
                  <tr key={n.id}>
                    <td>{n.date}</td>
                    <td style={{ fontWeight: '700' }}>{n.title}</td>
                    <td>{n.description}</td>
                    <td>
                      <span className="badge badge-info">{n.audience}</span>
                    </td>
                    <td>
                      <span className="badge badge-success">{n.status}</span>
                    </td>
                    <td>
                      <button onClick={() => handleDelete('notices', n.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FINANCE & FEES — NORMALIZED */}
      {activeTab === 'fees' && (
        <div className="tab-view-container animate-fade-in">
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
            {[
              { label: 'Fee Categories', value: feeCategories.length, color: '#6366f1' },
              { label: 'Fee Structures', value: feeStructures.length, color: '#0ea5e9' },
              { label: 'Student Allocations', value: studentFeeAllocations.length, color: '#f59e0b' },
              { label: 'Paid Allocations', value: studentFeeAllocations.filter(a => a.status === 'Paid').length, color: '#10b981' },
            ].map(card => (
              <div key={card.label} className="glass-card" style={{ padding: '1.25rem 1.5rem', borderLeft: `4px solid ${card.color}` }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{card.label}</div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: card.color }}>{card.value}</div>
              </div>
            ))}
          </div>

          {/* Sub-Tab Navigation */}
          <div className="glass-card" style={{ padding: '0.75rem 1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[['categories', 'Fee Categories'], ['structures', 'Fee Structures'], ['concessions', 'Concessions / Discounts'], ['allocations', 'Student Allocations'], ['transactions', 'Transaction History']].map(([key, label]) => (
              <button key={key} onClick={() => { setFeeSubTab(key); setShowAddForm(false); }}
                style={{ padding: '0.45rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', cursor: 'pointer', fontWeight: '600', fontSize: '0.8125rem', background: feeSubTab === key ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255,255,255,0.03)', color: feeSubTab === key ? '#fff' : 'var(--text-secondary)' }}>
                {label}
              </button>
            ))}
          </div>

          {/* ── FEE CATEGORIES ── */}
          {feeSubTab === 'categories' && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Fee Categories</h3>
                {!showAddForm && <button onClick={() => setShowAddForm('fee-category')} className="btn btn-primary btn-sm"><Plus size={14} /> Add Category</button>}
              </div>
              {showAddForm === 'fee-category' && (
                <form onSubmit={async e => { e.preventDefault(); try { await addRow('feeCategories', feeCategoryForm); setFeeCategoryForm({ name: '', description: '' }); setShowAddForm(false); } catch(err) { alert('Error: ' + err.message); } }} className="glass-card form-box" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--primary)' }}>
                  <h4 style={{ marginBottom: '1rem' }}>New Fee Category</h4>
                  <div className="grid-cols-2">
                    <div className="form-group"><label className="form-label">Category Name</label><input required className="input-field" placeholder="e.g. Tuition, Lab, Transport" value={feeCategoryForm.name} onChange={e => setFeeCategoryForm({...feeCategoryForm, name: e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Description</label><input className="input-field" placeholder="Short description" value={feeCategoryForm.description} onChange={e => setFeeCategoryForm({...feeCategoryForm, description: e.target.value})} /></div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}><button type="submit" className="btn btn-primary">Save Category</button><button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button></div>
                </form>
              )}
              <div className="table-container"><table className="premium-table"><thead><tr><th>Name</th><th>Description</th><th>Structures Linked</th><th>Actions</th></tr></thead><tbody>
                {feeCategories.length === 0 ? <tr><td colSpan={4} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No fee categories defined yet.</td></tr>
                  : feeCategories.map(cat => (<tr key={cat.id}><td style={{ fontWeight: '700' }}>{cat.name}</td><td>{cat.description || <span style={{ color:'var(--text-muted)' }}>—</span>}</td><td><span className="badge badge-info">{feeStructures.filter(s => s.feeCategoryId === cat.id).length} structures</span></td><td><button onClick={() => handleDelete('feeCategories', cat.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}><Trash2 size={14} /></button></td></tr>))}
              </tbody></table></div>
            </div>
          )}

          {/* ── FEE STRUCTURES ── */}
          {feeSubTab === 'structures' && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Fee Structures</h3>
                {!showAddForm && <button onClick={() => setShowAddForm('fee-structure')} className="btn btn-primary btn-sm"><Plus size={14} /> Add Structure</button>}
              </div>
              {showAddForm === 'fee-structure' && (
                <form onSubmit={async e => { e.preventDefault(); try { await addRow('feeStructures', feeStructureForm); setFeeStructureForm({ fee_category_id: '', class_id: '', academic_year: '2025-2026', total_amount: '', due_date: '', payment_frequency: 'Annually' }); setShowAddForm(false); } catch(err) { alert('Error: ' + err.message); } }} className="glass-card form-box" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--primary)' }}>
                  <h4 style={{ marginBottom: '1rem' }}>New Fee Structure</h4>
                  <div className="grid-cols-3">
                    <div className="form-group"><label className="form-label">Fee Category</label><select required className="input-field" value={feeStructureForm.fee_category_id} onChange={e => setFeeStructureForm({...feeStructureForm, fee_category_id: e.target.value})}><option value="">Select Category</option>{feeCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <div className="form-group"><label className="form-label">Class</label><select required className="input-field" value={feeStructureForm.class_id} onChange={e => setFeeStructureForm({...feeStructureForm, class_id: e.target.value})}><option value="">Select Class</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name} – {c.section}</option>)}</select></div>
                    <div className="form-group"><label className="form-label">Academic Year</label><input required className="input-field" placeholder="2025-2026" value={feeStructureForm.academic_year} onChange={e => setFeeStructureForm({...feeStructureForm, academic_year: e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Total Amount (₹)</label><input type="number" required className="input-field" placeholder="12000" value={feeStructureForm.total_amount} onChange={e => setFeeStructureForm({...feeStructureForm, total_amount: e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Due Date</label><input type="date" required className="input-field" value={feeStructureForm.due_date} onChange={e => setFeeStructureForm({...feeStructureForm, due_date: e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Payment Frequency</label><select className="input-field" value={feeStructureForm.payment_frequency} onChange={e => setFeeStructureForm({...feeStructureForm, payment_frequency: e.target.value})}><option>Monthly</option><option>Quarterly</option><option>Annually</option></select></div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}><button type="submit" className="btn btn-primary">Save Structure</button><button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button></div>
                </form>
              )}
              <div className="table-container"><table className="premium-table"><thead><tr><th>Category</th><th>Class</th><th>Academic Year</th><th>Total Amount</th><th>Due Date</th><th>Frequency</th><th>Actions</th></tr></thead><tbody>
                {feeStructures.length === 0 ? <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No fee structures defined yet.</td></tr>
                  : feeStructures.map(fs => { const cat = feeCategories.find(c => c.id === fs.feeCategoryId); const cls = classes.find(c => c.id === fs.class_id || c.id === fs.classId); return (<tr key={fs.id}><td style={{ fontWeight: '700' }}>{cat?.name || 'Unknown'}</td><td>{cls ? `${cls.name} – ${cls.section}` : '—'}</td><td>{fs.academic_year}</td><td style={{ color: 'var(--primary)', fontWeight: '700' }}>₹{Number(fs.total_amount).toLocaleString('en-IN')}</td><td>{fs.due_date}</td><td><span className="badge badge-info">{fs.payment_frequency}</span></td><td><button onClick={() => handleDelete('feeStructures', fs.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}><Trash2 size={14} /></button></td></tr>); })}
              </tbody></table></div>
            </div>
          )}

          {/* ── CONCESSIONS ── */}
          {feeSubTab === 'concessions' && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Concessions & Discounts</h3>
              </div>
              <div className="table-container"><table className="premium-table"><thead><tr><th>Name</th><th>Type</th><th>Value</th><th>Used In Allocations</th></tr></thead><tbody>
                {feeConcessions.length === 0 ? <tr><td colSpan={4} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No concessions defined. Seed data or add via Accountant console.</td></tr>
                  : feeConcessions.map(c => (<tr key={c.id}><td style={{ fontWeight: '700' }}>{c.name}</td><td><span className="badge badge-info">{c.type}</span></td><td style={{ color: 'var(--primary)', fontWeight: '700' }}>{c.type === 'Percentage' ? `${c.value}%` : `₹${c.value}`}</td><td><span className="badge badge-info">{studentFeeAllocations.filter(a => a.discountId === c.id).length} students</span></td></tr>))}
              </tbody></table></div>

              <div style={{ marginTop: '2rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Late Fee Policies</h4>
                <div className="table-container"><table className="premium-table"><thead><tr><th>Grace Period (days)</th><th>Penalty Type</th><th>Amount / Rate</th></tr></thead><tbody>
                  {lateFeePolicies.length === 0 ? <tr><td colSpan={3} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No late fee policies set.</td></tr>
                    : lateFeePolicies.map(p => (<tr key={p.id}><td>{p.grace_period_days} days</td><td><span className="badge badge-warning">{p.penalty_type}</span></td><td style={{ color: '#f59e0b', fontWeight: '700' }}>{p.penalty_type === 'Percentage' ? `${p.amount}%` : `₹${p.amount}/day`}</td></tr>))}
                </tbody></table></div>
              </div>
            </div>
          )}

          {/* ── STUDENT ALLOCATIONS ── */}
          {feeSubTab === 'allocations' && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>Student Fee Allocations</h3>
                {!showAddForm && <button onClick={() => setShowAddForm('fee-allocation')} className="btn btn-primary btn-sm"><Plus size={14} /> Add Allocation</button>}
              </div>
              {showAddForm === 'fee-allocation' && (
                <form onSubmit={async e => { e.preventDefault(); try { await addRow('studentFeeAllocations', feeAllocationForm); setFeeAllocationForm({ student_id: '', fee_structure_id: '', discount_id: '', net_amount_due: '', status: 'Unpaid' }); setShowAddForm(false); } catch(err) { alert('Error: ' + err.message); } }} className="glass-card form-box" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--primary)' }}>
                  <h4 style={{ marginBottom: '1rem' }}>Assign Fee to Student</h4>
                  <div className="grid-cols-3">
                    <div className="form-group"><label className="form-label">Student</label><select required className="input-field" value={feeAllocationForm.student_id} onChange={e => setFeeAllocationForm({...feeAllocationForm, student_id: e.target.value})}><option value="">Select Student</option>{students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                    <div className="form-group"><label className="form-label">Fee Structure</label><select required className="input-field" value={feeAllocationForm.fee_structure_id} onChange={e => { const fs = feeStructures.find(f => f.id === e.target.value); setFeeAllocationForm({...feeAllocationForm, fee_structure_id: e.target.value, net_amount_due: fs ? String(fs.total_amount) : '' }); }}><option value="">Select Structure</option>{feeStructures.map(fs => { const cat = feeCategories.find(c => c.id === fs.feeCategoryId); return <option key={fs.id} value={fs.id}>{cat?.name} – ₹{fs.total_amount} ({fs.academic_year})</option>; })}</select></div>
                    <div className="form-group"><label className="form-label">Discount (optional)</label><select className="input-field" value={feeAllocationForm.discount_id} onChange={e => setFeeAllocationForm({...feeAllocationForm, discount_id: e.target.value})}><option value="">No Discount</option>{feeConcessions.map(c => <option key={c.id} value={c.id}>{c.name} ({c.type === 'Percentage' ? `${c.value}%` : `₹${c.value}`})</option>)}</select></div>
                    <div className="form-group"><label className="form-label">Net Amount Due (₹)</label><input type="number" required className="input-field" value={feeAllocationForm.net_amount_due} onChange={e => setFeeAllocationForm({...feeAllocationForm, net_amount_due: e.target.value})} /></div>
                    <div className="form-group"><label className="form-label">Status</label><select className="input-field" value={feeAllocationForm.status} onChange={e => setFeeAllocationForm({...feeAllocationForm, status: e.target.value})}><option value="Unpaid">Unpaid</option><option value="Partially_Paid">Partially Paid</option><option value="Paid">Paid</option></select></div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}><button type="submit" className="btn btn-primary">Create Allocation</button><button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button></div>
                </form>
              )}
              <div className="table-container"><table className="premium-table"><thead><tr><th>Student</th><th>Fee Category</th><th>Academic Year</th><th>Net Due</th><th>Amount Paid</th><th>Remaining</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                {studentFeeAllocations.length === 0 ? <tr><td colSpan={8} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No allocations found.</td></tr>
                  : studentFeeAllocations.map(alloc => {
                    const stu = students.find(s => s.id === alloc.studentId);
                    const fs = feeStructures.find(f => f.id === alloc.feeStructureId);
                    const cat = fs ? feeCategories.find(c => c.id === fs.feeCategoryId) : null;
                    const remaining = Math.max(0, (alloc.net_amount_due || 0) - (alloc.amount_paid || 0));
                    return (
                      <tr key={alloc.id}>
                        <td style={{ fontWeight: '700' }}>{stu?.name || <span style={{ color:'var(--text-muted)' }}>Unknown</span>}</td>
                        <td>{cat?.name || '—'}</td>
                        <td>{fs?.academic_year || '—'}</td>
                        <td style={{ color: 'var(--primary)', fontWeight: '700' }}>₹{Number(alloc.net_amount_due || 0).toLocaleString('en-IN')}</td>
                        <td style={{ color: '#10b981', fontWeight: '700' }}>₹{Number(alloc.amount_paid || 0).toLocaleString('en-IN')}</td>
                        <td style={{ color: remaining > 0 ? '#f59e0b' : '#10b981', fontWeight: '700' }}>₹{remaining.toLocaleString('en-IN')}</td>
                        <td><span className={`badge ${alloc.status === 'Paid' ? 'badge-success' : alloc.status === 'Partially_Paid' ? 'badge-info' : 'badge-warning'}`}>{alloc.status}</span></td>
                        <td><button onClick={() => handleDelete('studentFeeAllocations', alloc.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}><Trash2 size={14} /></button></td>
                      </tr>
                    );
                  })}
              </tbody></table></div>
            </div>
          )}

          {/* ── TRANSACTION HISTORY ── */}
          {feeSubTab === 'transactions' && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>All Fee Transactions</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Full payment history. Manual entries made by Accountant and online webhook payments.</p>
              </div>
              <div className="table-container"><table className="premium-table"><thead><tr><th>Date</th><th>Student</th><th>Amount Paid</th><th>Method</th><th>Reference No</th><th>Status</th><th>Amendment Reason</th></tr></thead><tbody>
                {feeTransactions.length === 0 ? <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No transactions recorded yet.</td></tr>
                  : feeTransactions.map(txn => {
                    const alloc = studentFeeAllocations.find(a => a.id === txn.allocationId);
                    const stu = alloc ? students.find(s => s.id === alloc.studentId) : null;
                    return (
                      <tr key={txn.id}>
                        <td>{txn.payment_date}</td>
                        <td style={{ fontWeight: '700' }}>{stu?.name || <span style={{ color:'var(--text-muted)' }}>Unknown</span>}</td>
                        <td style={{ color: '#10b981', fontWeight: '700' }}>₹{Number(txn.amount_paid || 0).toLocaleString('en-IN')}</td>
                        <td><span className="badge badge-info">{txn.payment_method}</span></td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{txn.transaction_reference_no || '—'}</td>
                        <td><span className={`badge ${txn.status === 'Success' ? 'badge-success' : 'badge-warning'}`}>{txn.status}</span></td>
                        <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8125rem', color: '#f59e0b' }}>{txn.amendment_reason || <span style={{ color:'var(--text-muted)' }}>—</span>}</td>
                      </tr>
                    );
                  })}
              </tbody></table></div>
            </div>
          )}
        </div>
      )}

      {/* RENDER LOGIN MANAGER */}
      {activeTab === 'accounts' && (
        <div className="glass-card tab-view-container animate-fade-in" style={{ padding: '2rem' }}>
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '2px solid #eaeaea', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ backgroundColor: 'var(--primary)', color: '#fff', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                <Users size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-color)', margin: 0 }}>System Credentials Manager</h3>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => {
                let csvContent = "ID,Full Name,Email Login,Role,Phone No,Status\n";
                const filtered = users.filter(u => {
                  if (originalActiveTab === 'academic-teachers' && u.role !== 'Teacher') return false;
                  if (originalActiveTab === 'employee-manage' && (u.role === 'Parent' || u.role === 'Admin')) return false;
                  if (userSearchId && !String(u.id).toLowerCase().includes(userSearchId.toLowerCase())) return false;
                  if (userSearchName && !u.name.toLowerCase().includes(userSearchName.toLowerCase())) return false;
                  if (userSearchEmail && !u.email.toLowerCase().includes(userSearchEmail.toLowerCase())) return false;
                  if (userSearchRole && u.role !== userSearchRole) return false;
                  return true;
                });
                filtered.forEach(u => {
                  csvContent += `"${u.id}","${u.name}","${u.email}","${u.role}","${u.phone}","${u.status || 'Active'}"\n`;
                });
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", "credentials_list.csv");
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}>Download CSV</button>
              <button className="btn btn-secondary btn-sm" style={{ backgroundColor: '#f1f1f1', color: '#333', border: '1px solid #ccc' }} onClick={() => window.print()}>Print List</button>
              {!showAddForm && (
                <button onClick={() => setShowAddForm('user')} className="btn btn-primary btn-sm">
                  <Plus size={16} />
                  <span>Create User Access</span>
                </button>
              )}
            </div>
          </div>

          {showAddForm === 'user' && (
            <form onSubmit={(e) => { e.preventDefault(); handleAddSubmit('users', userForm, setUserForm, { name: '', email: '', password: '', role: 'Teacher', phone: '' }); }} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)', padding: '1.5rem' }}>
              <h4>Create User Access Profile</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" required className="input-field" placeholder="Johnathan" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" required className="input-field" placeholder="teacher@school.com" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Login Password</label>
                  <input type="password" required className="input-field" placeholder="••••••••" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">System Role Access</label>
                  <select className="input-field" value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                    <option value="Admin">Administrator</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Parent">Parent</option>
                    <option value="Staff">Administrative Staff</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input type="text" required className="input-field" placeholder="9876543211" value={userForm.phone} onChange={e => setUserForm({...userForm, phone: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn-primary">Save User</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          {/* django-lms inspired advanced filter form fields for users */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>ID No.</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. 1" 
                  value={userSearchId} 
                  onChange={e => setUserSearchId(e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Full Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. Priya" 
                  value={userSearchName} 
                  onChange={e => setUserSearchName(e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Email Address</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. teacher@school.com" 
                  value={userSearchEmail} 
                  onChange={e => setUserSearchEmail(e.target.value)} 
                />
              </div>
              {originalActiveTab === 'employee-manage' && (
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: '600' }}>Role Group</label>
                  <select 
                    className="input-field" 
                    value={userSearchRole} 
                    onChange={e => setUserSearchRole(e.target.value)}
                  >
                    <option value="">All Roles</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Staff">Administrative Staff</option>
                  </select>
                </div>
              )}
              <button 
                className="btn btn-secondary" 
                style={{ height: '38px', fontWeight: '600' }}
                onClick={() => {
                  setUserSearchId('');
                  setUserSearchName('');
                  setUserSearchEmail('');
                  setUserSearchRole('');
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>#</th>
                  <th>ID No.</th>
                  <th>Full Name</th>
                  <th>Email Login</th>
                  <th>Credentials</th>
                  <th>Role</th>
                  <th>Phone No</th>
                  <th>Status</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const filtered = users.filter(u => {
                    if (originalActiveTab === 'academic-teachers' && u.role !== 'Teacher') return false;
                    if (originalActiveTab === 'employee-manage' && (u.role === 'Parent' || u.role === 'Admin')) return false;
                    if (userSearchId && !String(u.id).toLowerCase().includes(userSearchId.toLowerCase())) return false;
                    if (userSearchName && !u.name.toLowerCase().includes(userSearchName.toLowerCase())) return false;
                    if (userSearchEmail && !u.email.toLowerCase().includes(userSearchEmail.toLowerCase())) return false;
                    if (userSearchRole && u.role !== userSearchRole) return false;
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <tr>
                        <td colSpan={9} style={{ textAlign: 'center', padding: '2rem' }}>No user credentials found matching the filters</td>
                      </tr>
                    );
                  }

                  return filtered.map((u, index) => (
                    <tr key={u.id}>
                      <td>{index + 1}</td>
                      <td style={{ fontWeight: '600' }}>{u.id}</td>
                      <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        <span className="pwd-mask" style={{ background: 'rgba(0, 0, 0, 0.05)', padding: '0.15rem 0.4rem', borderRadius: 'var(--radius-sm)' }}>{u.password}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'Admin' ? 'badge-danger' : u.role === 'Teacher' ? 'badge-success' : u.role === 'Parent' ? 'badge-info' : 'badge-warning'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>{u.phone}</td>
                      <td>
                        <span className="badge badge-success">{u.status || 'Active'}</span>
                      </td>
                      <td style={{ textAlign: 'center', position: 'relative' }}>
                        <div style={{ display: 'inline-block' }}>
                          <button 
                            className="btn btn-secondary btn-sm" 
                            style={{ padding: '0.25rem 0.5rem', background: 'none', border: 'none', color: 'var(--text-color)', cursor: 'pointer' }}
                            onClick={() => setActiveUserDropdownId(activeUserDropdownId === u.id ? null : u.id)}
                          >
                            ⚙️
                          </button>
                          {activeUserDropdownId === u.id && (
                            <div style={{ 
                              position: 'absolute', 
                              right: '10px', 
                              top: '35px', 
                              backgroundColor: 'var(--card-bg)', 
                              border: '1px solid var(--border-color)', 
                              borderRadius: '6px', 
                              boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                              zIndex: 100, 
                              minWidth: '160px',
                              textAlign: 'left',
                              padding: '0.5rem 0'
                            }}>
                              <button 
                                className="dropdown-item" 
                                style={{ display: 'block', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-color)' }}
                                onClick={() => {
                                  setEditingUser({...u});
                                  setActiveUserDropdownId(null);
                                }}
                              >
                                ✏️ Update Profile
                              </button>
                              <button 
                                className="dropdown-item" 
                                style={{ display: 'block', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-color)' }}
                                onClick={() => {
                                  setViewingUserCard(u);
                                  setActiveUserDropdownId(null);
                                }}
                              >
                                🪪 Print Profile Card
                              </button>
                              <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.25rem 0' }}></div>
                              <button 
                                className="dropdown-item text-danger" 
                                style={{ display: 'block', width: '100%', padding: '0.5rem 1rem', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--danger)' }}
                                onClick={() => {
                                  handleDelete('users', u.id);
                                  setActiveUserDropdownId(null);
                                }}
                              >
                                🗑️ Delete Record
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>

          {/* EDIT USER DIALOG MODAL */}
          {editingUser && (
            <div className="modal-overlay">
              <div className="modal-card">
                <div className="modal-header">
                  <h3>Edit User Credentials Profile</h3>
                  <button className="modal-close-btn" onClick={() => setEditingUser(null)}>
                    <X size={18} />
                  </button>
                </div>
                <div className="modal-body" style={{ padding: '1.5rem' }}>
                  <form id="editUserForm" onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await updateRow('users', editingUser.id, {
                        name: editingUser.name,
                        email: editingUser.email,
                        password: editingUser.password,
                        role: editingUser.role,
                        phone: editingUser.phone,
                        status: editingUser.status || 'Active'
                      });
                      alert("User credentials updated successfully!");
                      setEditingUser(null);
                    } catch (err) {
                      alert("Failed to update user: " + err.message);
                    }
                  }}>
                    <div className="modal-section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--primary)' }}>
                      <UserCheck size={16} />
                      <span>Account & Security Details</span>
                    </div>
                    <div className="grid-cols-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input type="text" required className="input-field" value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address *</label>
                        <input type="email" required className="input-field" value={editingUser.email} onChange={e => setEditingUser({...editingUser, email: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Login Password *</label>
                        <input type="text" required className="input-field" value={editingUser.password} onChange={e => setEditingUser({...editingUser, password: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">System Role Access *</label>
                        <select className="input-field" value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value})}>
                          <option value="Admin">Administrator</option>
                          <option value="Teacher">Teacher</option>
                          <option value="Parent">Parent</option>
                          <option value="Staff">Administrative Staff</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Phone Number *</label>
                        <input type="text" required className="input-field" value={editingUser.phone} onChange={e => setEditingUser({...editingUser, phone: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Status *</label>
                        <select className="input-field" value={editingUser.status || 'Active'} onChange={e => setEditingUser({...editingUser, status: e.target.value})}>
                          <option value="Active">Active</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </div>
                    </div>
                  </form>
                </div>
                <div className="modal-footer" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <button type="submit" form="editUserForm" className="btn btn-primary">Save Changes</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* PRINTABLE USER PROFILE CARD MODAL */}
          {viewingUserCard && (
            <div className="modal-overlay">
              <div className="modal-card" style={{ maxWidth: '450px', width: '90%' }}>
                <div className="modal-header no-print" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                  <h3>User Credentials Card</h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => window.print()}>Print Card</button>
                    <button className="modal-close-btn" onClick={() => setViewingUserCard(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                      <X size={18} />
                    </button>
                  </div>
                </div>
                <div className="modal-body printable-user-card" style={{ 
                  padding: '2rem', 
                  border: '5px solid var(--primary)', 
                  borderRadius: '12px', 
                  background: '#fff', 
                  color: '#222', 
                  fontFamily: 'Inter, sans-serif',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
                }}>
                  {/* Header */}
                  <div style={{ textAlign: 'center', borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                    <h4 style={{ margin: '0 0 0.25rem', color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem', textTransform: 'uppercase' }}>{schoolName}</h4>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#666' }}>{schoolAddress}</p>
                  </div>

                  {/* User Info Layout */}
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                    {/* Avatar */}
                    <div style={{ 
                      width: '100px', 
                      height: '100px', 
                      borderRadius: '8px', 
                      border: '2px solid #ddd', 
                      backgroundColor: '#f5f5f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2.5rem'
                    }}>
                      🧑‍🏫
                    </div>

                    {/* Detail details */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                      <div><strong style={{ color: '#555' }}>Name:</strong> <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>{viewingUserCard.name}</span></div>
                      <div><strong style={{ color: '#555' }}>ID No:</strong> <span style={{ fontWeight: '600' }}>{viewingUserCard.id}</span></div>
                      <div><strong style={{ color: '#555' }}>Role:</strong> <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{viewingUserCard.role}</span></div>
                      <div><strong style={{ color: '#555' }}>Phone:</strong> <span>{viewingUserCard.phone || 'N/A'}</span></div>
                    </div>
                  </div>

                  {/* Details Rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', borderTop: '1px dashed #ddd', paddingTop: '1rem', borderBottom: '1px dashed #ddd', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                    <div><strong>Email Login:</strong> {viewingUserCard.email}</div>
                    <div><strong>Login Password:</strong> {viewingUserCard.password}</div>
                    <div><strong>Account Status:</strong> {viewingUserCard.status || 'Active'}</div>
                  </div>

                  {/* Footer */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.7rem' }}>
                    <div>
                      <strong>System Access</strong>
                    </div>
                    <div style={{ textAlign: 'center', width: '120px' }}>
                      <div style={{ borderBottom: '1px solid #333', height: '25px' }}></div>
                      <span style={{ fontSize: '0.65rem', display: 'block', marginTop: '0.25rem', color: '#555' }}>Authorized Signature</span>
                    </div>
                  </div>
                </div>
                <div className="modal-footer no-print" style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setViewingUserCard(null)}>Close Preview</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DATABASE CONFIG */}
      {activeTab === 'db-setup' && (
        <div className="glass-card tab-view-container">
          <h3>PostgreSQL Database Connection</h3>
          <p className="text-secondary" style={{ marginTop: '0.25rem', marginBottom: '2rem' }}>
            Synchronized live with local PostgreSQL relational database. Multi-tenant database schema is active.
          </p>

          <div className="glass-card" style={{ maxWidth: '700px', marginBottom: '2rem', borderLeft: '3px solid var(--success)' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
              <CheckCircle size={18} />
              <span>PostgreSQL Connection Active</span>
            </h4>
            
            <div className="grid-cols-2" style={{ marginTop: '1.25rem', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Database Host</label>
                <input type="text" className="input-field" value="localhost" readOnly style={{ opacity: 0.8 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Database Port</label>
                <input type="text" className="input-field" value="5432" readOnly style={{ opacity: 0.8 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Database Name</label>
                <input type="text" className="input-field" value="kaira_school_db" readOnly style={{ opacity: 0.8 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input type="text" className="input-field" value="postgres" readOnly style={{ opacity: 0.8 }} />
              </div>
            </div>
            
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
              <button type="button" onClick={refreshData} disabled={isLoading} className="btn btn-primary">
                <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                <span>Verify Pool Connection</span>
              </button>
            </div>
          </div>

          <div className="glass-card explanation-box" style={{ maxWidth: '700px' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>PostgreSQL Tenant Architecture:</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.6' }}>
              The system employs single-database multi-school tenant isolation. Each school is assigned a unique <code>school_id</code> which scopes the queries.
              No database collation can occur. SuperAdmin manages provisioning of these database contexts in the **Schools & Subscriptions** tab.
            </p>
          </div>
        </div>
      )}



      {/* RENDER SCHOOL SETTINGS */}
      {activeTab === 'school-settings' && (
        <div className="glass-card tab-view-container">
          <h3>School Profile Customization</h3>
          <p className="text-secondary" style={{ marginTop: '0.25rem', marginBottom: '2rem' }}>
            Configure the name, address, and logo URL displayed on login views, sidebars, and student transcripts.
          </p>

          <form onSubmit={handleSaveSchoolSettings} className="glass-card form-box" style={{ maxWidth: '600px', borderLeft: '3px solid var(--primary)' }}>
            <h4>Update School Details</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">School Name</label>
                <input 
                  type="text" 
                  required 
                  className="input-field" 
                  placeholder="Kaira School Management System"
                  value={settingsForm.name}
                  onChange={e => setSettingsForm({...settingsForm, name: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label className="form-label">School Address</label>
                <input 
                  type="text" 
                  required 
                  className="input-field" 
                  placeholder="123 Education Lane, Learning City"
                  value={settingsForm.address}
                  onChange={e => setSettingsForm({...settingsForm, address: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label className="form-label">School Logo URL</label>
                <input 
                  type="url" 
                  className="input-field" 
                  placeholder="https://example.com/logo.png"
                  value={settingsForm.logo}
                  onChange={e => setSettingsForm({...settingsForm, logo: e.target.value})} 
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  Leave blank to display the default Book icon logo.
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary">Save Settings</button>
            </div>
          </form>
        </div>
      )}
      
      {/* STATUTORY COMPLIANCE CONSOLE */}
      {originalActiveTab.startsWith('compliance-') && (
        <ComplianceConsole activeTab={originalActiveTab} />
      )}

      {/* LIBRARY BOOKS VIEW */}
      {activeTab === 'library-books' && (
        <div className="glass-card tab-view-container animate-fade-in">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Library Catalog Manager</h3>
            {!showAddForm && (
              <button onClick={() => { setEditingBook(null); setBookForm({ title: '', author: '', description: '', quantity: '1' }); setShowAddForm('book'); }} className="btn btn-primary">
                <Plus size={16} />
                <span>Add Book to Catalog</span>
              </button>
            )}
          </div>

          {showAddForm === 'book' && (
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const qty = parseInt(bookForm.quantity) || 1;
                  if (editingBook) {
                    await updateRow('books', editingBook.id, { ...bookForm, quantity: qty, available: qty - (editingBook.quantity - editingBook.available) });
                    alert("Book details updated successfully.");
                  } else {
                    await addRow('books', { ...bookForm, quantity: qty, available: qty });
                    alert("Book successfully added to library catalog.");
                  }
                  setShowAddForm(false);
                  setEditingBook(null);
                } catch (err) {
                  alert("Failed to save book: " + err.message);
                }
              }} 
              className="glass-card form-box" 
              style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}
            >
              <h4>{editingBook ? 'Edit Book Details' : 'Add New Book to Catalog'}</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Book Title *</label>
                  <input type="text" required className="input-field" placeholder="Introduction to Algorithms" value={bookForm.title} onChange={e => setBookForm({...bookForm, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Author Name *</label>
                  <input type="text" required className="input-field" placeholder="Thomas H. Cormen" value={bookForm.author} onChange={e => setBookForm({...bookForm, author: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity in Stock *</label>
                  <input type="number" min="1" required className="input-field" placeholder="5" value={bookForm.quantity} onChange={e => setBookForm({...bookForm, quantity: e.target.value})} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 3' }}>
                  <label className="form-label">Description / Shelf Location</label>
                  <textarea className="input-field" rows="2" placeholder="Shelf A3 - Computer Science Department Reference" value={bookForm.description || ''} onChange={e => setBookForm({...bookForm, description: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn-primary">Save Book</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowAddForm(false); setEditingBook(null); }}>Cancel</button>
              </div>
            </form>
          )}

          {/* Book Issue Modal Form */}
          {showAddForm === 'issue' && (
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await issueBook(issueForm);
                  alert("Book successfully issued to student.");
                  setShowAddForm(false);
                } catch (err) {
                  alert("Failed to issue book: " + err.message);
                }
              }} 
              className="glass-card form-box" 
              style={{ marginBottom: '2rem', borderLeft: '3px solid var(--warning)', maxWidth: '600px' }}
            >
              <h4>Checkout Book (Issue Transaction)</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Book: <strong>{books.find(b => b.id === issueForm.bookId)?.title}</strong>
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Select Student *</label>
                  <select required className="input-field" value={issueForm.studentId} onChange={e => setIssueForm({...issueForm, studentId: e.target.value})}>
                    <option value="">-- Choose Student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (Roll: {s.roll_number})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date *</label>
                  <input type="date" required className="input-field" value={issueForm.dueDate} onChange={e => setIssueForm({...issueForm, dueDate: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn-warning">Confirm Checkout</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>TITLE & AUTHOR</th>
                  <th>DESCRIPTION / SHELF</th>
                  <th>STOCK TOTAL</th>
                  <th>AVAILABLE STOCK</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {books.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No books in catalog. Click "Add Book" to get started.</td>
                  </tr>
                ) : (
                  books.map(b => (
                    <tr key={b.id}>
                      <td>
                        <span style={{ fontWeight: '700', display: 'block' }}>{b.title}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>By {b.author}</span>
                      </td>
                      <td>{b.description || <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>N/A</span>}</td>
                      <td>{b.quantity}</td>
                      <td>
                        <span className={`badge ${b.available > 0 ? 'badge-success' : 'badge-danger'}`} style={{ padding: '0.35rem 0.6rem' }}>
                          {b.available} Available
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            disabled={b.available <= 0}
                            onClick={() => { setIssueForm({ bookId: b.id, studentId: '', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }); setShowAddForm('issue'); }}
                            className="btn btn-warning btn-sm"
                            style={{ fontSize: '0.75rem', padding: '0.35rem 0.60rem' }}
                          >
                            Checkout
                          </button>
                          <button 
                            onClick={() => { setEditingBook(b); setBookForm({ title: b.title, author: b.author, description: b.description || '', quantity: String(b.quantity) }); setShowAddForm('book'); }}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.4rem' }}
                          >
                            Edit
                          </button>
                          <button 
                            onClick={async () => {
                              if (confirm(`Are you sure you want to delete book "${b.title}"?`)) {
                                try {
                                  await deleteRow('books', b.id);
                                  alert("Book removed successfully.");
                                } catch (err) {
                                  alert("Failed to delete: " + err.message);
                                }
                              }
                            }}
                            className="btn btn-danger btn-sm"
                            style={{ padding: '0.4rem' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LIBRARY ISSUED & RETURNS VIEW */}
      {activeTab === 'library-requests' && (
        <div className="glass-card tab-view-container animate-fade-in">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Library Circulation Logs</h3>
            <span className="badge badge-info" style={{ padding: '0.5rem 0.75rem' }}>
              {bookRequests.filter(r => r.status === 'Issued').length} Active Checkouts
            </span>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>BOOK TITLE</th>
                  <th>ISSUE DATE</th>
                  <th>DUE DATE</th>
                  <th>RETURN DATE</th>
                  <th>CIRCULATION STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {bookRequests.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No circulation logs recorded.</td>
                  </tr>
                ) : (
                  bookRequests.map(r => {
                    const student = students.find(s => s.id === r.studentId);
                    const book = books.find(b => b.id === r.bookId);
                    return (
                      <tr key={r.id}>
                        <td style={{ fontWeight: '600' }}>
                          {student ? student.name : 'Unknown Student'}
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Roll: {student?.roll_number}</span>
                        </td>
                        <td>{book ? book.title : 'Deleted Book'}</td>
                        <td>{r.issue_date}</td>
                        <td>{r.due_date}</td>
                        <td>{r.return_date || <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>N/A</span>}</td>
                        <td>
                          <span className={`badge ${r.status === 'Returned' ? 'badge-success' : 'badge-warning'}`}>
                            {r.status}
                          </span>
                        </td>
                        <td>
                          {r.status === 'Issued' && (
                            <button 
                              onClick={async () => {
                                const today = new Date().toISOString().split('T')[0];
                                if (confirm(`Confirm return of book "${book?.title || 'this book'}"?`)) {
                                  try {
                                    await returnBook(r.id, today);
                                    alert("Book return verified successfully.");
                                  } catch (err) {
                                    alert("Failed to return: " + err.message);
                                  }
                                }
                              }}
                              className="btn btn-success btn-sm"
                              style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem' }}
                            >
                              Verify Return
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CLASS TIMETABLES VIEW */}
      {activeTab === 'timetable' && (
        <div className="glass-card tab-view-container animate-fade-in">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Class Period Timetables</h3>
            {!showAddForm && (
              <button 
                onClick={() => { 
                  setEditingTimetable(null); 
                  setTimetableForm({ classId: classes[0]?.id || '', subjectId: subjects[0]?.id || '', day: 'Monday', startTime: '09:00', endTime: '10:00', classroom: '' }); 
                  setShowAddForm('timetable'); 
                }} 
                className="btn btn-primary"
                disabled={classes.length === 0}
              >
                <Plus size={16} />
                <span>Add Period Slot</span>
              </button>
            )}
          </div>

          {showAddForm === 'timetable' && (
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  if (editingTimetable) {
                    await updateRow('timeTables', editingTimetable.id, timetableForm);
                    alert("Schedule slot updated successfully.");
                  } else {
                    await addRow('timeTables', timetableForm);
                    alert("New schedule slot successfully added.");
                  }
                  setShowAddForm(false);
                  setEditingTimetable(null);
                } catch (err) {
                  alert("Failed to save period slot: " + err.message);
                }
              }} 
              className="glass-card form-box" 
              style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}
            >
              <h4>{editingTimetable ? 'Edit Period Slot Details' : 'Add New Class Period'}</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Target Class *</label>
                  <select required className="input-field" value={timetableForm.classId} onChange={e => setTimetableForm({...timetableForm, classId: e.target.value})}>
                    <option value="">-- Choose Class --</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject Name *</label>
                  <select required className="input-field" value={timetableForm.subjectId} onChange={e => setTimetableForm({...timetableForm, subjectId: e.target.value})}>
                    <option value="">-- Choose Subject --</option>
                    {subjects.filter(s => !timetableForm.classId || s.classId === timetableForm.classId).map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.subject_code})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Week Day *</label>
                  <select required className="input-field" value={timetableForm.day} onChange={e => setTimetableForm({...timetableForm, day: e.target.value})}>
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time *</label>
                  <input type="time" required className="input-field" value={timetableForm.startTime} onChange={e => setTimetableForm({...timetableForm, startTime: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time *</label>
                  <input type="time" required className="input-field" value={timetableForm.endTime} onChange={e => setTimetableForm({...timetableForm, endTime: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Classroom / Room Code</label>
                  <input type="text" className="input-field" placeholder="Room 201-B" value={timetableForm.classroom || ''} onChange={e => setTimetableForm({...timetableForm, classroom: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
                <button type="submit" className="btn btn-primary">Save Period Slot</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowAddForm(false); setEditingTimetable(null); }}>Cancel</button>
              </div>
            </form>
          )}

          {/* Filtering Timetable by Class */}
          <div className="glass-card Filter-box" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Filter Schedule:</span>
            <select className="input-field" style={{ maxWidth: '250px' }} value={classFilter} onChange={e => setClassFilter(e.target.value)}>
              <option value="">-- All Classes --</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
              ))}
            </select>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>CLASS</th>
                  <th>SUBJECT</th>
                  <th>DAY OF WEEK</th>
                  <th>PERIOD TIME</th>
                  <th>CLASSROOM</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {timeTables.filter(t => !classFilter || t.classId === classFilter).length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No timetable periods scheduled.</td>
                  </tr>
                ) : (
                  timeTables.filter(t => !classFilter || t.classId === classFilter).map(t => {
                    const targetClass = classes.find(c => c.id === t.classId);
                    const subject = subjects.find(s => s.id === t.subjectId);
                    return (
                      <tr key={t.id}>
                        <td style={{ fontWeight: '600' }}>{targetClass ? `${targetClass.name} (${targetClass.section})` : 'Unknown Class'}</td>
                        <td>{subject ? `${subject.name} (${subject.subject_code})` : 'Unknown Subject'}</td>
                        <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{t.day}</td>
                        <td>{t.startTime} - {t.endTime}</td>
                        <td>{t.classroom || <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>N/A</span>}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                              onClick={() => { setEditingTimetable(t); setTimetableForm({ classId: t.classId || '', subjectId: t.subjectId || '', day: t.day, startTime: t.startTime, endTime: t.endTime, classroom: t.classroom || '' }); setShowAddForm('timetable'); }}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '0.4rem' }}
                            >
                              Edit
                            </button>
                            <button 
                              onClick={async () => {
                                if (confirm(`Are you sure you want to delete this period schedule?`)) {
                                  try {
                                    await deleteRow('timeTables', t.id);
                                    alert("Schedule slot removed successfully.");
                                  } catch (err) {
                                    alert("Failed to delete: " + err.message);
                                  }
                                }
                              }}
                              className="btn btn-danger btn-sm"
                              style={{ padding: '0.4rem' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* 20. EOD AUDITING DESK TAB */}
      {activeTab === 'eod-audit' && (
        <div className="glass-card tab-view-container animate-fade-in">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h3>End-of-Day (EOD) Daily Reports Audit Desk</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>Review, filter, and audit daily EOD submission logs filed by class mentors and teachers.</p>
            </div>
          </div>

          {/* Filters and search */}
          <div className="glass-card Filter-box" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '1rem', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <span className="form-label" style={{ marginBottom: '4px', display: 'block' }}>Search Teachers / Notes</span>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Search by teacher name, email, or remarks..." 
                value={eodSearch} 
                onChange={e => setEodSearch(e.target.value)} 
              />
            </div>
            <div>
              <span className="form-label" style={{ marginBottom: '4px', display: 'block' }}>Filter Class Section</span>
              <select className="input-field" value={eodClassFilter} onChange={e => setEodClassFilter(e.target.value)}>
                <option value="">-- All Classes --</option>
                {classes.map(c => (
                  <option key={c.id} value={`${c.name} - ${c.section}`}>{c.name} ({c.section})</option>
                ))}
              </select>
            </div>
            <div>
              <span className="form-label" style={{ marginBottom: '4px', display: 'block' }}>Filter Date</span>
              <input 
                type="date" 
                className="input-field" 
                value={eodDateFilter} 
                onChange={e => setEodDateFilter(e.target.value)} 
              />
            </div>
          </div>

          {/* Audit Ledger Table */}
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>TEACHER / MENTOR</th>
                  <th>CLASS SECTION</th>
                  <th>ATTENDANCE SUMMARY</th>
                  <th>HOMEWORK ASSIGNED</th>
                  <th>REMARKS / LESSONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredEodReports.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      No End-of-Day reports matching the active filters were found.
                    </td>
                  </tr>
                ) : (
                  filteredEodReports.map(report => (
                    <tr key={report.id}>
                      <td style={{ fontWeight: '700' }}>{report.date}</td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{report.teacherName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{report.teacherEmail}</div>
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{report.className}</td>
                      <td style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{report.attendanceSummary}</td>
                      <td style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{report.homeworkAssigned}</td>
                      <td style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>{report.remarks || <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>None</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* RENDER PLACEHOLDER MODULES */}
      {isPlaceholder && renderPlaceholderView()}
    </div>
  );
}
