import React, { useState, useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, BookOpen, ClipboardList, CheckCircle, 
  AlertCircle, XCircle, ChevronRight, User, Award, FileText
} from 'lucide-react';

export default function TeacherDashboard({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();
  const { 
    students, classes, subjects, exams, examMarks, leaveRequests, attendance, eodReports,
    addRow, updateRow
  } = useDatabase();

  const [teacherClasses, setTeacherClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  
  const [successMsg, setSuccessMsg] = useState('');
  
  // Attendance state
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState({});

  // Leave approval states
  const [actioningLeave, setActioningLeave] = useState(null);
  const [leaveRemarks, setLeaveRemarks] = useState('');

  // Selections for Gradebook
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [gradeRecords, setGradeRecords] = useState({});

  // EOD reports state and handler
  const [eodForm, setEodForm] = useState({ date: new Date().toISOString().split('T')[0], attendanceSummary: '', homeworkAssigned: '', remarks: '' });
  
  const handleSaveEodReport = async (e) => {
    e.preventDefault();
    if (!selectedClass) return;
    try {
      await addRow('eodReports', {
        date: eodForm.date,
        teacherName: user.name,
        teacherEmail: user.email,
        className: `${selectedClass.name} - ${selectedClass.section}`,
        attendanceSummary: eodForm.attendanceSummary,
        homeworkAssigned: eodForm.homeworkAssigned,
        remarks: eodForm.remarks
      });
      setSuccessMsg('EOD report submitted successfully!');
      setEodForm({ date: new Date().toISOString().split('T')[0], attendanceSummary: '', homeworkAssigned: '', remarks: '' });
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to submit EOD report: ' + err.message);
    }
  };

  // Filter EOD reports submitted by this teacher
  const myEodReports = eodReports ? eodReports.filter(r => r.teacherEmail && r.teacherEmail.toLowerCase() === user.email.toLowerCase()) : [];

  // Load classes managed by this teacher
  useEffect(() => {
    if (classes && user) {
      const filtered = classes.filter(c => c.teacher_email && c.teacher_email.toLowerCase() === user.email.toLowerCase());
      setTeacherClasses(filtered);
      if (filtered.length > 0 && !selectedClass) {
        setSelectedClass(filtered[0]);
      }
    }
  }, [classes, user]);

  // Load students and initialize attendance checklist when class changes
  useEffect(() => {
    if (selectedClass && students) {
      const classStudents = students.filter(s => s.classId === selectedClass.id);
      const initial = {};
      classStudents.forEach(s => {
        initial[s.id] = 'Present'; // Default to Present
      });
      setAttendanceRecords(initial);
    }
  }, [selectedClass, students]);

  // Load student grades when class, exam, or subject changes
  useEffect(() => {
    if (selectedClass && selectedExam && selectedSubject && examMarks) {
      const classStudents = students.filter(s => s.classId === selectedClass.id);
      const initial = {};
      classStudents.forEach(s => {
        const existing = examMarks.find(m => m.studentId === s.id && m.examId === selectedExam.id && m.subjectId === selectedSubject.id);
        initial[s.id] = existing ? existing.marksObtained : '';
      });
      setGradeRecords(initial);
    }
  }, [selectedClass, selectedExam, selectedSubject, examMarks, students]);

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    if (!selectedClass) return;
    try {
      const classStudents = students.filter(s => s.classId === selectedClass.id);
      await Promise.all(classStudents.map(s => {
        return addRow('attendance', {
          studentId: s.id,
          date: attendanceDate,
          status: attendanceRecords[s.id] || 'Present',
          remarks: ''
        });
      }));
      setSuccessMsg('Attendance marked successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to save attendance: ' + err.message);
    }
  };

  const handleApproveLeave = async (leaveId) => {
    try {
      await updateRow('leaveRequests', leaveId, {
        status: 'Approved',
        remarks: 'Approved on Web Console'
      });
      setSuccessMsg('Leave request approved!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to approve leave: ' + err.message);
    }
  };

  const handleRejectLeave = async (leaveId) => {
    try {
      await updateRow('leaveRequests', leaveId, {
        status: 'Rejected',
        remarks: 'Rejected on Web Console'
      });
      setSuccessMsg('Leave request rejected!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to reject leave: ' + err.message);
    }
  };

  const handleSaveGrades = async (e) => {
    e.preventDefault();
    if (!selectedClass || !selectedExam || !selectedSubject) return;
    try {
      const classStudents = students.filter(s => s.classId === selectedClass.id);
      await Promise.all(classStudents.map(s => {
        const marks = gradeRecords[s.id];
        if (marks === '') return Promise.resolve(); // Skip empty
        
        // Find existing mark
        const existing = examMarks.find(m => m.studentId === s.id && m.examId === selectedExam.id && m.subjectId === selectedSubject.id);
        const parsedMarks = Number(marks);
        const grade = parsedMarks >= 85 ? 'A' : parsedMarks >= 70 ? 'B' : parsedMarks >= 40 ? 'C' : 'F';

        if (existing) {
          return updateRow('examMarks', existing.id, {
            marksObtained: String(marks),
            grade: grade,
            status: 'Published'
          });
        } else {
          return addRow('examMarks', {
            examId: selectedExam.id,
            studentId: s.id,
            subjectId: selectedSubject.id,
            marksObtained: String(marks),
            grade: grade,
            status: 'Published'
          });
        }
      }));
      setSuccessMsg('Grades saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to save grades: ' + err.message);
    }
  };

  const classStudents = selectedClass ? students.filter(s => s.classId === selectedClass.id) : [];
  const classSubjects = selectedClass ? subjects.filter(s => s.classId === selectedClass.id) : [];
  const classExams = selectedClass ? exams.filter(e => e.classId === selectedClass.id) : [];

  // Scoped leave requests for this teacher's class
  const classLeaveRequests = selectedClass 
    ? leaveRequests.filter(l => {
        const s = students.find(stud => stud.id === l.studentId);
        return s && s.classId === selectedClass.id && l.status === 'Pending';
      })
    : [];

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* CLASS SELECTOR */}
      {selectedClass && (
        <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Active Class Section:</label>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {teacherClasses.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedClass(c)}
                className={`btn ${selectedClass.id === c.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '20px', padding: '0.5rem 1.25rem' }}
              >
                {c.name} - {c.section}
              </button>
            ))}
          </div>
        </div>
      )}

      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: '2rem' }}>
          <CheckCircle size={16} /> {successMsg}
        </div>
      )}

      {/* 1. HOME TAB */}
      {activeTab === 'dashboard' && selectedClass && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          
          {/* Class Summary Card */}
          <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
            <h4 style={{ fontWeight: '800', color: 'var(--primary)', marginBottom: '4px', fontSize: '1.25rem' }}>{selectedClass.name} ({selectedClass.section})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Room Allocation</span>
                <strong>{selectedClass.room || 'N/A'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Enrolled Pupils</span>
                <strong>{classStudents.length} Students</strong>
              </div>
            </div>
          </div>

          {/* Pending Leaves Panel */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ClipboardList size={20} style={{ color: 'var(--warning)' }} />
              Pending Leaves Approval Queue ({classLeaveRequests.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {classLeaveRequests.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No pending leave requests for this class.</p>
              ) : (
                classLeaveRequests.map(l => {
                  const s = students.find(stud => stud.id === l.studentId);
                  return (
                    <div key={l.id} style={{ padding: '1.25rem', borderRadius: '8px', background: '#f8fafc', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div>
                          <h4 style={{ margin: 0, fontWeight: '700' }}>{s ? s.name : 'Unknown Student'}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Date: {l.startDate} to {l.endDate}</span>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.5rem 0' }}>Reason: "{l.reason}"</p>
                      
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <button onClick={() => handleApproveLeave(l.id)} className="btn btn-primary btn-sm" style={{ background: 'var(--success)' }}>
                          Approve
                        </button>
                        <button onClick={() => handleRejectLeave(l.id)} className="btn btn-secondary btn-sm" style={{ background: 'rgba(239, 68, 68, 0.05)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.15)' }}>
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. ACADEMICS (GRADEBOOK) TAB */}
      {['academics', 'marks-entry'].includes(activeTab) && selectedClass && (
        <div className="animate-fade-in glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={20} style={{ color: 'var(--primary)' }} />
            Academic Gradebook Marks Entry Ledger
          </h3>

          {/* Dropdown selectors */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="form-group">
              <label className="form-label">Choose Examination</label>
              <select 
                className="input-field" 
                onChange={e => setSelectedExam(exams.find(ex => ex.id === e.target.value))}
              >
                <option value="">-- Choose Exam --</option>
                {classExams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Choose Subject</label>
              <select 
                className="input-field" 
                onChange={e => setSelectedSubject(subjects.find(s => s.id === e.target.value))}
              >
                <option value="">-- Choose Subject --</option>
                {classSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          {/* Grade List Form */}
          {selectedExam && selectedSubject ? (
            <form onSubmit={handleSaveGrades}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                {classStudents.map(s => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.75rem 1.25rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{s.name}</span>
                    <input 
                      type="number" 
                      className="input-field" 
                      style={{ width: '100px', textAlign: 'center' }} 
                      placeholder="Marks"
                      value={gradeRecords[s.id] || ''}
                      onChange={e => setGradeRecords({ ...gradeRecords, [s.id]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="btn btn-primary" style={{ display: 'block', width: '250px', margin: '0 auto', padding: '0.75rem' }}>
                Publish Exam Grades
              </button>
            </form>
          ) : (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>Select both an exam and a subject above to load the student grade entry sheet.</p>
          )}
        </div>
      )}

      {/* 3. ATTENDANCE TAB */}
      {['attendance', 'leaves'].includes(activeTab) && selectedClass && (
        <div className="animate-fade-in glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={20} style={{ color: 'var(--success)' }} />
            Mark Student Attendance
          </h3>

          <form onSubmit={handleSaveAttendance}>
            <div className="form-group" style={{ maxWidth: '300px', marginBottom: '2rem' }}>
              <label className="form-label">Attendance Date</label>
              <input 
                type="date" 
                required 
                className="input-field" 
                value={attendanceDate}
                onChange={e => setAttendanceDate(e.target.value)}
              />
            </div>

            {/* Attendance List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
              {classStudents.map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.75rem 1.25rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{s.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Roll Number: {s.rollNumber || s.rollNo}</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['Present', 'Absent', 'Late'].map(status => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => handleAttendanceChange(s.id, status)}
                        className={`btn btn-sm ${attendanceRecords[s.id] === status ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ borderRadius: '20px', padding: '0.4rem 1rem' }}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" className="btn btn-primary" style={{ display: 'block', width: '250px', margin: '0 auto', padding: '0.75rem' }}>
              Save Attendance Roster
            </button>
          </form>
        </div>
      )}

      {/* 4. PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="animate-fade-in glass-card" style={{ padding: '2.5rem', maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <User size={48} style={{ color: 'var(--primary)' }} />
            </div>
            <h3 style={{ margin: 0, fontWeight: '800', fontSize: '1.5rem' }}>{user?.name}</h3>
            <span className="badge badge-info" style={{ marginTop: '0.5rem' }}>Teacher Portal</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Linked Email</span>
              <strong>{user?.email}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Specialization</span>
              <strong>Class Mentor</strong>
            </div>
          </div>
        </div>
      )}

      {/* 5. EOD REPORTS TAB */}
      {activeTab === 'eod' && selectedClass && (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '2rem' }}>
          
          {/* EOD Submit Form */}
          <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} style={{ color: 'var(--primary)' }} />
              Submit End-of-Day Report
            </h3>
            <form onSubmit={handleSaveEodReport} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Selected Class Context</span>
                <div style={{ fontSize: '1rem', fontWeight: '700', marginTop: '0.25rem' }}>{selectedClass.name} - {selectedClass.section}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Report Date *</label>
                <input 
                  type="date" 
                  required 
                  className="input-field"
                  value={eodForm.date}
                  onChange={e => setEodForm({ ...eodForm, date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Attendance Summary *</label>
                <textarea 
                  required 
                  className="input-field"
                  rows="2"
                  placeholder="E.g. 28 Present, 2 Absent, 1 Late."
                  value={eodForm.attendanceSummary}
                  onChange={e => setEodForm({ ...eodForm, attendanceSummary: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Homework Assigned *</label>
                <textarea 
                  required 
                  className="input-field"
                  rows="2"
                  placeholder="E.g. Math exercises 1-5, Science chapter 3 reading."
                  value={eodForm.homeworkAssigned}
                  onChange={e => setEodForm({ ...eodForm, homeworkAssigned: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Lessons Covered & Remarks</label>
                <textarea 
                  className="input-field"
                  rows="2"
                  placeholder="E.g. Completed fractions chapter, reviewed algebra basics."
                  value={eodForm.remarks}
                  onChange={e => setEodForm({ ...eodForm, remarks: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}>
                Submit EOD Log
              </button>
            </form>
          </div>

          {/* EOD History Ledger */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem' }}>EOD Submissions History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
              {myEodReports.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No EOD reports submitted yet.</p>
              ) : (
                myEodReports.map(report => (
                  <div key={report.id} style={{ padding: '1.25rem', borderRadius: '8px', background: '#f8fafc', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: '800', color: 'var(--text-primary)' }}>{report.date}</span>
                      <span className="badge badge-info">{report.className}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                      <div><strong>Attendance:</strong> {report.attendanceSummary}</div>
                      <div><strong>Homework:</strong> {report.homeworkAssigned}</div>
                      {report.remarks && <div><strong>Remarks:</strong> {report.remarks}</div>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
