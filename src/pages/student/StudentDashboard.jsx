import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDatabase } from '../../context/DatabaseContext';
import { 
  User, Calendar, BookOpen, FileText, CheckCircle2, 
  AlertCircle, IndianRupee, Clock, Award, Megaphone, Inbox
} from 'lucide-react';

export default function StudentDashboard({ activeTab }) {
  const { user } = useAuth();
  const { 
    students, classes, homework, submissions, studentFeeAllocations, feeStructures,
    timeTables, subjects, examMarks, exams, notices, addRow
  } = useDatabase();

  const [studentProfile, setStudentProfile] = useState(null);
  const [studentClass, setStudentClass] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [submitHomework, setSubmitHomework] = useState(null);
  const [submissionForm, setSubmissionForm] = useState({ content: "" });

  useEffect(() => {
    if (user && students) {
      const profile = students.find(s => s.id === user.id);
      if (profile) {
        setStudentProfile(profile);
        const cls = classes.find(c => c.id === profile.classId);
        setStudentClass(cls);
      }
    }
  }, [user, students, classes]);

  if (!studentProfile) {
    return (
      <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', margin: '2rem' }}>
        <Inbox size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
        <h3>Student Profile Not Found</h3>
        <p style={{ color: 'var(--text-secondary)' }}>We couldn't locate a student profile matching your login account.</p>
      </div>
    );
  }

  // Filter homework for student's class
  const classHomework = homework.filter(h => h.classId === studentProfile.classId);

  // Filter timetable for class
  const classTimetable = timeTables.filter(t => t.classId === studentProfile.classId);

  // Filter exam marks for student
  const studentMarks = examMarks.filter(m => m.studentId === studentProfile.id);

  // Filter fees for student
  const studentFees = studentFeeAllocations.filter(f => f.studentId === studentProfile.id);

  // Filter notices for students
  const studentNotices = notices.filter(n => n.audience === 'Student' || n.audience === 'All');

  // Calculate homework stats
  const pendingHomeworkCount = classHomework.filter(h => {
    const isSubmitted = submissions.some(sub => sub.homeworkId === h.id && sub.studentId === studentProfile.id);
    return !isSubmitted;
  }).length;

  const totalDues = studentFees
    .filter(f => f.status.toLowerCase() !== 'paid')
    .reduce((sum, f) => sum + (Number(f.net_amount_due || 0) - Number(f.amount_paid || 0)), 0);

  const handleHomeworkSubmit = async (e) => {
    e.preventDefault();
    if (!submitHomework) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      await addRow('submissions', {
        homeworkId: submitHomework.id,
        studentId: studentProfile.id,
        submissionDate: today,
        status: 'Submitted',
        submissionContent: submissionForm.content,
        grade: '',
        feedback: ''
      });
      setSuccessMsg(`Homework for ${submitHomework.subject} submitted successfully!`);
      setSubmitHomework(null);
      setSubmissionForm({ content: "" });
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err) {
      alert("Submission failed: " + err.message);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* HEADER BANNER */}
      <div className="glass-card" style={{ 
        padding: '2rem', 
        marginBottom: '2rem', 
        background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', 
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span style={{ 
            fontSize: '0.8rem', 
            fontWeight: '600', 
            textTransform: 'uppercase', 
            letterSpacing: '0.1em',
            opacity: 0.8 
          }}>
            Student Portal
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', marginTop: '0.5rem', marginBottom: '0.25rem' }}>
            Welcome Back, {studentProfile.name}!
          </h2>
          <p style={{ opacity: 0.9 }}>
            Roll No: {studentProfile.rollNumber || studentProfile.rollNo || 'N/A'} | Class: {studentClass ? `${studentClass.name} - ${studentClass.section}` : 'Unassigned'}
          </p>
        </div>
        <div style={{ 
          position: 'absolute', 
          right: '-50px', 
          bottom: '-50px', 
          width: '200px', 
          height: '200px', 
          borderRadius: '50%', 
          background: 'rgba(255,255,255,0.1)',
          pointerEvents: 'none'
        }} />
      </div>

      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: '2rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* STATS ROW */}
      {activeTab === 'dashboard' && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '1.5rem', 
          marginBottom: '2.5rem' 
        }}>
          <div className="glass-card dashboard-stat" style={{ borderLeft: '4px solid var(--warning)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="stat-label">Pending Tasks</span>
                <h3>{pendingHomeworkCount}</h3>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
                <Clock size={20} />
              </div>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Homework assignments remaining</span>
          </div>

          <div className="glass-card dashboard-stat" style={{ borderLeft: '4px solid var(--danger)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="stat-label">Total Fee Dues</span>
                <h3>₹{totalDues}</h3>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                <IndianRupee size={20} />
              </div>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unpaid school term fees</span>
          </div>

          <div className="glass-card dashboard-stat" style={{ borderLeft: '4px solid var(--success)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="stat-label">Class Syllabus</span>
                <h3>{new Set(classHomework.map(h => h.subject)).size || 0}</h3>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                <BookOpen size={20} />
              </div>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered active subjects</span>
          </div>
        </div>
      )}

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* PROFILE DETAIL */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
              <User size={20} style={{ color: 'var(--primary)' }} />
              Student Information Profile
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Full Name</label>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '0.2rem' }}>{studentProfile.name}</p>
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Roll Number</label>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '0.2rem' }}>{studentProfile.rollNumber || studentProfile.rollNo || 'N/A'}</p>
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Gender</label>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '0.2rem' }}>{studentProfile.gender || 'N/A'}</p>
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Date of Birth</label>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '0.2rem' }}>{studentProfile.dob || 'N/A'}</p>
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Father's Name</label>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '0.2rem' }}>{studentProfile.fatherName || 'N/A'}</p>
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Mother's Name</label>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '0.2rem' }}>{studentProfile.motherName || 'N/A'}</p>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Correspondence Address</label>
                <p style={{ fontWeight: '500', color: 'var(--text-secondary)', marginTop: '0.2rem', fontSize: '0.85rem' }}>
                  {studentProfile.correspondenceAddress || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* NOTICE BOARD */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
              <Megaphone size={20} style={{ color: 'var(--warning)' }} />
              Notice Board Announcements
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '350px', overflowY: 'auto' }}>
              {studentNotices.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                  <Inbox size={32} style={{ marginBottom: '0.5rem' }} />
                  <p>No recent announcements posted.</p>
                </div>
              ) : (
                studentNotices.map(notice => (
                  <div key={notice.id} style={{ 
                    padding: '1rem', 
                    borderRadius: 'var(--radius-sm)', 
                    background: 'rgba(245, 158, 11, 0.05)',
                    borderLeft: '3px solid var(--warning)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{notice.title}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{notice.date}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>{notice.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TIMETABLE TAB */}
      {activeTab === 'timetable' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
            <Calendar size={20} style={{ color: 'var(--primary)' }} />
            Weekly Class Timetable
          </h3>

          {classTimetable.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
              <Calendar size={48} style={{ marginBottom: '1rem' }} />
              <p>No timetable scheduler details loaded for this class yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Timing Range</th>
                    <th>Subject ID / Name</th>
                    <th>Classroom / Room</th>
                  </tr>
                </thead>
                <tbody>
                  {classTimetable.map(item => {
                    const sub = subjects.find(s => s.id === item.subjectId);
                    return (
                      <tr key={item.id}>
                        <td style={{ fontWeight: '600' }}>{item.day}</td>
                        <td>{item.startTime} - {item.endTime}</td>
                        <td>
                          <span style={{ fontWeight: '500', color: 'var(--primary)' }}>
                            {sub ? sub.name : item.subjectId}
                          </span>
                          {sub && <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sub.subjectCode}</span>}
                        </td>
                        <td>{item.classroom || 'Main Room'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SYLLABUS TAB */}
      {activeTab === 'syllabus' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
            <BookOpen size={20} style={{ color: 'var(--success)' }} />
            Course Curriculum & Subjects
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {subjects.filter(s => s.classId === studentProfile.classId).length === 0 ? (
              <div style={{ gridColumn: 'span 2', textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                <BookOpen size={48} style={{ marginBottom: '1rem' }} />
                <p>No curriculum syllabus entries registered for your class level.</p>
              </div>
            ) : (
              subjects.filter(s => s.classId === studentProfile.classId).map(sub => (
                <div key={sub.id} className="glass-card inner-card" style={{ padding: '1.25rem', borderLeft: '3px solid var(--success)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ fontWeight: '700', fontSize: '1rem' }}>{sub.name}</h4>
                      <code style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Code: {sub.subjectCode}</code>
                    </div>
                  </div>
                  <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.8rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)', display: 'block' }}>Max Marks</span>
                      <strong style={{ color: 'var(--text-main)' }}>{sub.maxMarks || '100'}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)', display: 'block' }}>Pass Marks</span>
                      <strong style={{ color: 'var(--text-main)' }}>{sub.passMarks || '40'}</strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* HOMEWORK TAB */}
      {activeTab === 'homework' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {submitHomework && (
            <form onSubmit={handleHomeworkSubmit} className="glass-card form-box" style={{ borderLeft: '3px solid var(--primary)' }}>
              <h4 style={{ fontWeight: '700', marginBottom: '0.5rem' }}>Submit Homework Solution</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Submitting answer notes for: <strong style={{ color: 'var(--primary)' }}>{submitHomework.subject} - {submitHomework.title}</strong>
              </p>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Submission Content / URL Links *</label>
                <textarea 
                  required 
                  className="input-field" 
                  rows="4" 
                  placeholder="Paste your solution notes or shared Google Drive links here..."
                  value={submissionForm.content}
                  onChange={e => setSubmissionForm({ content: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary">File Submission</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setSubmitHomework(null); setSubmissionForm({ content: "" }); }}>Cancel</button>
              </div>
            </form>
          )}

          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
              <FileText size={20} style={{ color: 'var(--primary)' }} />
              Class Homework & Submissions
            </h3>

            {classHomework.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                <FileText size={48} style={{ marginBottom: '1rem' }} />
                <p>No homework assignments listed for your class section.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Subject Name</th>
                      <th>Task Title</th>
                      <th>Due Date</th>
                      <th>Description Details</th>
                      <th>Status Check</th>
                      <th>Submission Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classHomework.map(h => {
                      const userSub = submissions.find(sub => sub.homeworkId === h.id && sub.studentId === studentProfile.id);
                      return (
                        <tr key={h.id}>
                          <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{h.subject}</td>
                          <td>{h.title}</td>
                          <td style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{h.dateDue}</td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{h.description || 'No attachments'}</td>
                          <td>
                            {userSub ? (
                              <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <CheckCircle2 size={12} />
                                Submitted
                              </span>
                            ) : (
                              <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <AlertCircle size={12} />
                                Pending
                              </span>
                            )}
                          </td>
                          <td>
                            {userSub ? (
                              <div style={{ fontSize: '0.75rem' }}>
                                <strong style={{ display: 'block', color: 'var(--success)' }}>Grading: {userSub.grade || 'Pending Review'}</strong>
                                {userSub.feedback && <span style={{ color: 'var(--text-muted)', display: 'block' }}>"{userSub.feedback}"</span>}
                              </div>
                            ) : (
                              <button onClick={() => setSubmitHomework(h)} className="btn btn-primary btn-sm">
                                Submit Task
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RESULTS TAB */}
      {activeTab === 'results' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
            <Award size={20} style={{ color: 'var(--warning)' }} />
            Academic Transcript (Report Card Marks)
          </h3>

          {studentMarks.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
              <Award size={48} style={{ marginBottom: '1rem' }} />
              <p>No exams report card entries have been processed or published yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Exam Name</th>
                    <th>Subject</th>
                    <th>Marks Obtained</th>
                    <th>Grade / Performance</th>
                    <th>Status Check</th>
                  </tr>
                </thead>
                <tbody>
                  {studentMarks.map(mark => {
                    const ex = exams.find(e => e.id === mark.examId);
                    const sub = subjects.find(s => s.id === mark.subjectId);
                    return (
                      <tr key={mark.id}>
                        <td style={{ fontWeight: '600' }}>{ex ? ex.name : 'Terminal Exam'}</td>
                        <td>{sub ? sub.name : mark.subjectId}</td>
                        <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{mark.marksObtained}</td>
                        <td>
                          <span style={{ fontWeight: '600', color: mark.grade === 'F' ? 'var(--danger)' : 'var(--success)' }}>
                            {mark.grade || 'A'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${mark.status === 'Published' ? 'badge-success' : 'badge-warning'}`}>
                            {mark.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* FEES TAB */}
      {activeTab === 'fees' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700' }}>
            <IndianRupee size={20} style={{ color: 'var(--danger)' }} />
            Term Fee Invoices Dues
          </h3>

          {studentFees.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
              <IndianRupee size={48} style={{ marginBottom: '1rem' }} />
              <p>No fee structure invoices mapped to your student profile.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Due Date</th>
                    <th>Net Amount Due</th>
                    <th>Billing Status</th>
                    <th>Amount Paid</th>
                    <th>Outstanding Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {studentFees.map(fee => {
                    const struct = feeStructures.find(s => s.id === fee.feeStructureId);
                    const outstanding = Math.max(0, (fee.net_amount_due || 0) - (fee.amount_paid || 0));
                    return (
                      <tr key={fee.id}>
                        <td style={{ fontWeight: '600' }}>{struct?.due_date || 'N/A'}</td>
                        <td style={{ fontWeight: '700', color: 'var(--text-main)' }}>₹{fee.net_amount_due}</td>
                        <td>
                          <span className={`badge ${fee.status.toLowerCase() === 'paid' ? 'badge-success' : 'badge-danger'}`}>
                            {fee.status}
                          </span>
                        </td>
                        <td>₹{fee.amount_paid || 0}</td>
                        <td style={{ fontWeight: '700', color: outstanding > 0 ? 'var(--danger)' : 'var(--success)' }}>
                          ₹{outstanding}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}