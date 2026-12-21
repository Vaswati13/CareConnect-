import axios from "axios";

const API_BASE_URL = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "/api";

const api = axios.create({
  baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: (payload) => api.post("/patients/login", payload),
  register: (payload) => api.post("/patients/register", payload),
  getProfile: () => api.get("/patients/profile"),
  updateProfile: (payload) => api.put("/patients/profile", payload),
  changePassword: (payload) => api.put("/patients/change-password", payload),
  updatePreferences: (payload) => api.put("/patients/preferences", payload)
};

export const hospitalsApi = {
  getHospitals: (params = {}) => api.get("/hospitals", { params }),
  createHospital: (payload) => api.post("/hospitals", payload)
};

export const doctorsApi = {
  getDoctors: (params = {}) => api.get("/doctors", { params })
};

export const appointmentsApi = {
  getMyAppointments: () => api.get("/appointments/my-appointments"),
  bookAppointment: (payload) => api.post("/appointments/book", payload),
  cancelAppointment: (id) => api.put(`/appointments/${id}/cancel`, {}),
  rescheduleAppointment: (id, payload) =>
    api.put(`/appointments/${id}/reschedule`, payload)
};

export const reportsApi = {
  getMyReports: () => api.get("/medical-reports/my-reports"),
  uploadReport: (formData) => api.post("/medical-reports/upload", formData),
  downloadReportBlob: (id, inline = false) =>
    api.get(`/medical-reports/${id}/download`, {
      params: inline ? { inline: "true" } : {},
      responseType: "blob"
    }),
  deleteReport: (id) => api.delete(`/medical-reports/${id}`)
};

export const healthRecordsApi = {
  getHealthRecord: () => api.get("/health-records"),
  updateHealthRecord: (payload) => api.put("/health-records", payload)
};

export const healthTrackingApi = {
  getHealthHistory: () => api.get("/health-tracking/history"),
  addHealthEntry: (payload) => api.post("/health-tracking/add", payload)
};

export const notificationsApi = {
  getMyNotifications: () => api.get("/notifications"),
  markAsRead: (id) => api.put(`/notifications/${id}/read`, {}),
  markAllAsRead: () => api.put("/notifications/read-all", {})
};

export const aiApi = {
  test: () => api.get("/ai/test"),
  getDepartmentSymptoms: (department) =>
    api.get("/ai/department-symptoms", { params: { department } }),
  generateQuestions: (payload) => api.post("/ai/generate-questions", payload),
  translateSymptoms: (payload) => api.post("/ai/translate-symptoms", payload),
  suggestSymptoms: (payload) => api.post("/ai/suggest-symptoms", payload),
  submitSymptomAssessment: (payload) => api.post("/ai/symptom-assessments", payload),
  getMyAssessments: () => api.get("/ai/symptom-assessments")
};

export const supportApi = {
  createTicket: (payload) => api.post("/support", payload),
  getMyTickets: () => api.get("/support")
};

export default api;
// ===================================
// ADMIN API
// ===================================

export const adminApi = axios.create({
  baseURL: API_BASE_URL
});

// Admin token interceptor
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");

  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Admin APIs
export const adminAuthApi = {
  login: (payload) => adminApi.post("/admin/login", payload),
  getProfile: () => adminApi.get("/admin/profile"),
  updateProfile: (payload) => adminApi.put("/admin/profile", payload),
  changePassword: (payload) =>
    adminApi.patch("/admin/change-password", payload)
};
export const adminDashboardApi = {
  getStats: () => adminApi.get("/admin/dashboard/stats")
};

export const adminPatientsApi = {
  getPatients: (params = {}) =>
    adminApi.get("/admin/patients", { params }),

  getPatient: (patientId) =>
    adminApi.get(
      `/admin/patients/${encodeURIComponent(patientId)}`
    )
};

export const adminDoctorsApi = {
  getDoctors: (params = {}) =>
    adminApi.get("/admin/doctors", { params }),

  getDoctor: (doctorId) =>
    adminApi.get(
      `/admin/doctors/${encodeURIComponent(doctorId)}`
    ),

  createDoctor: (payload) =>
    adminApi.post("/admin/doctors", payload)
};

export const adminHospitalsApi = {
  getHospitals: (params = {}) =>
    adminApi.get("/admin/hospitals", { params }),

  getHospital: (hospitalId) =>
    adminApi.get(
      `/admin/hospitals/${encodeURIComponent(hospitalId)}`
    ),

  createHospital: (data) =>
    adminApi.post("/admin/hospitals", data),

  updateHospital: (hospitalId, data) =>
    adminApi.put(
      `/admin/hospitals/${encodeURIComponent(hospitalId)}`,
      data
    ),

  updateStatus: (hospitalId, isActive) =>
    adminApi.patch(
      `/admin/hospitals/${encodeURIComponent(hospitalId)}/status`,
      { isActive }
    )
};

export const adminAppointmentsApi = {
  getAppointments: (params = {}) =>
    adminApi.get("/admin/appointments", { params }),

  getAppointment: (appointmentId) =>
    adminApi.get(
      `/admin/appointments/${encodeURIComponent(appointmentId)}`
    ),

  updateStatus: (appointmentId, status) =>
    adminApi.patch(
      `/admin/appointments/${encodeURIComponent(appointmentId)}/status`,
      { status }
    ),

  // Check-in patient and generate queue token
  checkIn: (appointmentId) =>
    adminApi.patch(
      `/admin/appointments/${encodeURIComponent(appointmentId)}/check-in`
    )
};

// DOCTOR API INSTANCE
export const doctorApi = axios.create({
  baseURL: API_BASE_URL
});

// Doctor Token Interceptor
doctorApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("doctorToken");

  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Doctor Authentication APIs
export const doctorAuthApi = {
  login: (payload) => doctorApi.post("/doctors/login", payload),
  getProfile: () => doctorApi.get("/doctors/profile"),
  updateProfile: (payload) =>
    doctorApi.put("/doctors/profile", payload),
  updateSettings: (payload) =>
  doctorApi.put("/doctors/settings", payload)
};
export const doctorDashboardApi = {
  getDashboard: () => doctorApi.get("/doctors/dashboard")
};
export const doctorPatientsApi = {
  getPatients: () => doctorApi.get("/doctors/patients"),

  getPatientDetails: (patientId) =>
    doctorApi.get(
      `/doctors/patients/${encodeURIComponent(patientId)}`
    )
};
export const doctorAppointmentsApi = {
  getAppointments: (params = {}) =>
    doctorApi.get("/doctors/appointments", { params })
};

export const doctorReportsApi = {
  // Fetch assigned patients' reports
  getReports: () => doctorApi.get("/doctors/reports"),

  // Preview report
  previewReport: (id) =>
    doctorApi.get(
      `/doctors/reports/${encodeURIComponent(id)}/view`,
      {
        responseType: "blob"
      }
    ),

  // Download report
  downloadReport: (id) =>
    doctorApi.get(
      `/doctors/reports/${encodeURIComponent(id)}/download`,
      {
        responseType: "blob"
      }
    )
};
// ===================================
// DOCTOR QUEUE MANAGEMENT API
// ===================================

export const doctorQueueApi = {
  // Get logged-in doctor's today's queue
  getQueue: () =>
    doctorApi.get("/doctors/queue"),

  // Call next waiting patient
  callPatient: (appointmentId) =>
    doctorApi.patch(
      `/doctors/queue/${encodeURIComponent(appointmentId)}/call`
    ),

  // Complete patient consultation
  completePatient: (appointmentId) =>
    doctorApi.patch(
      `/doctors/queue/${encodeURIComponent(appointmentId)}/complete`
    )
};
// DOCTOR PRESCRIPTION APIs
export const doctorPrescriptionApi = {
  create: (payload) =>
    doctorApi.post("/doctors/prescriptions", payload),

  getPatientPrescriptions: (patientId) =>
    doctorApi.get(`/doctors/prescriptions/${encodeURIComponent(patientId)}`)
};

// DOCTOR FOLLOW-UP QUESTIONS APIs
export const doctorFollowUpsApi = {
  getByPatient: (patientId) =>
    doctorApi.get(`/doctors/follow-ups/${encodeURIComponent(patientId)}`),

  generate: (payload) =>
    doctorApi.post("/doctors/follow-ups/generate", payload),

  createBulk: (payload) =>
    doctorApi.post("/doctors/follow-ups/bulk", payload),

  create: (payload) =>
    doctorApi.post("/doctors/follow-ups", payload),

  updateStatus: (questionId, status) =>
    doctorApi.patch(
      `/doctors/follow-ups/${encodeURIComponent(questionId)}/status`,
      { status }
    )
};

// DOCTOR REFERRALS APIs
export const doctorReferralsApi = {
  getOptions: () =>
    doctorApi.get("/doctors/referral-options"),

  getAll: (params = {}) =>
    doctorApi.get("/doctors/referrals", { params }),

  getByPatient: (patientId) =>
    doctorApi.get(`/doctors/referrals/${encodeURIComponent(patientId)}`),

  create: (payload) =>
    doctorApi.post("/doctors/referrals", payload),

  updateStatus: (referralId, status) =>
    doctorApi.patch(
      `/doctors/referrals/${encodeURIComponent(referralId)}/status`,
      { status }
    )
};

// DOCTOR NOTIFICATIONS APIs
export const doctorNotificationsApi = {
  getNotifications: () =>
    doctorApi.get("/doctors/notifications"),

  markAsRead: (id) =>
    doctorApi.put(`/doctors/notifications/${encodeURIComponent(id)}/read`, {}),

  markAllAsRead: () =>
    doctorApi.put("/doctors/notifications/read-all", {})
};