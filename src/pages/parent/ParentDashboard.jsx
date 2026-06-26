import React, { useState, useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, BookOpen, FileText, IndianRupee, 
  CheckCircle, AlertCircle, Calendar, 
  Download, CreditCard, ClipboardList, Megaphone, User
} from 'lucide-react';

export default function ParentDashboard({ activeTab }) {
  const { user, logout } = useAuth();
  const { 
    students, classes, homework, submissions, 
    feeCategories, feeStructures, lateFeePolicies, studentFeeAllocations, feeTransactions,
    exams, subjects, examMarks, notices, leaveRequests, timeTables,
    addRow, triggerWebhookPayment
  } = useDatabase();

  const [parentStudents, setParentStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  const [successMsg, setSuccessMsg] = useState('');
  const [payingFee, setPayingFee] = useState(null); 
  const [paymentForm, setPaymentForm] = useState({ cardNo: '', expiry: '', cvv: '' });
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState({ startDate: '', endDate: '', reason: '' });

  // Load students linked to parent email
  useEffect(() => {
    if (students && user) {
      const filtered = students.filter(s => s.parent_email && s.parent_email.toLowerCase() === user.email.toLowerCase());
      setParentStudents(filtered);
      if (filtered.length > 0 && !selectedStudent) {
        setSelectedStudent(filtered[0]);
      }
    }
  }, [students, user]);

  const handleStudentSwitch = (studentId) => {
    const matched = parentStudents.find(s => s.id === studentId);
    if (matched) {
      setSelectedStudent(matched);
      setPayingFee(null);
    }
  };

  const handleRequestLeave = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      await addRow('leaveRequests', {
        studentId: selectedStudent.id,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        reason: leaveForm.reason,
        status: 'Pending',
        remarks: ''
      });
      setSuccessMsg('Leave request submitted successfully!');
      setLeaveForm({ startDate: '', endDate: '', reason: '' });
      setShowLeaveForm(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to submit leave request: ' + err.message);
    }
  };

  const calculateLateFee = (allocation) => {
    if (allocation.status === 'Paid') return 0;
    const struct = feeStructures.find(s => s.id === allocation.feeStructureId);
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

  const handleFeePayment = async (e) => {
    e.preventDefault();
    if (!payingFee) return;

    try {
      const refNo = 'TXN-DESKTOP-' + Math.floor(100000 + Math.random() * 900000);
      await triggerWebhookPayment({
        allocationId: payingFee.id,
        amountPaid: payingFee.outstandingBalance,
        paymentMethod: 'Online Web Checkout',
        transactionReferenceNo: refNo,
        status: 'Success'
      });
      setSuccessMsg(`Paid ₹${payingFee.outstandingBalance} successfully!`);
      setPayingFee(null);
      setPaymentForm({ cardNo: '', expiry: '', cvv: '' });
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Payment simulation failed: " + err.message);
    }
  };

  if (parentStudents.length === 0) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', margin: '2rem' }}>
        <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }} />
        <h3>No Children Accounts Linked</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No student records are registered with your email address: {user?.email}</p>
      </div>
    );
  }

  // Filter scoped details for selected student
  const studentFees = selectedStudent ? studentFeeAllocations.filter(f => f.studentId === selectedStudent.id) : [];
  const classHomework = selectedStudent ? homework.filter(h => h.classId === selectedStudent.classId) : [];
  const classTimetable = selectedStudent ? timeTables.filter(t => t.classId === selectedStudent.classId) : [];
  const studentMarks = selectedStudent ? examMarks.filter(m => m.studentId === selectedStudent.id) : [];
  const studentNotices = notices.filter(n => n.audience === 'Parent' || n.audience === 'All');
  const studentLeaves = selectedStudent ? leaveRequests.filter(l => l.studentId === selectedStudent.id) : [];

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* CHILD SWITCHER PILL BAR */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Select Child Profile:</label>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {parentStudents.map(s => (
            <button
              key={s.id}
              onClick={() => handleStudentSwitch(s.id)}
              className={`btn ${selectedStudent?.id === s.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: '20px', padding: '0.5rem 1.25rem' }}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: '2rem' }}>
          <CheckCircle size={18} /> {successMsg}
        </div>
      )}

      {/* 1. HOME TAB */}
      {activeTab === 'dashboard' && selectedStudent && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          
          {/* Quick Info Card */}
          <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <User size={40} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 style={{ margin: 0, fontWeight: '800' }}>{selectedStudent.name}</h3>
              <span className="badge badge-info" style={{ marginTop: '0.5rem' }}>Student Profile</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Roll Number</span>
                <strong>{selectedStudent.rollNumber || selectedStudent.rollNo}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Class & Section</span>
                <strong>{classes.find(c => c.id === selectedStudent.classId)?.name || 'Unassigned'}</strong>
              </div>
            </div>
          </div>

          {/* Announcements Feed */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Megaphone size={20} style={{ color: 'var(--warning)' }} />
              Recent School Announcements
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {studentNotices.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No announcements posted.</p>
              ) : (
                studentNotices.map(notice => (
                  <div key={notice.id} style={{ padding: '1.25rem', borderRadius: '8px', background: '#f8fafc', borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8125rem' }}>
                      <strong>{notice.title}</strong>
                      <span style={{ color: 'var(--text-secondary)' }}>{notice.date}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>{notice.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. ACADEMICS TAB */}
      {['academics', 'timetable', 'homework', 'results'].includes(activeTab) && selectedStudent && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* Homework and Tasks */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} style={{ color: 'var(--primary)' }} />
              Homework & Learning Assignments
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {classHomework.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No homework assignments listed.</p>
              ) : (
                classHomework.map(h => {
                  const userSub = submissions.find(sub => sub.homeworkId === h.id && sub.studentId === selectedStudent.id);
                  return (
                    <div key={h.id} style={{ padding: '1.25rem', borderRadius: '8px', background: '#f8fafc', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div>
                          <h4 style={{ margin: 0, color: 'var(--primary)', fontWeight: '700' }}>{h.subject}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>Due: {h.dateDue}</span>
                        </div>
                        <span className={`badge ${userSub ? 'badge-success' : 'badge-warning'}`}>
                          {userSub ? 'Submitted' : 'Pending'}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.5rem 0' }}>{h.title}</p>
                      {userSub && userSub.grade && (
                        <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(26, 190, 23, 0.05)', borderRadius: '6px', border: '1px solid rgba(26, 190, 23, 0.15)' }}>
                          <strong style={{ color: 'var(--success)', fontSize: '0.8125rem' }}>Grade: {userSub.grade}</strong>
                          {userSub.feedback && <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', fontStyle: 'italic' }}>"{userSub.feedback}"</span>}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Academic Report Card Marks */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={20} style={{ color: 'var(--success)' }} />
              Exam Grades & Progress Transcript
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {studentMarks.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No exam marks published yet.</p>
              ) : (
                studentMarks.map(mark => {
                  const ex = exams.find(e => e.id === mark.examId);
                  const sub = subjects.find(s => s.id === mark.subjectId);
                  return (
                    <div key={mark.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                      <div>
                        <strong style={{ display: 'block', color: 'var(--text-primary)' }}>{sub ? sub.name : mark.subjectId}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{ex ? ex.name : 'Terminal Exam'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{mark.marksObtained} Marks</span>
                        <span style={{ fontWeight: '800', color: 'var(--warning)', background: 'rgba(247, 175, 39, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>{mark.grade || 'A'}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. FEES TAB */}
      {activeTab === 'fees' && selectedStudent && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: payingFee ? '1.5fr 1fr' : '1fr', gap: '2rem' }}>
          
          {/* Fees Invoices List */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <IndianRupee size={20} style={{ color: 'var(--danger)' }} />
              Fee Invoice Statements & Outstanding Balances
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {studentFees.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No fee allocations registered.</p>
              ) : (
                studentFees.map(fee => {
                  const struct = feeStructures.find(s => s.id === fee.feeStructureId);
                  const category = struct ? feeCategories.find(c => c.id === struct.feeCategoryId) : null;
                  const late = calculateLateFee(fee);
                  const outstanding = Math.max(0, (fee.net_amount_due || 0) + late - (fee.amount_paid || 0));

                  return (
                    <div key={fee.id} style={{ padding: '1.5rem', borderRadius: '10px', background: '#f8fafc', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ margin: 0, fontWeight: '800' }}>{category ? category.name : 'School Term Fee'}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Due Date: {struct?.due_date}</span>
                        </div>
                        <span className={`badge ${fee.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                          {fee.status}
                        </span>
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', fontSize: '0.85rem', marginBottom: '1.25rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '1rem' }}>
                        <div>Net Due: <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '1rem', marginTop: '2px' }}>₹{fee.net_amount_due}</strong></div>
                        <div>Late Fee: <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '1rem', marginTop: '2px' }}>₹{late}</strong></div>
                        <div>Paid Amount: <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '1rem', marginTop: '2px' }}>₹{fee.amount_paid || 0}</strong></div>
                        <div style={{ color: outstanding > 0 ? 'var(--warning)' : 'var(--success)' }}>Outstanding: <strong style={{ display: 'block', fontSize: '1.1rem', marginTop: '2px' }}>₹{outstanding}</strong></div>
                      </div>

                      {outstanding > 0 && !payingFee && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button 
                            onClick={() => setPayingFee({ id: fee.id, outstandingBalance: outstanding })} 
                            className="btn btn-primary btn-sm"
                            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                          >
                            <CreditCard size={14} />
                            <span>Simulate Online Payment</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Online Payment Checkout Card */}
          {payingFee && (
            <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h4 style={{ margin: 0, fontWeight: '800' }}>Card Payment Checkout</h4>
                <button className="btn btn-secondary btn-sm" onClick={() => setPayingFee(null)}>Cancel</button>
              </div>
              <form onSubmit={handleFeePayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Outstanding Balance</span>
                  <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--success)', marginTop: '0.25rem' }}>₹{payingFee.outstandingBalance}</div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input 
                    type="text" 
                    required 
                    className="input-field" 
                    placeholder="1234 5678 9012 3456" 
                    value={paymentForm.cardNo}
                    onChange={e => setPaymentForm({ ...paymentForm, cardNo: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Expiry (MM/YY)</label>
                    <input 
                      type="text" 
                      required 
                      className="input-field" 
                      placeholder="MM/YY" 
                      value={paymentForm.expiry}
                      onChange={e => setPaymentForm({ ...paymentForm, expiry: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input 
                      type="password" 
                      required 
                      className="input-field" 
                      placeholder="•••" 
                      value={paymentForm.cvv}
                      onChange={e => setPaymentForm({ ...paymentForm, cvv: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}>
                  Simulate Payment Process
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 4. LEAVES & PROFILE TAB */}
      {['leaves', 'profile'].includes(activeTab) && selectedStudent && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          
          {/* Leave Requests Queue */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClipboardList size={20} style={{ color: 'var(--primary)' }} />
                Student Leave Application Desk
              </h3>
              {!showLeaveForm && (
                <button onClick={() => setShowLeaveForm(true)} className="btn btn-primary btn-sm">
                  Apply Leave
                </button>
              )}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {studentLeaves.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No leave applications submitted.</p>
              ) : (
                studentLeaves.map(l => (
                  <div key={l.id} style={{ padding: '1.25rem', borderRadius: '8px', background: '#f8fafc', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div>
                        <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-primary)' }}>{l.startDate} to {l.endDate}</span>
                        <span style={{ display: 'block', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Reason: "{l.reason}"</span>
                      </div>
                      <span className={`badge ${l.status === 'Approved' ? 'badge-success' : (l.status === 'Rejected' ? 'badge-danger' : 'badge-warning')}`}>
                        {l.status}
                      </span>
                    </div>
                    {l.remarks && (
                      <p style={{ fontStyle: 'italic', fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '8px 0 0 0', borderTop: '1px dashed var(--border-color)', paddingTop: '6px' }}>
                        Remarks: "{l.remarks}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Leave Submission Desk / Account details */}
          <div>
            {showLeaveForm ? (
              <div className="glass-card animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h4 style={{ margin: 0, fontWeight: '800' }}>Apply Student Leave</h4>
                  <button className="btn btn-secondary btn-sm" onClick={() => setShowLeaveForm(false)}>Cancel</button>
                </div>
                <form onSubmit={handleRequestLeave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Start Date *</label>
                    <input 
                      type="date" 
                      required 
                      className="input-field"
                      value={leaveForm.startDate}
                      onChange={e => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date *</label>
                    <input 
                      type="date" 
                      required 
                      className="input-field"
                      value={leaveForm.endDate}
                      onChange={e => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Reason *</label>
                    <textarea 
                      required 
                      className="input-field" 
                      rows="3" 
                      placeholder="State the reason..."
                      value={leaveForm.reason}
                      onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}>Submit Request</button>
                </form>
              </div>
            ) : (
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem' }}>Parent Account Details</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Full Name</span>
                    <strong style={{ display: 'block', marginTop: '2px' }}>{user?.name}</strong>
                  </div>
                  <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Email Address</span>
                    <strong style={{ display: 'block', marginTop: '2px' }}>{user?.email}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Child Contact Phone</span>
                    <strong style={{ display: 'block', marginTop: '2px' }}>{selectedStudent.phone || 'N/A'}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
