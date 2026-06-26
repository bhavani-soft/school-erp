import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const DatabaseContext = createContext(null);

export const DatabaseProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Schools state - starts from localStorage cache (set by login flow)
  const [schools, setSchools] = useState([]);
  const [activeSchoolId, setActiveSchoolId] = useState(() => {
    const token = localStorage.getItem("school_erp_token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        if (decoded.role === 'super_admin' || decoded.role === 'SuperAdmin') {
          const cached = localStorage.getItem("active_school_id");
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (cached && (cached === 'ALL' || uuidRegex.test(cached))) {
            return cached;
          }
          return 'ALL';
        }
        // For school-scoped users, use their schoolId from the JWT
        if (decoded.schoolId) {
          localStorage.setItem("active_school_id", decoded.schoolId);
          return decoded.schoolId;
        }
      } catch (e) {}
    }
    const cached = localStorage.getItem("active_school_id");
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (cached && uuidRegex.test(cached)) {
      return cached;
    }
    // No valid school ID — wait for login
    return null;
  });


  // School profile custom settings
  const [schoolName, setSchoolName] = useState("School ERP");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [schoolLogo, setSchoolLogo] = useState("");
  const [enabledServices, setEnabledServices] = useState([]);

  // Core database tables
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [activities, setActivities] = useState([]);
  const [homework, setHomework] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [feeCategories, setFeeCategories] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);
  const [feeConcessions, setFeeConcessions] = useState([]);
  const [lateFeePolicies, setLateFeePolicies] = useState([]);
  const [studentFeeAllocations, setStudentFeeAllocations] = useState([]);
  const [feeTransactions, setFeeTransactions] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [payroll, setPayroll] = useState([]);
  
  // Expanded modules tables
  const [assets, setAssets] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [inventoryLogs, setInventoryLogs] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [examMarks, setExamMarks] = useState([]);
  const [hallTickets, setHallTickets] = useState([]);
  const [discipline, setDiscipline] = useState([]);
  const [notices, setNotices] = useState([]);
  const [ptaSlots, setPtaSlots] = useState([]);
  const [accessLogs, setAccessLogs] = useState([]);
  const [books, setBooks] = useState([]);
  const [bookRequests, setBookRequests] = useState([]);
  const [timeTables, setTimeTables] = useState([]);
  const [eodReports, setEodReports] = useState([]);

  // SuperAdmin states
  const [superAdminStats, setSuperAdminStats] = useState(null);
  const [superAdminTickets, setSuperAdminTickets] = useState([]);
  const [superAdminSecurityLogs, setSuperAdminSecurityLogs] = useState([]);
  const [superAdminAnnouncements, setSuperAdminAnnouncements] = useState([]);

  // Fetch public school configuration (branding only)
  const loadPublicConfig = async (schoolId) => {
    if (!schoolId) return;
    try {
      const res = await api.get(`/schools/public/${schoolId}`);
      if (res.data.status === 'success') {
        const s = res.data.school;
        setSchoolName(s.name);
        setSchoolAddress(s.address);
        setSchoolLogo(s.logo || "");
        setEnabledServices(s.services || []);
      }
    } catch (err) {
      console.error("Failed to load public school config:", err);
    }
  };

  // Fetch all data for active school
  const loadData = async (schoolId = activeSchoolId) => {
    if (!schoolId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get(`/data/${schoolId}`);
      if (res.data.status === "success") {
        const d = res.data.data;
        const s = res.data.school;

        setSchoolName(s.name);
        setSchoolAddress(s.address);
        setSchoolLogo(s.logo || "");
        setEnabledServices(s.services || []);

        setUsers(d.Users || []);
        setStudents(d.Students || []);
        setClasses(d.Classes || []);
        setAttendance(d.Attendance || []);
        setActivities(d.Activities || []);
        setHomework(d.Homework || []);
        setSubmissions(d.HomeworkSubmissions || []);
        setFeeCategories(d.FeeCategories || []);
        setFeeStructures(d.FeeStructures || []);
        setFeeConcessions(d.FeeConcessions || []);
        setLateFeePolicies(d.LateFeePolicies || []);
        setStudentFeeAllocations(d.StudentFeeAllocations || []);
        setFeeTransactions(d.FeeTransactions || []);
        setLeaveRequests(d.LeaveRequests || []);
        setPayroll(d.Payroll || []);
        setEodReports(d.EodReports || []);
        
        setAssets(d.Assets || []);
        setMaintenance(d.Maintenance || []);
        setInventory(d.Inventory || []);
        setInventoryLogs(d.InventoryLogs || []);
        setSubjects(d.Subjects || []);
        setExams(d.Exams || []);
        setExamMarks(d.ExamMarks || []);
        setHallTickets(d.HallTickets || []);
        setDiscipline(d.Discipline || []);
        setNotices(d.NoticeBoard || []);
        setPtaSlots(d.PTASlots || []);
        setAccessLogs(d.AccessLogs || []);
        setBooks(d.Books || []);
        setBookRequests(d.BookRequests || []);
        setTimeTables(d.TimeTables || []);
      } else {
        throw new Error(res.data.message || "Failed to fetch spreadsheet data");
      }
    } catch (err) {
      console.error("Database load error:", err);
      if (err.response?.status === 404) {
        setUsers([]);
        setStudents([]);
        setClasses([]);
        setAttendance([]);
        setActivities([]);
        setHomework([]);
        setSubmissions([]);
        setFeeCategories([]);
        setFeeStructures([]);
        setFeeConcessions([]);
        setLateFeePolicies([]);
        setStudentFeeAllocations([]);
        setFeeTransactions([]);
        setLeaveRequests([]);
        setPayroll([]);
        setEodReports([]);
        
        setAssets([]);
        setMaintenance([]);
        setInventory([]);
        setInventoryLogs([]);
        setSubjects([]);
        setExams([]);
        setExamMarks([]);
        setHallTickets([]);
        setDiscipline([]);
        setNotices([]);
        setPtaSlots([]);
        setAccessLogs([]);
        setBooks([]);
        setBookRequests([]);
        setTimeTables([]);
        
        setError(null);
      } else {
        setError("Could not retrieve tables from PostgreSQL server. Ensure server is active.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ─── SUPERADMIN CONTROLLER FUNCTIONS ───

  const fetchSuperAdminStats = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/superadmin/dashboard');
      if (res.data.status === 'success') {
        setSuperAdminStats(res.data.stats);
        if (res.data.stats.recentTickets) {
          setSuperAdminTickets(res.data.stats.recentTickets);
        }
      }
    } catch (err) {
      console.error("Failed to fetch SuperAdmin stats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSuperAdminSchools = async () => {
    try {
      const res = await api.get('/superadmin/schools');
      if (res.data.status === 'success') {
        setSchools(res.data.schools || []);
      }
    } catch (err) {
      console.error("Failed to fetch SuperAdmin schools:", err);
    }
  };

  const fetchSchools = async () => {
    const token = localStorage.getItem("school_erp_token");
    if (!token) return;
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      if (decoded.role === 'SuperAdmin') {
        await fetchSuperAdminSchools();
      }
    } catch (err) {
      console.error("Failed to fetch schools:", err);
    }
  };

  const fetchSuperAdminTickets = async () => {
    try {
      const res = await api.get('/superadmin/tickets');
      if (res.data.status === 'success') {
        setSuperAdminTickets(res.data.tickets || []);
      }
    } catch (err) {
      console.error("Failed to fetch SuperAdmin tickets:", err);
    }
  };

  const resolveTicket = async (ticketId, status = 'Resolved') => {
    try {
      const res = await api.put(`/superadmin/tickets/${ticketId}/status`, { status });
      if (res.data.status === 'success') {
        await fetchSuperAdminTickets();
        await fetchSuperAdminStats();
        return true;
      }
    } catch (err) {
      console.error("Failed to resolve ticket:", err);
      throw err;
    }
  };

  const submitSupportTicket = async (ticketData) => {
    try {
      const res = await api.post('/superadmin/tickets', ticketData);
      return res.data.status === 'success';
    } catch (err) {
      console.error("Failed to submit ticket:", err);
      throw err;
    }
  };

  const fetchSuperAdminAnnouncements = async () => {
    try {
      const res = await api.get('/superadmin/announcements');
      if (res.data.status === 'success') {
        setSuperAdminAnnouncements(res.data.announcements || []);
      }
    } catch (err) {
      console.error("Failed to fetch announcements:", err);
    }
  };

  const addAnnouncement = async (announcementData) => {
    try {
      const res = await api.post('/superadmin/announcements', announcementData);
      if (res.data.status === 'success') {
        await fetchSuperAdminAnnouncements();
        return true;
      }
    } catch (err) {
      console.error("Failed to add announcement:", err);
      throw err;
    }
  };

  const fetchSuperAdminSecurityLogs = async () => {
    try {
      const res = await api.get('/superadmin/security-logs');
      if (res.data.status === 'success') {
        setSuperAdminSecurityLogs(res.data.logs || []);
      }
    } catch (err) {
      console.error("Failed to fetch security logs:", err);
    }
  };

  const updateSchoolSubscription = async (schoolId, subscriptionData) => {
    try {
      const res = await api.put(`/superadmin/schools/${schoolId}/status`, subscriptionData);
      if (res.data.status === 'success') {
        await fetchSuperAdminSchools();
        await fetchSuperAdminStats();
        return true;
      }
    } catch (err) {
      console.error("Failed to update school subscription:", err);
      throw err;
    }
  };

  // Initial load
  useEffect(() => {
    if (activeSchoolId) {
      const token = localStorage.getItem("school_erp_token");
      if (token) {
        loadData(activeSchoolId);
        try {
          const decoded = JSON.parse(atob(token.split('.')[1]));
          if (decoded.role === 'SuperAdmin') {
            fetchSchools();
            fetchSuperAdminStats();
            fetchSuperAdminTickets();
            fetchSuperAdminAnnouncements();
            fetchSuperAdminSecurityLogs();
          }
        } catch (e) {}
      } else {
        loadPublicConfig(activeSchoolId);
      }
    }
  }, []);

  useEffect(() => {
    if (activeSchoolId) {
      localStorage.setItem("active_school_id", activeSchoolId);
      const token = localStorage.getItem("school_erp_token");
      if (token) {
        loadData(activeSchoolId);
        try {
          const decoded = JSON.parse(atob(token.split('.')[1]));
          if (decoded.role === 'SuperAdmin') {
            fetchSchools();
            fetchSuperAdminStats();
          }
        } catch (e) {}
      } else {
        loadPublicConfig(activeSchoolId);
      }
    }
  }, [activeSchoolId]);

  // Switch context helper
  const changeActiveSchoolContext = (schoolId) => {
    setActiveSchoolId(schoolId);
  };

  // Add School
  const addSchool = async (schoolData) => {
    setIsLoading(true);
    try {
      const res = await api.post('/schools/add', schoolData);
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await fetchSchools();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Update School Services
  const updateSchoolServices = async (schoolId, services) => {
    setIsLoading(true);
    try {
      const res = await api.put(`/schools/${schoolId}/services`, { services });
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await fetchSchools();
      if (schoolId === activeSchoolId) {
        await loadData(activeSchoolId);
      }
      return true;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Delete School
  const deleteSchool = async (schoolId) => {
    setIsLoading(true);
    try {
      const res = await api.delete(`/schools/${schoolId}`);
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await fetchSchools();
      if (schoolId === activeSchoolId) {
        setActiveSchoolId('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
      }
      return true;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Update School profile settings
  const updateSchoolSettings = async (name, address, logo) => {
    setIsLoading(true);
    try {
      const res = await api.put(`/schools/${activeSchoolId}/profile`, { name, address, logo });
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await fetchSchools();
      await loadData(activeSchoolId);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Insert Row Handler
  const addRow = async (sheetName, data) => {
    setIsLoading(true);
    try {
      const res = await api.post('/add-row', { table: sheetName, row: data });
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Update Row Handler
  const updateRow = async (sheetName, id, updatedData) => {
    setIsLoading(true);
    try {
      const res = await api.put('/update-row', { table: sheetName, id, updatedData });
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Delete Row Handler
  const deleteRow = async (sheetName, id) => {
    setIsLoading(true);
    try {
      const res = await api.post('/delete-row', { table: sheetName, id });
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const triggerBreachReport = async (payload) => {
    setIsLoading(true);
    try {
      const res = await api.post('/compliance/breach-report', payload);
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const issueBook = async (issueData) => {
    setIsLoading(true);
    try {
      const payload = {
        issueDate: new Date().toISOString().split('T')[0],
        ...issueData
      };
      const res = await api.post('/books/issue', payload);
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const returnBook = async (requestId, returnDate) => {
    setIsLoading(true);
    try {
      const res = await api.post('/books/return', { requestId, returnDate });
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const triggerWebhookPayment = async (webhookPayload) => {
    setIsLoading(true);
    try {
      const res = await api.post('/finance/webhooks', webhookPayload);
      if (res.data.status !== 'success') throw new Error(res.data.message);
      await loadData(activeSchoolId);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const getReceiptDetails = async (txnId) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/finance/receipt/${txnId}`);
      if (res.data.status !== 'success') throw new Error(res.data.message);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Service permission check helper
  const isServiceEnabled = (serviceName) => {
    if (enabledServices.length === 0) return true; // defaults to true if not loaded yet
    return enabledServices.includes(serviceName);
  };

  return (
    <DatabaseContext.Provider value={{
      // Schools
      schools,
      activeSchoolId,
      changeActiveSchoolContext,
      addSchool,
      updateSchoolServices,
      deleteSchool,
      enabledServices,
      isServiceEnabled,

      // Tables
      users,
      students,
      classes,
      attendance,
      activities,
      homework,
      submissions,
      feeCategories,
      feeStructures,
      feeConcessions,
      lateFeePolicies,
      studentFeeAllocations,
      feeTransactions,
      assets,
      maintenance,
      inventory,
      inventoryLogs,
      subjects,
      exams,
      examMarks,
      hallTickets,
      discipline,
      notices,
      ptaSlots,
      accessLogs,
      triggerBreachReport,
      books,
      bookRequests,
      timeTables,
      leaveRequests,
      payroll,
      eodReports,

      // SuperAdmin bindings
      superAdminStats,
      superAdminTickets,
      superAdminSecurityLogs,
      superAdminAnnouncements,
      fetchSuperAdminStats,
      fetchSuperAdminSchools,
      fetchSchools,
      fetchSuperAdminTickets,
      resolveTicket,
      submitSupportTicket,
      fetchSuperAdminAnnouncements,
      addAnnouncement,
      fetchSuperAdminSecurityLogs,
      updateSchoolSubscription,

      // Branding
      schoolName,
      schoolAddress,
      schoolLogo,
      updateSchoolSettings,

      isLoading,
      error,
      loadData,
      addRow,
      updateRow,
      deleteRow,
      issueBook,
      returnBook,
      triggerWebhookPayment,
      getReceiptDetails,
      refreshData: () => loadData(activeSchoolId)
    }}>
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDatabase = () => useContext(DatabaseContext);
