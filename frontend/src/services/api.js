const API_BASE = 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
};

export const api = {
  // Auth
  register: (body) => 
    fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(handleResponse),

  login: (body) =>
    fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(handleResponse),

  googleLogin: (body) =>
    fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(handleResponse),

  getMe: () =>
    fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  // Seekers
  getSeekerProfile: () =>
    fetch(`${API_BASE}/seekers/profile`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  updateSeekerProfile: (body) =>
    fetch(`${API_BASE}/seekers/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  uploadResume: (resumeUrl) =>
    fetch(`${API_BASE}/seekers/resume/upload`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ resumeUrl }),
    }).then(handleResponse),

  buildResume: () =>
    fetch(`${API_BASE}/seekers/resume/build`, {
      method: 'POST',
      headers: getHeaders(),
    }).then(handleResponse),

  applyJob: (jobId) =>
    fetch(`${API_BASE}/seekers/apply/${jobId}`, {
      method: 'POST',
      headers: getHeaders(),
    }).then(handleResponse),

  getApplications: () =>
    fetch(`${API_BASE}/seekers/applications`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  // Jobs
  searchJobs: (queryString = '') =>
    fetch(`${API_BASE}/jobs${queryString}`, {
      method: 'GET',
    }).then(handleResponse),

  getJobById: (id) =>
    fetch(`${API_BASE}/jobs/${id}`, {
      method: 'GET',
    }).then(handleResponse),

  createJob: (body) =>
    fetch(`${API_BASE}/jobs`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  updateJob: (id, body) =>
    fetch(`${API_BASE}/jobs/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  deleteJob: (id) =>
    fetch(`${API_BASE}/jobs/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    }).then(handleResponse),

  // Recruiters
  registerCompany: (body) =>
    fetch(`${API_BASE}/recruiters/company/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  getCompanyProfile: () =>
    fetch(`${API_BASE}/recruiters/company/profile`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  updateCompanyProfile: (body) =>
    fetch(`${API_BASE}/recruiters/company/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  getRecruiterJobs: () =>
    fetch(`${API_BASE}/recruiters/jobs`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  getJobApplicants: (jobId) =>
    fetch(`${API_BASE}/recruiters/jobs/${jobId}/applicants`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  updateApplicantStatus: (id, status, screeningNotes) =>
    fetch(`${API_BASE}/recruiters/applicants/${id}/status`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ status, screeningNotes }),
    }).then(handleResponse),

  scheduleInterview: (id, roundData) =>
    fetch(`${API_BASE}/recruiters/applicants/${id}/schedule`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(roundData),
    }).then(handleResponse),

  addApplicantNote: (id, content) =>
    fetch(`${API_BASE}/recruiters/applicants/${id}/notes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content }),
    }).then(handleResponse),

  getRecruiterAnalytics: () =>
    fetch(`${API_BASE}/recruiters/dashboard/analytics`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  // Agencies
  getAgencyProfile: () =>
    fetch(`${API_BASE}/agencies/profile`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  updateAgencyProfile: (body) =>
    fetch(`${API_BASE}/agencies/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  getClients: () =>
    fetch(`${API_BASE}/agencies/clients`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  addClient: (body) =>
    fetch(`${API_BASE}/agencies/clients`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  getAgencyAnalytics: () =>
    fetch(`${API_BASE}/agencies/dashboard/analytics`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  // AI Features
  reviewResume: () =>
    fetch(`${API_BASE}/ai/resume-review`, {
      method: 'POST',
      headers: getHeaders(),
    }).then(handleResponse),

  generateRoadmap: (targetJob) =>
    fetch(`${API_BASE}/ai/roadmap`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ targetJob }),
    }).then(handleResponse),

  analyzeSkillGap: (jobId) =>
    fetch(`${API_BASE}/ai/skill-gap/${jobId}`, {
      method: 'POST',
      headers: getHeaders(),
    }).then(handleResponse),

  startMockInterview: (jobTitle, experienceLevel) =>
    fetch(`${API_BASE}/ai/mock-interview/start`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ jobTitle, experienceLevel }),
    }).then(handleResponse),

  submitMockAnswers: (answers) =>
    fetch(`${API_BASE}/ai/mock-interview/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ answers }),
    }).then(handleResponse),

  generateScreeningQuestions: (body) =>
    fetch(`${API_BASE}/ai/questions-generator`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleResponse),

  // Payments
  createPaymentOrder: (amount, planName) =>
    fetch(`${API_BASE}/payments/order`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ amount, planName }),
    }).then(handleResponse),

  verifyPaymentSignature: (orderId, paymentId, success) =>
    fetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ orderId, paymentId, success }),
    }).then(handleResponse),

  // Chats
  getChatRooms: () =>
    fetch(`${API_BASE}/chat/rooms`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  createChatRoom: (recipientId) =>
    fetch(`${API_BASE}/chat/rooms`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ recipientId }),
    }).then(handleResponse),

  getRoomMessages: (roomId) =>
    fetch(`${API_BASE}/chat/rooms/${roomId}/messages`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  // Admin
  getAdminAnalytics: () =>
    fetch(`${API_BASE}/admin/analytics`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  getPendingCompanies: () =>
    fetch(`${API_BASE}/admin/companies/pending`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  verifyCompany: (id, isVerified) =>
    fetch(`${API_BASE}/admin/companies/${id}/verify`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ isVerified }),
    }).then(handleResponse),

  getPendingAgencies: () =>
    fetch(`${API_BASE}/admin/agencies/pending`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  verifyAgency: (id, isVerified) =>
    fetch(`${API_BASE}/admin/agencies/${id}/verify`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ isVerified }),
    }).then(handleResponse),

  getAdminUsers: () =>
    fetch(`${API_BASE}/admin/users`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  updateUserStatus: (id, status) =>
    fetch(`${API_BASE}/admin/users/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  // Notifications
  getNotifications: () =>
    fetch(`${API_BASE}/notifications`, {
      method: 'GET',
      headers: getHeaders(),
    }).then(handleResponse),

  markNotificationRead: (id) =>
    fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PUT',
      headers: getHeaders(),
    }).then(handleResponse),

  markAllNotificationsRead: () =>
    fetch(`${API_BASE}/notifications/read-all`, {
      method: 'PUT',
      headers: getHeaders(),
    }).then(handleResponse),
};
