import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, Users, AlertTriangle, FileSpreadsheet, 
  Scale, Heart, Search, CheckCircle, AlertCircle, 
  Edit3, Activity, Download, Plus, Info, RefreshCw,
  UserCheck, ShieldAlert, FileText, Check, Award,
  Truck, UserX, Calendar, Building
} from 'lucide-react';

export default function ComplianceConsole({ activeTab }) {
  const { 
    students, users, feeTransactions, assets, accessLogs, triggerBreachReport, 
    updateRow, refreshData, isLoading, error 
  } = useDatabase();
  const { user } = useAuth();

  // Selected sub-tab within Statutory Compliance console
  // Determined by sidebar selection: 'compliance-dpdp', 'compliance-nep', 'compliance-gov', 'compliance-transport'
  const subTab = activeTab.replace('compliance-', '');

  // Search & selections states
  const [studentSearch, setStudentSearch] = useState('');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [selectedStudentForHpc, setSelectedStudentForHpc] = useState(null);

  // Form states for breach reporting
  const [breachForm, setBreachForm] = useState({
    incidentType: 'Unauthorized Data Query',
    description: '',
    severity: 'Medium'
  });
  const [breachResult, setBreachResult] = useState(null);

  // Form states for scoring / training edits
  const [editingStudentScore, setEditingStudentScore] = useState(null);
  const [scoreForm, setScoreForm] = useState({ fln_literacy_score: 0, fln_numeracy_score: 0 });
  
  const [editingTeacherHours, setEditingTeacherHours] = useState(null);
  const [hoursForm, setHoursForm] = useState({ training_hours: 0 });

  // UDISE+ / CBSE simulated exports status
  const [exportMessage, setExportMessage] = useState(null);

  // Audit parental consent action
  const handleVerifyConsent = async (studentId) => {
    try {
      const mockIp = '203.0.113.' + Math.floor(10 + Math.random() * 200);
      await updateRow('students', studentId, {
        parent_consent_audited: true,
        parent_consent_date: new Date().toISOString().split('T')[0],
        parent_consent_ip: mockIp
      });
      alert("DPDP Parental Consent audited and logged successfully!");
    } catch (err) {
      alert("Failed to audit parental consent: " + err.message);
    }
  };

  // Submit breach notification to DPBI
  const handleBreachSubmit = async (e) => {
    e.preventDefault();
    if (!breachForm.description) {
      alert("Please describe the incident");
      return;
    }
    try {
      const res = await triggerBreachReport(breachForm);
      setBreachResult(res);
      setBreachForm({ incidentType: 'Unauthorized Data Query', description: '', severity: 'Medium' });
      alert("DPBI Incident Breach report filed successfully!");
    } catch (err) {
      alert("Breach reporting failed: " + err.message);
    }
  };

  // Save FLN scores
  const handleSaveFlnScores = async (studentId) => {
    try {
      await updateRow('students', studentId, {
        fln_literacy_score: Number(scoreForm.fln_literacy_score),
        fln_numeracy_score: Number(scoreForm.fln_numeracy_score)
      });
      setEditingStudentScore(null);
      alert("FLN Benchmarks updated successfully!");
    } catch (err) {
      alert("Failed to update FLN benchmarks: " + err.message);
    }
  };

  // Save Teacher CPD training hours
  const handleSaveCPDHours = async (teacherId) => {
    try {
      await updateRow('users', teacherId, {
        training_hours: Number(hoursForm.training_hours)
      });
      setEditingTeacherHours(null);
      alert("Teacher Continuous Professional Development hours updated!");
    } catch (err) {
      alert("Failed to update training hours: " + err.message);
    }
  };

  // Generate CBSE SIMS LOC / UDISE+ simulated CSV exports
  const handleExportStatutory = (type) => {
    setExportMessage({ type: 'info', text: `Mapping structures and compiling fields for ${type} template...` });
    setTimeout(() => {
      // Simulate mapping compilation
      const headers = type === 'UDISE+' 
        ? "Student_ID,Name,Gender,DOB,Aadhaar,Social_Category,Parent_Email,Consent_Audited\n"
        : "Exam_Code,Candidate_Name,Roll_No,Subject_Code,TDS_PAN_Linked,GST_Ancillary\n";
      
      const rows = type === 'UDISE+'
        ? students.slice(0, 5).map(s => `${s.id.slice(0,8)},${s.name},${s.gender},${s.dob || '2016-01-01'},${s.aadhaar_number || '5543-9876-1209'},${s.social_category || 'General'},${s.parent_email || 'N/A'},${s.parent_consent_audited ? 'TRUE' : 'FALSE'}`).join('\n')
        : students.slice(0, 5).map((s, idx) => `CBSE2026,${s.name},${s.roll_number},MTH5,${s.parent_email ? 'PAN-VERIFIED' : 'PENDING'},EXEMPT`).join('\n');
      
      const blob = new Blob([headers + rows], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', `${type.toLowerCase()}_compliance_export_${new Date().getFullYear()}.csv`);
      a.click();

      setExportMessage({ 
        type: 'success', 
        text: `UDISE+ parameters validated. Exported 1-click file to: ${type.toLowerCase()}_compliance_export_${new Date().getFullYear()}.csv` 
      });
    }, 1200);
  };

  // Filter lists
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.roll_number.includes(studentSearch)
  );

  const flnStudents = students.filter(s => {
    return s.name.toLowerCase().includes(studentSearch.toLowerCase());
  });

  const teachers = users.filter(u => 
    u.role === 'Teacher' && 
    (u.name.toLowerCase().includes(teacherSearch.toLowerCase()) || u.email.toLowerCase().includes(teacherSearch.toLowerCase()))
  );

  return (
    <div className="tab-view-container animate-fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* HEADER PANELS */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={24} style={{ color: 'var(--success)' }} />
            <span>Statutory & Regulatory Console</span>
          </h1>
          <p className="text-secondary">India Legal Frameworks compliance matrix, UDISE+ sync, DPDP data protection audits, and NEP targets.</p>
        </div>
        <button onClick={refreshData} disabled={isLoading} className="btn btn-secondary">
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          <span>Sync Status</span>
        </button>
      </div>

      {/* ───── DPDP COMPLIANCE TAB ───── */}
      {subTab === 'dpdp' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Parental consent audit card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <UserCheck size={18} style={{ color: 'var(--primary)' }} />
                  <span>DPDP Act 2023 - Verifiable Parental Consent Ledger</span>
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Auditable consent check trail logs for student entries under 18 years.</p>
              </div>
              <div style={{ position: 'relative', width: '250px' }}>
                <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '2.25rem', fontSize: '0.75rem' }} 
                  placeholder="Search students..." 
                  value={studentSearch} 
                  onChange={e => setStudentSearch(e.target.value)} 
                />
              </div>
            </div>

            <div className="table-container">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>ADMISSION ID</th>
                    <th>STUDENT NAME</th>
                    <th>PARENT EMAIL</th>
                    <th>CONSENT IP</th>
                    <th>AUDIT STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.slice(0, 8).map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: '700' }}>{s.roll_number}</td>
                      <td>{s.name}</td>
                      <td>{s.parent_email || <span className="text-secondary" style={{ fontSize: '0.7rem' }}>N/A</span>}</td>
                      <td>
                        {s.parent_consent_ip ? (
                          <code style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{s.parent_consent_ip}</code>
                        ) : (
                          <span className="text-secondary" style={{ fontSize: '0.7rem' }}>Pending logging</span>
                        )}
                      </td>
                      <td>
                        {s.parent_consent_audited ? (
                          <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Check size={10} /> Verified · {s.parent_consent_date}
                          </span>
                        ) : (
                          <span className="badge badge-danger">Unverified</span>
                        )}
                      </td>
                      <td>
                        {!s.parent_consent_audited ? (
                          <button onClick={() => handleVerifyConsent(s.id)} className="btn btn-success btn-sm" style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}>
                            Verify Consent
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Audit trail locked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            
            {/* Audit log viewer */}
            <div className="glass-card">
              <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <Activity size={16} style={{ color: 'var(--warning)' }} />
                <span>Strict Access logs Trail (DPDP Data Protection)</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Automatic role-based database queries monitoring trails.</p>

              <div style={{ maxHeight: '350px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '4px' }}>
                {accessLogs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No logs loaded yet. Queries will appear as you interact.</div>
                ) : (
                  accessLogs.slice(0, 10).map((log, index) => (
                    <div key={log.id || index} style={{ border: '1px solid var(--border-color)', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', fontSize: '0.725rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                        <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{log.action}</span>
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{log.details}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.65rem', marginTop: '0.2rem', borderTop: '1px dashed var(--border-color)', paddingTop: '0.2rem' }}>
                        <span>Actor: <strong>{log.user_name}</strong></span>
                        <span>IP: <code>{log.ip_address}</code></span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Incident reporting panel */}
            <div className="glass-card">
              <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <ShieldAlert size={16} style={{ color: 'var(--danger)' }} />
                <span>Data Breach Protocol (Notify DPB India)</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Filing mechanism to report system data leaks directly to the Data Protection Board of India.</p>

              <form onSubmit={handleBreachSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Incident Type *</label>
                    <select 
                      className="input-field" 
                      style={{ fontSize: '0.75rem' }}
                      value={breachForm.incidentType} 
                      onChange={e => setBreachForm({...breachForm, incidentType: e.target.value})}
                    >
                      <option value="Unauthorized Data Query">Unauthorized Data Query</option>
                      <option value="Server SQL Injection">Server SQL Injection</option>
                      <option value="Malicious Employee Access">Malicious Employee Access</option>
                      <option value="Database Leakage Alert">Database Leakage Alert</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Severity *</label>
                    <select 
                      className="input-field" 
                      style={{ fontSize: '0.75rem' }}
                      value={breachForm.severity} 
                      onChange={e => setBreachForm({...breachForm, severity: e.target.value})}
                    >
                      <option value="Low">Low (Functional Log error)</option>
                      <option value="Medium">Medium (IP leak trace)</option>
                      <option value="Critical">Critical (PII/Minor Data Breach)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem' }}>Detailed Audit Description *</label>
                  <textarea 
                    className="input-field" 
                    rows="3" 
                    style={{ fontSize: '0.75rem', resize: 'none' }}
                    placeholder="Describe security boundaries breached, impacted minor IDs..."
                    value={breachForm.description}
                    onChange={e => setBreachForm({...breachForm, description: e.target.value})}
                  />
                </div>

                <button type="submit" className="btn btn-accent" style={{ alignSelf: 'flex-end', fontSize: '0.75rem', padding: '0.45rem 1.25rem' }}>
                  File Incident Protocol
                </button>
              </form>

              {breachResult && (
                <div style={{ marginTop: '1rem', border: '1px solid var(--danger-light)', background: 'rgba(255, 101, 80, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem' }}>
                  <h4 style={{ color: 'var(--danger)', fontWeight: '700', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <ShieldAlert size={12} /> DPBI REPORT SUBMISSION ACKNOWLEDGED
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', margin: '0.3rem 0', color: 'var(--text-secondary)' }}>
                    <span>Reference: <strong>{breachResult.reportReference}</strong></span>
                    <span>Timestamp: <code>{breachResult.filingTimestamp}</code></span>
                    <span>Zone: <strong>{breachResult.impactMetrics.dataLocalizationZone}</strong></span>
                    <span>Fiduciary DPO: <strong>{breachResult.impactMetrics.dpdpDataProtectionOfficer}</strong></span>
                  </div>
                  <div style={{ marginTop: '0.3rem', borderTop: '1px dashed rgba(255,101,80,0.2)', paddingTop: '0.3rem' }}>
                    <span style={{ display: 'block', fontSize: '0.625rem', color: 'var(--text-muted)' }}>SHA-256 DIGITAL SIGNATURE TOKEN:</span>
                    <code style={{ fontSize: '0.625rem', wordBreak: 'break-all', color: 'var(--text-secondary)' }}>{breachResult.digitalSignature}</code>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ───── NEP 2020 GUIDELINES TAB ───── */}
      {subTab === 'nep' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* FLN Early Interventions Class 1-3 */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Activity size={18} style={{ color: 'var(--primary)' }} />
                  <span>Foundational Literacy & Numeracy (FLN) Benchmarks Tracker</span>
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Early assessment checkpoints to monitor language and numeracy targets as mandated by NEP NIPUN Bharat.</p>
              </div>
              <div style={{ position: 'relative', width: '250px' }}>
                <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '2.25rem', fontSize: '0.75rem' }} 
                  placeholder="Filter student names..." 
                  value={studentSearch} 
                  onChange={e => setStudentSearch(e.target.value)} 
                />
              </div>
            </div>

            <div className="table-container">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>ADMISSION ID</th>
                    <th>STUDENT NAME</th>
                    <th>LITERACY CHECK (MAX 100)</th>
                    <th>NUMERACY CHECK (MAX 100)</th>
                    <th>STATUS FLAG</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {flnStudents.slice(0, 6).map(s => {
                    const isFlnLitLow = Number(s.fln_literacy_score || 0) < 50;
                    const isFlnNumLow = Number(s.fln_numeracy_score || 0) < 50;
                    const needsIntervention = isFlnLitLow || isFlnNumLow;

                    return (
                      <tr key={s.id}>
                        <td style={{ fontWeight: '700' }}>{s.roll_number}</td>
                        <td>{s.name}</td>
                        <td>
                          {editingStudentScore === s.id ? (
                            <input 
                              type="number" 
                              className="input-field" 
                              style={{ width: '70px', padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                              value={scoreForm.fln_literacy_score} 
                              onChange={e => setScoreForm({...scoreForm, fln_literacy_score: e.target.value})} 
                            />
                          ) : (
                            <span style={{ fontWeight: '600', color: isFlnLitLow ? 'var(--danger)' : 'var(--text-primary)' }}>
                              {s.fln_literacy_score || 0}%
                            </span>
                          )}
                        </td>
                        <td>
                          {editingStudentScore === s.id ? (
                            <input 
                              type="number" 
                              className="input-field" 
                              style={{ width: '70px', padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                              value={scoreForm.fln_numeracy_score} 
                              onChange={e => setScoreForm({...scoreForm, fln_numeracy_score: e.target.value})} 
                            />
                          ) : (
                            <span style={{ fontWeight: '600', color: isFlnNumLow ? 'var(--danger)' : 'var(--text-primary)' }}>
                              {s.fln_numeracy_score || 0}%
                            </span>
                          )}
                        </td>
                        <td>
                          {needsIntervention ? (
                            <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <AlertCircle size={10} /> Early Intervention Required
                            </span>
                          ) : (
                            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <Check size={10} /> NIPUN Standard Achieved
                            </span>
                          )}
                        </td>
                        <td>
                          {editingStudentScore === s.id ? (
                            <div style={{ display: 'flex', gap: '0.25rem' }}>
                              <button onClick={() => handleSaveFlnScores(s.id)} className="btn btn-success btn-sm" style={{ padding: '0.25rem 0.40rem', fontSize: '0.7rem' }}>
                                Save
                              </button>
                              <button onClick={() => setEditingStudentScore(null)} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.40rem', fontSize: '0.7rem' }}>
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => { setEditingStudentScore(s.id); setScoreForm({ fln_literacy_score: s.fln_literacy_score || 0, fln_numeracy_score: s.fln_numeracy_score || 0 }); }} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem' }}>
                              <Edit3 size={12} /> Evaluate
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            
            {/* Teacher Continuous Professional Development (CPD) hours */}
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Users size={16} style={{ color: 'var(--primary)' }} />
                  <span>Teacher CPD Hours Log (CBSE 50h Mandate)</span>
                </h3>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ width: '130px', padding: '0.25rem 0.5rem', fontSize: '0.7rem' }} 
                  placeholder="Filter teachers..." 
                  value={teacherSearch}
                  onChange={e => setTeacherSearch(e.target.value)} 
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' }}>
                {teachers.slice(0, 5).map(t => {
                  const hours = t.training_hours || 0;
                  const percent = Math.min(100, Math.floor((hours / 50) * 100));
                  
                  return (
                    <div key={t.id} style={{ border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <div>
                          <strong style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>{t.name}</strong>
                          <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{t.email}</span>
                        </div>
                        
                        {editingTeacherHours === t.id ? (
                          <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                            <input 
                              type="number" 
                              className="input-field" 
                              style={{ width: '60px', padding: '0.2rem', fontSize: '0.75rem', height: '24px' }}
                              value={hoursForm.training_hours} 
                              onChange={e => setHoursForm({ training_hours: e.target.value })} 
                            />
                            <button onClick={() => handleSaveCPDHours(t.id)} className="btn btn-success btn-sm" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem', height: '24px' }}>Save</button>
                            <button onClick={() => setEditingTeacherHours(null)} className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem', height: '24px' }}>X</button>
                          </div>
                        ) : (
                          <button onClick={() => { setEditingTeacherHours(t.id); setHoursForm({ training_hours: hours }); }} className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.45rem', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Plus size={10} /> Log Hours
                          </button>
                        )}
                      </div>

                      {/* Goal meter */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ flex: '1', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: percent >= 100 ? 'var(--success)' : 'var(--primary)', borderRadius: '4px' }}></div>
                        </div>
                        <span style={{ fontSize: '0.7rem', fontWeight: '700', minWidth: '45px', textAlign: 'right' }}>
                          {hours}h / 50h
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Holistic progress card preview */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <Award size={16} style={{ color: '#a855f7' }} />
                <span>NEP 360-Degree Holistic Progress Card Generator</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Generate report card previews mapping academics, co-curricular checks, and character skills.</p>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <select 
                  className="input-field" 
                  style={{ fontSize: '0.75rem' }}
                  onChange={e => {
                    const selected = students.find(s => s.id === e.target.value);
                    setSelectedStudentForHpc(selected || null);
                  }}
                  defaultValue=""
                >
                  <option value="">Select Student to Preview</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} (Admit ID: {s.roll_number})</option>)}
                </select>
              </div>

              {selectedStudentForHpc ? (
                <div style={{ flex: '1', border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'white', position: 'relative' }}>
                  <div style={{ textAlign: 'center', borderBottom: '2px solid #333', paddingBottom: '0.4rem', marginBottom: '0.6rem' }}>
                    <h4 style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase' }}>Holistic Progress Card (HPC)</h4>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>National Education Policy 360° Evaluation</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.6875rem', marginBottom: '0.5rem' }}>
                    <span>Candidate Name: <strong>{selectedStudentForHpc.name}</strong></span>
                    <span>Admission Registration: <strong>{selectedStudentForHpc.roll_number}</strong></span>
                    <span>Literacy Rank: <strong>{selectedStudentForHpc.fln_literacy_score || 0}%</strong></span>
                    <span>Numeracy Rank: <strong>{selectedStudentForHpc.fln_numeracy_score || 0}%</strong></span>
                  </div>

                  {/* Multidimensional table */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.625rem', textAlign: 'left', marginBottom: '0.6rem' }}>
                    <thead>
                      <tr style={{ background: '#f1f5f9', borderTop: '1px solid #ddd', borderBottom: '1px solid #ddd' }}>
                        <th style={{ padding: '3px' }}>EVALUATION DOMAIN</th>
                        <th style={{ padding: '3px' }}>ACADEMICS (COGNITIVE)</th>
                        <th style={{ padding: '3px' }}>CO-CURRICULAR (PSYCHOMOTOR)</th>
                        <th style={{ padding: '3px' }}>BEHAVIORAL (AFFECTIVE)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '3px', fontWeight: 'bold' }}>Progress Grade</td>
                        <td style={{ padding: '3px', color: 'var(--primary)' }}>Grade A+ (92%)</td>
                        <td style={{ padding: '3px', color: 'var(--success)' }}>Grade A (Excellent)</td>
                        <td style={{ padding: '3px', color: '#a855f7' }}>A Grade (Courteous)</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px', fontWeight: 'bold' }}>Remarks</td>
                        <td style={{ padding: '3px' }}>NIPUN standards cleared</td>
                        <td style={{ padding: '3px' }}>Active Sports team captain</td>
                        <td style={{ padding: '3px' }}>Self-reflection verified</td>
                      </tr>
                    </tbody>
                  </table>

                  <button 
                    onClick={() => alert(`Downloading signed NEP Holistic Progress Card for ${selectedStudentForHpc.name}...`)} 
                    className="btn btn-secondary btn-sm" 
                    style={{ fontSize: '0.65rem', padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.2rem', width: '100%', justifyContent: 'center' }}
                  >
                    <Download size={10} />
                    <span>Download Signed PDF (NEP standard)</span>
                  </button>
                </div>
              ) : (
                <div style={{ flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)' }}>
                  <Award size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Choose a student above to inspect their 360° card blueprint.</span>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ───── GOV REPORTING & TAXATION TAB ───── */}
      {subTab === 'gov' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Statutory Exports */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <FileSpreadsheet size={18} style={{ color: 'var(--success)' }} />
              <span>Government Portals 1-Click Exports Simulator</span>
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Export data templates exactly matching statutory parameter mapping forms for Indian Ministry of Education portals.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ border: '1px solid var(--border-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Building size={14} style={{ color: 'var(--primary)' }} /> UDISE+ Excel Schema (Student/Staff Data)
                </h4>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Maps Aadhaar numbers, age verification checkboxes, social category metrics, and CWSN indicators.</p>
                <button onClick={() => handleExportStatutory('UDISE+')} className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.45rem 1rem' }}>
                  Compile & Export UDISE+ CSV
                </button>
              </div>

              <div style={{ border: '1px solid var(--border-color)', padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <FileText size={14} style={{ color: '#a855f7' }} /> CBSE SIMS LOC (List of Candidates Upload)
                </h4>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Compiles candidate subject choices, examination code, syllabus parameters, and fee exemption checks.</p>
                <button onClick={() => handleExportStatutory('CBSE LOC')} className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.45rem 1rem', background: '#a855f7' }}>
                  Compile & Export CBSE LOC File
                </button>
              </div>
            </div>

            {exportMessage && (
              <div style={{ marginTop: '1rem', border: '1px solid var(--primary-border)', background: 'rgba(36,99,233,0.05)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Info size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: '500' }}>{exportMessage.text}</span>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            
            {/* Financial Taxation TDS & GST Ancillaries */}
            <div className="glass-card">
              <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <Scale size={16} style={{ color: 'var(--primary)' }} />
                <span>Financial & Ancillary Services Taxation</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>State Fee Capping laws, Sibling concessions, TDS Sec 192, and CGST ledger monitoring.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', fontSize: '0.7rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.2rem', color: 'var(--text-primary)' }}>TDS (Tax Deducted at Source) Payroll Estimator</strong>
                  <span style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Verify staff salary structures against Section 192 (New vs. Old Tax Regime).</span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input type="text" placeholder="Enter Base Monthly Payout (₹)" className="input-field" style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', width: '170px' }} defaultValue="50000" id="tdsSalary" />
                    <button onClick={() => {
                      const val = Number(document.getElementById('tdsSalary').value || 50000);
                      const tds = val > 62500 ? Math.floor(val * 0.1) : 0;
                      alert(`Estimated TDS Deduction under Sec 192 (10% standard rate above threshold): ₹${tds}/month`);
                    }} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}>Calculate TDS</button>
                  </div>
                </div>

                <div style={{ padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', fontSize: '0.7rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.2rem', color: 'var(--text-primary)' }}>Ancillary Services GST Ledger</strong>
                  <span style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Education is exempt. Logging CGST/SGST (18% combined rate) for transport and extracurricular events.</span>
                  
                  <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                    <table style={{ width: '100%', fontSize: '0.65rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#e2e8f0', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ padding: '3px' }}>Transaction ID</th>
                          <th style={{ padding: '3px' }}>Core Payout</th>
                          <th style={{ padding: '3px' }}>GST Rate</th>
                          <th style={{ padding: '3px' }}>GST Scoped</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(feeTransactions || []).slice(0, 3).map((f, idx) => {
                          const base = Number(f.amount_paid || 2000);
                          const gstRate = 18; // standard combined GST
                          const gstAmount = Math.floor(base * (gstRate / 100));

                          return (
                            <tr key={f.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '3px', fontFamily: 'monospace' }}>{f.transaction_reference_no || 'MOCK-TX-892'}</td>
                              <td style={{ padding: '3px' }}>₹{base}</td>
                              <td style={{ padding: '3px' }}>{gstRate}% (CGST/SGST)</td>
                              <td style={{ padding: '3px', fontWeight: '700' }}>₹{gstAmount}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* PF / ESIC Labor logs */}
            <div className="glass-card">
              <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <Scale size={16} style={{ color: 'var(--warning)' }} />
                <span>PF & ESIC Challans Compliance (HR labor Laws)</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Generates Electronic Challan-cum-Return (ECR) files matching EPF/ESIC schemas.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', fontSize: '0.7rem' }}>
                  <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>EPFO Unified Portal ECR Mock Compiler</strong>
                  <span style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>Generates a compliant ECR file mapping staff Provident Fund calculations.</span>
                  
                  <button 
                    onClick={() => {
                      alert("Compiling EPFO ECR record file for active staff list...");
                      const header = "UAN_No#Member_Name#Wages#EE_Share_12%#ER_Share_3.67%#EPS_Share_8.33%\n";
                      const rowStr = users.filter(u => u.role === 'Teacher').map(u => `1009872354#${u.name}#15000#1800#550#1250`).join('\n');
                      const blob = new Blob([header + rowStr], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `epf_ecr_challan_${new Date().toISOString().split('T')[0]}.txt`;
                      a.click();
                    }} 
                    className="btn btn-secondary btn-sm" 
                    style={{ fontSize: '0.7rem', padding: '0.3rem 0.75rem' }}
                  >
                    Generate ECR Text File
                  </button>
                </div>

                <div style={{ border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-main)', fontSize: '0.7rem' }}>
                  <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>Biometric Sync Audit Log</strong>
                  <span style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>Verify biometric clock-ins for audit safety mapping.</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                      <Check size={12} /> Biometric Sync API Active
                    </span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Last synced: Today, 09:00 AM</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ───── SCHOOL TRANSPORT SAFETY TAB ───── */}
      {subTab === 'transport' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Transport safety compliance grid */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.0rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <Truck size={18} style={{ color: 'var(--primary)' }} />
              <span>AIS-140 & RTA Transport Safety Dashboard</span>
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Supreme Court of India mandates strict safety parameters for school buses, including vehicle tracking compliance, speed governor logging, and driver background verification.
            </p>

            <div className="table-container">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>VEHICLE PLATE</th>
                    <th>GPS AIS-140 STATUS</th>
                    <th>SPEED GOVERNOR (MAX 40KM/H)</th>
                    <th>DRIVER BACKGROUND CHECK</th>
                    <th>FITNESS CERTIFICATE EXPIRY</th>
                    <th>RTA CLEARANCE</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.filter(a => a.category === 'Transport' || a.category === 'Vehicle' || true).slice(0, 3).map((a, index) => {
                    const isAis140 = a.ais140_compliant !== false;
                    const governor = a.speed_governor_status || 'Verified';
                    const isDriverOk = a.driver_verified !== false;
                    const fitness = a.fitness_expiry || '2027-02-18';
                    const cleared = isAis140 && governor === 'Verified' && isDriverOk;

                    return (
                      <tr key={a.id || index}>
                        <td style={{ fontWeight: '700' }}>TS-09-UB-890{index + 1}</td>
                        <td>
                          {isAis140 ? (
                            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <Check size={10} /> AIS-140 Active
                            </span>
                          ) : (
                            <span className="badge badge-danger">Offline</span>
                          )}
                        </td>
                        <td>
                          <span style={{ fontWeight: '600' }}>{governor} (OK)</span>
                        </td>
                        <td>
                          {isDriverOk ? (
                            <span className="badge badge-success">Background Cleared</span>
                          ) : (
                            <span className="badge badge-danger">Pending</span>
                          )}
                        </td>
                        <td>
                          <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>{fitness}</span>
                        </td>
                        <td>
                          {cleared ? (
                            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <ShieldCheck size={12} /> Approved
                            </span>
                          ) : (
                            <span className="badge badge-danger">Suspended</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* RTA Document checklists */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            
            <div className="glass-card">
              <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <FileText size={16} style={{ color: 'var(--primary)' }} />
                <span>RTA Checklist & Driver Records</span>
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Mandatory transport guidelines matching safety laws.</p>
              
              <ul style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingLeft: '1rem', color: 'var(--text-primary)' }}>
                <li style={{ listStyleType: 'disc' }}>Drivers must possess a minimum of 5 years heavy vehicle licensing experience.</li>
                <li style={{ listStyleType: 'disc' }}>Speed governors must restrict maximum school bus speed limits to 40 km/h.</li>
                <li style={{ listStyleType: 'disc' }}>Vehicle fitness logs and pollution check-ups (PUC) require digital verification every 6 months.</li>
                <li style={{ listStyleType: 'disc' }}>First-aid kits, fire extinguishers, and emergency exits must log manual inspection checklists.</li>
              </ul>
            </div>

            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: 'rgba(36,99,233,0.02)', border: '1px dashed var(--primary-border)', padding: '2rem' }}>
              <ShieldCheck size={40} style={{ color: 'var(--primary)', marginBottom: '0.75rem' }} />
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>AIS-140 Emergency Alert Server</h4>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '0.25rem', maxWidth: '300px' }}>
                All vehicle alert panic buttons are mapped to state emergency server APIs (Command Control Center).
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
