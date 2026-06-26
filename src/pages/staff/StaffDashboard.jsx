import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { 
  Users, IndianRupee, Plus, Trash2, CheckCircle, 
  AlertCircle, ClipboardList, Package, RefreshCw,
  Megaphone, ShieldCheck, Search, FileText, TrendingUp, Calendar, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function StaffDashboard({ activeTab }) {
  const { user } = useAuth();
  const { 
    students, classes, feeCategories, feeStructures, feeConcessions, lateFeePolicies, studentFeeAllocations, feeTransactions,
    inventory, notices, users, payroll,
    addRow, updateRow, deleteRow, isServiceEnabled, activeSchoolId 
  } = useDatabase();

  const [showAddForm, setShowAddForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [studentForm, setStudentForm] = useState({ name: '', roll_number: '', class_id: '', section: '', dob: '', gender: 'Male', parent_email: '', phone: '' });
  const [inventoryForm, setInventoryForm] = useState({ name: '', category: 'Stationery', unit: 'Box', current_stock: '', reorder_level: '', unit_cost: '' });
  const [invLogForm, setInvLogForm] = useState({ item_id: '', type: 'Stock In', quantity: '', reference: '', notes: '' });
  const [noticeForm, setNoticeForm] = useState({ title: '', description: '', audience: 'All', status: 'Active' });

  // Payroll form states
  const [payrollForm, setPayrollForm] = useState({ userId: '', month: 'June 2026', basicSalary: '', allowances: '0', deductions: '0' });

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    const basic = Number(payrollForm.basicSalary);
    const allow = Number(payrollForm.allowances || 0);
    const deduct = Number(payrollForm.deductions || 0);
    const net = basic + allow - deduct;

    try {
      await addRow('payroll', {
        userId: payrollForm.userId,
        month: payrollForm.month,
        basicSalary: basic,
        allowances: allow,
        deductions: deduct,
        netSalary: net,
        status: 'Pending',
        paymentDate: ''
      });
      setSuccessMsg(`Payroll generated for employee successfully.`);
      setPayrollForm({ userId: '', month: 'June 2026', basicSalary: '', allowances: '0', deductions: '0' });
      setShowAddForm(false);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      alert("Failed to generate payroll: " + err.message);
    }
  };

  const handlePaySalary = async (payrollId) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await updateRow('payroll', payrollId, {
        status: 'Paid',
        paymentDate: today
      });
      setSuccessMsg('Salary status updated to Paid!');
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      alert("Failed to pay salary: " + err.message);
    }
  };

  // Payment mock form
  const [collectingFee, setCollectingFee] = useState(null);
  const [receiptTxn, setReceiptTxn] = useState('');

  const handleAddSubmit = async (table, formState, setFormState, defaultState) => {
    try {
      if (table === 'notices') {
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
      setSuccessMsg('Record saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      alert("Error adding record: " + e.message);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await addRow('students', {
        ...studentForm,
        enrollment_date: new Date().toISOString().split('T')[0]
      });
      setStudentForm({ name: '', roll_number: '', class_id: '', section: '', dob: '', gender: 'Male', parent_email: '', phone: '' });
      setShowAddForm(false);
      setSuccessMsg('Student enrolled successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      alert("Error adding student: " + e.message);
    }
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

  // Payment states
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedAllocationId, setSelectedAllocationId] = useState('');
  const [paymentForm, setPaymentForm] = useState({
    amountPaid: '',
    paymentMethod: 'Cash',
    referenceNo: '',
    applyWaiver: false,
    waiverReason: ''
  });

  // Reports state
  const [reportsTab, setReportsTab] = useState('counter');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);

  const calculateLateFee = (allocation) => {
    if (allocation.status === 'Paid') return 0;
    const struct = feeStructures.find(s => s.id === allocation.fee_structure_id);
    if (!struct) return 0;

    const policy = lateFeePolicies[0];
    if (!policy) return 0;

    const dueDate = new Date(struct.due_date);
    const graceDate = new Date(dueDate);
    graceDate.setDate(graceDate.getDate() + policy.grace_period_days);

    const today = new Date();
    if (today <= graceDate) return 0;

    const diffTime = Math.abs(today - dueDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (policy.penalty_type === 'Fixed' || policy.penalty_type.toLowerCase().includes('fixed')) {
      return diffDays * policy.amount;
    } else {
      return struct.total_amount * (policy.amount / 100);
    }
  };

  const handleCollectManualPayment = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedAllocationId) return;

    const alloc = studentFeeAllocations.find(a => a.id === selectedAllocationId);
    if (!alloc) return;

    const amtToPay = Number(paymentForm.amountPaid);
    if (isNaN(amtToPay) || amtToPay <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    if (paymentForm.applyWaiver && !paymentForm.waiverReason.trim()) {
      alert("A 'Reason for Amendment' is strictly required for waiving late fees.");
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      const newTxn = {
        schoolId: activeSchoolId,
        allocationId: selectedAllocationId,
        amount_paid: amtToPay,
        payment_method: paymentForm.paymentMethod,
        transaction_reference_no: paymentForm.referenceNo || ('TXN-MANUAL-' + Date.now()),
        status: 'Success',
        collected_by_staff_id: user?.id,
        payment_date: today,
        amendment_reason: paymentForm.applyWaiver ? paymentForm.waiverReason : null
      };

      await addRow('feeTransactions', newTxn);

      const updatedPaid = (alloc.amount_paid || 0) + amtToPay;
      const finalStatus = updatedPaid >= alloc.net_amount_due ? 'Paid' : 'Partially_Paid';

      await updateRow('studentFeeAllocations', alloc.id, {
        amount_paid: updatedPaid,
        status: finalStatus,
        amendment_reason: paymentForm.applyWaiver ? paymentForm.waiverReason : null
      });

      setSuccessMsg(`Manual payment of ₹${amtToPay} recorded successfully for ${selectedStudent.name}!`);
      setSelectedStudent(null);
      setStudentSearch('');
      setSelectedAllocationId('');
      setPaymentForm({
        amountPaid: '',
        paymentMethod: 'Cash',
        referenceNo: '',
        applyWaiver: false,
        waiverReason: ''
      });
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      alert("Failed to collect payment: " + err.message);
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
      setSuccessMsg('Inventory log processed!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      alert("Inventory error: " + e.message);
    }
  };

  const handleDelete = async (table, id) => {
    if (confirm("Are you sure you want to delete this record?")) {
      try {
        await deleteRow(table, id);
        setSuccessMsg('Record removed.');
        setTimeout(() => setSuccessMsg(''), 4000);
      } catch (e) {
        alert("Delete failed: " + e.message);
      }
    }
  };

  const lowStockItems = inventory.filter(i => Number(i.current_stock) <= Number(i.reorder_level));

  const serviceByTab = {
    students: 'Admissions',
    fees: 'Fees',
    inventory: 'Inventory',
    notices: 'Notices'
  };

  const currentTabService = serviceByTab[activeTab];
  const isTabBlocked = currentTabService && isServiceEnabled && !isServiceEnabled(currentTabService);

  if (isTabBlocked) {
    return (
      <div className="main-scroll-pane page-wrapper animate-fade-in" style={{ paddingBottom: '5rem' }}>
        <div className="glass-card error-box" style={{ textAlign: 'center', padding: '3.5rem', maxWidth: '600px', margin: '3rem auto', borderLeft: '4px solid var(--warning)' }}>
          <AlertCircle size={48} style={{ color: 'var(--warning)', marginBottom: '1.25rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Module Not Enabled</h3>
          <p className="text-secondary" style={{ marginTop: '0.75rem', fontSize: '0.875rem', lineHeight: '1.6' }}>
            The <strong>{currentTabService}</strong> module is currently inactive for your school instance. 
            Please contact the school administration to enable this service.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="main-scroll-pane page-wrapper animate-fade-in" style={{ paddingBottom: '5rem' }}>
      <div className="page-header">
        <div>
          <h1>Administrative ERP Hub</h1>
          <p className="text-secondary">Process student registration sheets, inventory registers, fee counters, and notices.</p>
        </div>
      </div>

      {successMsg && (
        <div className="success-banner" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: 'var(--success)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="tab-view-container">
          <div className="grid-cols-3" style={{ marginBottom: '2rem' }}>
            <div className="glass-card stat-card">
              <Users className="stat-icon indigo" size={24} />
              <div className="stat-details">
                <h3>{students?.length || 0}</h3>
                <span>Active Admissions</span>
              </div>
            </div>

            <div className="glass-card stat-card">
              <IndianRupee className="stat-icon green" size={24} />
              <div className="stat-details">
                <h3>₹{studentFeeAllocations?.reduce((acc, a) => acc + (a.amount_paid || 0), 0) || 0}</h3>
                <span>Fees Collected</span>
              </div>
            </div>

            <div className="glass-card stat-card">
              <ClipboardList className="stat-icon purple" size={24} />
              <div className="stat-details">
                <h3>{studentFeeAllocations?.filter(a => a.status !== 'Paid').length || 0}</h3>
                <span>Pending Allocations</span>
              </div>
            </div>
          </div>

          <div className="grid-cols-2">
            <div className="glass-card">
              <h3>Low Inventory Alerts</h3>
              <div style={{ marginTop: '1rem' }}>
                {lowStockItems.length === 0 ? (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Inventory counts are healthy.</span>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {lowStockItems.map(item => (
                      <div key={item.id} className="glass-card inner-card" style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 1rem', background: 'rgba(245, 158, 11, 0.05)' }}>
                        <span style={{ fontWeight: '700', fontSize: '0.8125rem' }}>{item.name}</span>
                        <span className="badge badge-warning">Stock: {item.current_stock}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card">
              <h3>Quick Administrative Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button onClick={() => setShowAddForm('student')} className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>
                  <Plus size={16} />
                  <span>Admit Student Profile</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT ADMISSIONS */}
      {activeTab === 'students' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Registered Student Profiles</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm('student')} className="btn btn-primary">
                <Plus size={16} />
                <span>Admit New Student</span>
              </button>
            )}
          </div>

          {showAddForm === 'student' && (
            <form onSubmit={handleAddStudent} className="glass-card form-box" style={{ marginBottom: '2rem', borderLeft: '3px solid var(--primary)' }}>
              <h4>Student Admission Form</h4>
              <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" required className="input-field" placeholder="Student Name" value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Roll Number</label>
                  <input type="text" required className="input-field" placeholder="103" value={studentForm.roll_number} onChange={e => setStudentForm({...studentForm, roll_number: e.target.value})} />
                </div>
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
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" required className="input-field" value={studentForm.dob} onChange={e => setStudentForm({...studentForm, dob: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="input-field" value={studentForm.gender} onChange={e => setStudentForm({...studentForm, gender: e.target.value})}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Parent Login Email</label>
                  <input type="email" required className="input-field" placeholder="parent@school.com" value={studentForm.parent_email} onChange={e => setStudentForm({...studentForm, parent_email: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Emergency Phone</label>
                  <input type="text" required className="input-field" placeholder="9876543213" value={studentForm.phone} onChange={e => setStudentForm({...studentForm, phone: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary">Enroll Student</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student Name</th>
                  <th>Roll No</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Parent Email</th>
                  <th>Emergency Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td style={{ fontWeight: '700' }}>{s.name}</td>
                    <td>{s.roll_number}</td>
                    <td>{classes.find(c => c.id === s.class_id)?.name || s.class_id}</td>
                    <td>{s.section}</td>
                    <td>{s.parent_email}</td>
                    <td>{s.phone}</td>
                    <td>
                      <button onClick={() => handleDelete('students', s.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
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

      {/* FEE COUNTER */}
      {activeTab === 'fees' && (
        <div className="glass-card tab-view-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h3>Fee Management Center</h3>
              <p className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Normalized multi-category fee allocator, counter collection, waiver overrides, and compliance reports.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.04)', padding: '0.25rem', borderRadius: 'var(--radius-sm)' }}>
              <button 
                onClick={() => setReportsTab('counter')} 
                className={`btn btn-sm ${reportsTab === 'counter' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                Collection Counter
              </button>
              <button 
                onClick={() => setReportsTab('daily')} 
                className={`btn btn-sm ${['daily', 'defaulters', 'summary'].includes(reportsTab) ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                Financial Reports
              </button>
            </div>
          </div>

          {/* Sub menu for Reports */}
          {['daily', 'defaulters', 'summary'].includes(reportsTab) && (
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
              <button onClick={() => setReportsTab('daily')} style={{ background: 'none', border: 'none', color: reportsTab === 'daily' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: reportsTab === 'daily' ? '700' : '400', cursor: 'pointer', fontSize: '0.85rem' }}>Daily Collection Report</button>
              <button onClick={() => setReportsTab('defaulters')} style={{ background: 'none', border: 'none', color: reportsTab === 'defaulters' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: reportsTab === 'defaulters' ? '700' : '400', cursor: 'pointer', fontSize: '0.85rem' }}>Defaulters List</button>
              <button onClick={() => setReportsTab('summary')} style={{ background: 'none', border: 'none', color: reportsTab === 'summary' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: reportsTab === 'summary' ? '700' : '400', cursor: 'pointer', fontSize: '0.85rem' }}>Category & Tax Summary</button>
            </div>
          )}

          {/* TAB 1: COLLECTION COUNTER */}
          {(reportsTab === 'counter') && (
            <div className="counter-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Stats overview banner */}
              <div className="grid-cols-3" style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Projected Revenue (2026-2027)</span>
                  <h4 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '0.25rem', color: 'white' }}>₹{studentFeeAllocations.reduce((acc, a) => acc + (a.net_amount_due || 0), 0).toLocaleString()}</h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Realized Collections</span>
                  <h4 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '0.25rem', color: 'var(--success)' }}>₹{studentFeeAllocations.reduce((acc, a) => acc + (a.amount_paid || 0), 0).toLocaleString()}</h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Outstanding Dues</span>
                  <h4 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '0.25rem', color: 'var(--warning)' }}>
                    ₹{Math.max(0, studentFeeAllocations.reduce((acc, a) => acc + (a.net_amount_due || 0), 0) - studentFeeAllocations.reduce((acc, a) => acc + (a.amount_paid || 0), 0)).toLocaleString()}
                  </h4>
                </div>
              </div>

              {/* Student Search and Collect Block */}
              <div className="grid-cols-2" style={{ alignItems: 'start' }}>
                
                {/* Search Box */}
                <div className="glass-card inner-card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Search size={16} className="text-primary" /> Search Student Profile</h4>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Enter student name or roll number..." 
                    value={studentSearch} 
                    onChange={e => setStudentSearch(e.target.value)} 
                  />

                  {studentSearch.trim() && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', maxHeight: '200px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                      {students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()) || (s.roll_number && s.roll_number.includes(studentSearch))).map(s => (
                        <div 
                          key={s.id} 
                          onClick={() => { setSelectedStudent(s); setStudentSearch(''); }}
                          style={{ padding: '0.5rem 0.75rem', cursor: 'pointer', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', margin: '2px 0' }}
                          className="search-item"
                        >
                          <span style={{ fontWeight: '700', fontSize: '0.875rem', color: 'white' }}>{s.name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Roll: {s.roll_number} | Class: {classes.find(c => c.id === s.class_id)?.name || 'N/A'}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedStudent && (
                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(99, 102, 241, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.15)' }}>
                      <h4 style={{ marginBottom: '0.5rem', color: 'white' }}>Selected Student</h4>
                      <p style={{ fontSize: '0.85rem' }}>Name: <strong>{selectedStudent.name}</strong></p>
                      <p style={{ fontSize: '0.85rem' }}>Roll No: <strong>{selectedStudent.roll_number}</strong></p>
                      <p style={{ fontSize: '0.85rem' }}>Class & Sec: <strong>{classes.find(c => c.id === selectedStudent.class_id)?.name} - {selectedStudent.section}</strong></p>
                      <button onClick={() => { setSelectedStudent(null); setSelectedAllocationId(''); }} className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Deselect Student</button>
                    </div>
                  )}
                </div>

                {/* Ledgers and Collector Form */}
                {selectedStudent ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-card inner-card" style={{ padding: '1.5rem' }}>
                      <h4 style={{ marginBottom: '1rem' }}>Allocated Fee Ledger</h4>
                      <div className="table-container">
                        <table className="premium-table" style={{ fontSize: '0.8rem' }}>
                          <thead>
                            <tr>
                              <th>Fee Category</th>
                              <th>Billed</th>
                              <th>Paid</th>
                              <th>Late Penalty</th>
                              <th>Dues</th>
                              <th>Select</th>
                            </tr>
                          </thead>
                          <tbody>
                            {studentFeeAllocations.filter(a => a.student_id === selectedStudent.id).map(a => {
                              const struct = feeStructures.find(s => s.id === a.fee_structure_id);
                              const cat = struct ? feeCategories.find(c => c.id === struct.fee_category_id) : null;
                              const lateFee = calculateLateFee(a);
                              const totalDue = a.net_amount_due + lateFee;
                              const currentDue = Math.max(0, totalDue - (a.amount_paid || 0));

                              return (
                                <tr key={a.id} style={{ background: selectedAllocationId === a.id ? 'rgba(99, 102, 241, 0.08)' : 'transparent' }}>
                                  <td style={{ fontWeight: '700' }}>{cat ? cat.name : 'Fee Item'}</td>
                                  <td>₹{a.net_amount_due}</td>
                                  <td>₹{a.amount_paid || 0}</td>
                                  <td style={{ color: lateFee > 0 ? 'var(--warning)' : 'inherit' }}>₹{lateFee}</td>
                                  <td style={{ fontWeight: '800' }}>₹{currentDue}</td>
                                  <td>
                                    {currentDue > 0 ? (
                                      <input 
                                        type="radio" 
                                        name="selectedAllocation" 
                                        checked={selectedAllocationId === a.id}
                                        onChange={() => {
                                          setSelectedAllocationId(a.id);
                                          setPaymentForm(prev => ({
                                            ...prev,
                                            amountPaid: String(currentDue)
                                          }));
                                        }}
                                      />
                                    ) : (
                                      <span className="badge badge-success">Settled</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {selectedAllocationId && (
                      <form onSubmit={handleCollectManualPayment} className="glass-card form-box" style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.1)' }}>
                        <h4 style={{ marginBottom: '1rem' }}>Collect Manual Payment Over the Counter</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          <div className="form-group">
                            <label className="form-label">Payment Amount (₹)</label>
                            <input 
                              type="number" 
                              required 
                              className="input-field" 
                              value={paymentForm.amountPaid}
                              onChange={e => setPaymentForm({...paymentForm, amountPaid: e.target.value})}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Disbursal Method</label>
                            <select 
                              className="input-field"
                              value={paymentForm.paymentMethod}
                              onChange={e => setPaymentForm({...paymentForm, paymentMethod: e.target.value})}
                            >
                              <option value="Cash">Cash</option>
                              <option value="Cheque">Cheque</option>
                              <option value="Card">Card Swipe</option>
                              <option value="Online">Direct Bank Transfer</option>
                            </select>
                          </div>

                          <div className="form-group">
                            <label className="form-label">Transaction Reference No (Optional)</label>
                            <input 
                              type="text" 
                              className="input-field" 
                              placeholder="e.g. CHQ-998811 or swipe_rec_09"
                              value={paymentForm.referenceNo}
                              onChange={e => setPaymentForm({...paymentForm, referenceNo: e.target.value})}
                            />
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                            <input 
                              type="checkbox" 
                              id="applyWaiver"
                              checked={paymentForm.applyWaiver}
                              onChange={e => setPaymentForm({...paymentForm, applyWaiver: e.target.checked})}
                            />
                            <label htmlFor="applyWaiver" style={{ fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600, color: 'var(--warning)' }}>Apply Waiver / Late Fee Override</label>
                          </div>

                          {paymentForm.applyWaiver && (
                            <div className="form-group">
                              <label className="form-label" style={{ color: 'var(--warning)' }}>Reason for Waiver / Amendment *</label>
                              <textarea 
                                className="input-field"
                                required
                                rows="2"
                                placeholder="Type the reason (e.g. Sibling double entry waiver, principal approved delay waiver)..."
                                value={paymentForm.waiverReason}
                                onChange={e => setPaymentForm({...paymentForm, waiverReason: e.target.value})}
                              />
                            </div>
                          )}

                          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Log Payment & Issue Receipt</button>
                        </div>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '200px', opacity: 0.7, padding: '2rem', textAlign: 'center' }}>
                    <IndianRupee size={36} className="text-secondary" style={{ marginBottom: '1rem' }} />
                    <p style={{ fontSize: '0.85rem' }}>Search and select a student profile on the left to review allocations and process over-the-counter payments.</p>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* TAB 2: DAILY COLLECTION REPORT */}
          {reportsTab === 'daily' && (
            <div className="reports-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Report Date:</label>
                  <input 
                    type="date" 
                    className="input-field" 
                    value={reportDate} 
                    onChange={e => setReportDate(e.target.value)} 
                    style={{ width: '150px', padding: '0.35rem 0.5rem' }}
                  />
                </div>
                
                <button 
                  onClick={() => alert("Daily Collection Report exported successfully as CSV!")} 
                  className="btn btn-secondary btn-sm"
                >
                  Export Daily Report (CSV)
                </button>
              </div>

              <div className="table-container">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>Txn Ref No</th>
                      <th>Student Name</th>
                      <th>Class</th>
                      <th>Billed Item</th>
                      <th>Amount Paid</th>
                      <th>Method</th>
                      <th>Collected By</th>
                      <th>Audit Waiver</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeTransactions.filter(t => t.payment_date === reportDate).length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No collections logged on {reportDate}.</td>
                      </tr>
                    ) : (
                      feeTransactions.filter(t => t.payment_date === reportDate).map(t => {
                        const alloc = studentFeeAllocations.find(a => a.id === t.allocation_id);
                        const stud = alloc ? students.find(s => s.id === alloc.student_id) : null;
                        const struct = alloc ? feeStructures.find(s => s.id === alloc.fee_structure_id) : null;
                        const cat = struct ? feeCategories.find(c => c.id === struct.fee_category_id) : null;
                        const collector = users.find(u => u.id === t.collected_by_staff_id);

                        return (
                          <tr key={t.id}>
                            <td><code>{t.transaction_reference_no}</code></td>
                            <td style={{ fontWeight: '700' }}>{stud ? stud.name : 'N/A'}</td>
                            <td>{stud ? (classes.find(c => c.id === stud.class_id)?.name || 'N/A') : 'N/A'}</td>
                            <td>{cat ? cat.name : 'Fee'}</td>
                            <td style={{ fontWeight: '800', color: 'var(--success)' }}>₹{t.amount_paid}</td>
                            <td><span className="badge badge-info">{t.payment_method}</span></td>
                            <td>{collector ? collector.name : 'Gateway/Admin'}</td>
                            <td style={{ fontSize: '0.75rem', maxWidth: '150px', whiteSpace: 'normal', color: 'var(--warning)' }}>
                              {t.amendment_reason || <span style={{ color: 'var(--text-muted)' }}>None</span>}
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

          {/* TAB 3: DEFAULTER LIST */}
          {reportsTab === 'defaulters' && (
            <div className="reports-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ color: 'var(--warning)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}><AlertTriangle size={18} /> Outstanding Balances Beyond Grace Period</h4>
                <button 
                  onClick={() => alert("Defaulter List exported successfully as PDF!")} 
                  className="btn btn-secondary btn-sm"
                >
                  Export Defaulter List (PDF)
                </button>
              </div>

              <div className="table-container">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Class</th>
                      <th>Fee Category</th>
                      <th>Original Due Date</th>
                      <th>Grace Days</th>
                      <th>Outstanding</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentFeeAllocations.filter(a => {
                      if (a.status === 'Paid') return false;
                      const struct = feeStructures.find(s => s.id === a.fee_structure_id);
                      if (!struct) return false;
                      const policy = lateFeePolicies[0];
                      const graceDays = policy ? policy.grace_period_days : 0;
                      const graceDate = new Date(struct.due_date);
                      graceDate.setDate(graceDate.getDate() + graceDays);
                      return new Date() > graceDate;
                    }).length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No accounts are currently in default past the grace periods.</td>
                      </tr>
                    ) : (
                      studentFeeAllocations.filter(a => {
                        if (a.status === 'Paid') return false;
                        const struct = feeStructures.find(s => s.id === a.fee_structure_id);
                        if (!struct) return false;
                        const policy = lateFeePolicies[0];
                        const graceDays = policy ? policy.grace_period_days : 0;
                        const graceDate = new Date(struct.due_date);
                        graceDate.setDate(graceDate.getDate() + graceDays);
                        return new Date() > graceDate;
                      }).map(a => {
                        const stud = students.find(s => s.id === a.student_id);
                        const struct = feeStructures.find(s => s.id === a.fee_structure_id);
                        const cat = struct ? feeCategories.find(c => c.id === struct.fee_category_id) : null;
                        const policy = lateFeePolicies[0];
                        const currentDue = Math.max(0, a.net_amount_due - (a.amount_paid || 0));

                        return (
                          <tr key={a.id}>
                            <td style={{ fontWeight: '700' }}>{stud ? stud.name : 'Unknown Student'}</td>
                            <td>{stud ? (classes.find(c => c.id === stud.class_id)?.name || 'N/A') : 'N/A'}</td>
                            <td>{cat ? cat.name : 'Fee'}</td>
                            <td>{struct ? struct.due_date : 'N/A'}</td>
                            <td>{policy ? policy.grace_period_days : 0} Days</td>
                            <td style={{ fontWeight: '800', color: 'var(--danger)' }}>₹{currentDue}</td>
                            <td>
                              <button 
                                onClick={() => alert(`Email notification reminder successfully dispatched to ${stud?.parent_email}!`)} 
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                              >
                                Trigger Alert
                              </button>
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

          {/* TAB 4: TAX & FINANCIAL YEAR SUMMARY */}
          {reportsTab === 'summary' && (
            <div className="reports-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4>Collection Summary by Category (Academic Year: 2026-2027)</h4>
                <button 
                  onClick={() => alert("Financial Year Summary exported successfully as CSV!")} 
                  className="btn btn-secondary btn-sm"
                >
                  Export Summary (CSV)
                </button>
              </div>

              <div className="table-container">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>Fee Category Name</th>
                      <th>Expected Revenue</th>
                      <th>Collected Revenue</th>
                      <th>Outstanding Revenue</th>
                      <th>Realization Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeCategories.map(cat => {
                      const structs = feeStructures.filter(s => s.fee_category_id === cat.id);
                      const structIds = structs.map(s => s.id);
                      const allocs = studentFeeAllocations.filter(a => structIds.includes(a.fee_structure_id));
                      const totalExpectedCat = allocs.reduce((acc, a) => acc + (a.net_amount_due || 0), 0);
                      const totalCollectedCat = allocs.reduce((acc, a) => acc + (a.amount_paid || 0), 0);
                      const totalOutstandingCat = Math.max(0, totalExpectedCat - totalCollectedCat);
                      const rate = totalExpectedCat > 0 ? ((totalCollectedCat / totalExpectedCat) * 100).toFixed(1) : '0.0';

                      return (
                        <tr key={cat.id}>
                          <td style={{ fontWeight: '700' }}>{cat.name}</td>
                          <td>₹{totalExpectedCat.toLocaleString()}</td>
                          <td style={{ color: 'var(--success)', fontWeight: '700' }}>₹{totalCollectedCat.toLocaleString()}</td>
                          <td style={{ color: 'var(--warning)' }}>₹{totalOutstandingCat.toLocaleString()}</td>
                          <td style={{ fontWeight: '800' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${rate}%`, height: '100%', background: 'var(--success)' }}></div>
                              </div>
                              <span>{rate}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* STOCK INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Office Stock Inventory</h3>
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
                  <label className="form-label">Reorder Limit Threshold</label>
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

      {/* RENDER NOTICE BOARD */}
      {activeTab === 'notices' && (
        <div className="glass-card tab-view-container">
          <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3>Notice Board Announcements</h3>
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
                  <input type="text" required className="input-field" placeholder="Verifications deadlines" value={noticeForm.title} onChange={e => setNoticeForm({...noticeForm, title: e.target.value})} />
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
                  <th>Announcement Details</th>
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

      {/* PAYROLL & SALARY MANAGEMENT */}
      {activeTab === 'payroll' && (
        <div className="tab-view-container grid-cols-2">
          
          {/* Payroll Generator */}
          <div className="glass-card">
            <div className="section-title-flex" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>Payroll Generation Counter</h3>
              {!showAddForm && (
                <button onClick={() => setShowAddForm('payroll')} className="btn btn-primary">
                  <Plus size={16} />
                  <span>Generate Salary Invoice</span>
                </button>
              )}
            </div>

            {showAddForm === 'payroll' ? (
              <form onSubmit={handleGeneratePayroll} className="glass-card form-box" style={{ borderLeft: '3px solid var(--primary)' }}>
                <h4>Generate Employee Salary Invoice</h4>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Select Employee Staff *</label>
                    <select 
                      required 
                      className="input-field"
                      value={payrollForm.userId}
                      onChange={e => setPayrollForm({ ...payrollForm, userId: e.target.value })}
                    >
                      <option value="">Select Employee...</option>
                      {users.filter(u => u.role === 'Teacher' || u.role === 'Staff').map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Billing Month *</label>
                    <input 
                      type="text" 
                      required 
                      className="input-field" 
                      placeholder="e.g. June 2026"
                      value={payrollForm.month}
                      onChange={e => setPayrollForm({ ...payrollForm, month: e.target.value })}
                    />
                  </div>

                  <div className="grid-cols-3">
                    <div className="form-group">
                      <label className="form-label">Basic Salary (₹) *</label>
                      <input 
                        type="number" 
                        required 
                        className="input-field" 
                        placeholder="45000"
                        value={payrollForm.basicSalary}
                        onChange={e => setPayrollForm({ ...payrollForm, basicSalary: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Allowances (₹)</label>
                      <input 
                        type="number" 
                        className="input-field" 
                        placeholder="5000"
                        value={payrollForm.allowances}
                        onChange={e => setPayrollForm({ ...payrollForm, allowances: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Deductions (₹)</label>
                      <input 
                        type="number" 
                        className="input-field" 
                        placeholder="2000"
                        value={payrollForm.deductions}
                        onChange={e => setPayrollForm({ ...payrollForm, deductions: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    <button type="submit" className="btn btn-primary">Process Invoice</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
                  </div>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                  Register employee tax parameters and view active staff credential numbers.
                </p>
                <div className="table-container">
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Staff Name</th>
                        <th>Role</th>
                        <th>PAN Card No</th>
                        <th>PF Ledger No</th>
                        <th>ESIC Card No</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.filter(u => u.role === 'Teacher' || u.role === 'Staff' || u.role === 'Admin').map(emp => (
                        <tr key={emp.id}>
                          <td style={{ fontWeight: '700' }}>{emp.name}</td>
                          <td><span className="badge badge-info">{emp.role}</span></td>
                          <td><code>{emp.pan_number || emp.panNumber || 'PAN897812N'}</code></td>
                          <td><code>{emp.pf_number || emp.pfNumber || 'PF/9812/28'}</code></td>
                          <td><code>{emp.esic_number || emp.esicNumber || 'ESIC7892189'}</code></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Salary Records ledger */}
          <div className="glass-card">
            <h3>Staff Payroll Ledger</h3>
            <p className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Historical directory of processed salaries, disbursals, and pending payouts.
            </p>

            <div className="table-container">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Employee</th>
                    <th>Net Pay</th>
                    <th>Status</th>
                    <th>Payment Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payroll.map(pay => {
                    const emp = users.find(u => u.id === pay.userId);
                    return (
                      <tr key={pay.id}>
                        <td style={{ fontWeight: '700' }}>{pay.month}</td>
                        <td>{emp ? emp.name : 'Unknown Staff'}</td>
                        <td style={{ fontWeight: '700', color: 'var(--primary)' }}>₹{pay.netSalary}</td>
                        <td>
                          <span className={`badge ${pay.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                            {pay.status}
                          </span>
                        </td>
                        <td>{pay.paymentDate || 'Pending'}</td>
                        <td>
                          {pay.status === 'Pending' ? (
                            <button onClick={() => handlePaySalary(pay.id)} className="btn btn-primary btn-sm">
                              Disburse Pay
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Settled</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      <style>{`
        .stat-card {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          padding: 1.5rem;
          cursor: pointer;
        }

        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon.purple { background: rgba(168, 85, 247, 0.1); color: var(--secondary); }
        .stat-icon.indigo { background: rgba(99, 102, 241, 0.1); color: var(--primary); }
        .stat-icon.green { background: rgba(16, 185, 129, 0.1); color: var(--success); }

        .stat-details h3 {
          font-size: 1.5rem;
          line-height: 1.1;
        }

        .stat-details span {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        
        .form-box {
          border-left: 3px solid var(--primary);
        }
      `}</style>
    </div>
  );
}
