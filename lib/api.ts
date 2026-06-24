import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      localStorage.removeItem("role");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  login: (data: { username: string; password: string }) =>
    api.post("/api/v1/auth/login", data),
  me: () => api.get("/api/v1/auth/me"),
};

// Admin APIs
export const adminAPI = {
  students: {
    list: () => api.get("/api/v1/students"),
    create: (data: any) => api.post("/api/v1/students", data),
    update: (id: string | number, data: any) => api.patch(`/api/v1/students/${id}`, data),
    delete: (id: string | number) => api.delete(`/api/v1/students/${id}`),
  },
  teachers: {
    list: () => api.get("/api/v1/teachers"),
    listByUser: (userId: string) => api.get("/api/v1/teachers", { params: { user_id: userId } }),
    create: (data: any) => api.post("/api/v1/teachers", data),
    update: (id: string | number, data: any) => api.patch(`/api/v1/teachers/${id}`, data),
    delete: (id: string | number) => api.delete(`/api/v1/teachers/${id}`),
  },
  classes: {
    list: () => api.get("/api/v1/classes"),
    create: (data: any) => api.post("/api/v1/classes", data),
  },
  subjects: {
    list: () => api.get("/api/v1/subjects"),
    create: (data: any) => api.post("/api/v1/subjects", data),
  },
  exams: {
    list: () => api.get("/api/v1/exams"),
    create: (data: any) => api.post("/api/v1/exams", data),
    delete: (id: string | number) => api.delete(`/api/v1/exams/${id}`),
  },
  results: {
    list: () => api.get("/api/v1/results"),
    enter: (data: any) => api.post("/api/v1/results", data),
    update: (id: string | number, data: any) => api.put(`/api/v1/results/${id}`, data),
  },
  attendance: {
    list: () => api.get("/api/v1/attendance"),
    mark: (data: any) => api.post("/api/v1/attendance", data),
  },
  fees: {
    list: () => api.get("/api/v1/fees"),
    payment: (data: any) => api.post("/api/v1/fees", data),
  },
};

// Teacher Portal APIs
export const teacherAPI = {
  dashboard: (teacherId: string | number) =>
    api.get(`/api/v1/teacher-portal/dashboard?teacher_id=${teacherId}`),
  myClasses: (teacherId: string | number) =>
    api.get(`/api/v1/teacher-portal/my-classes?teacher_id=${teacherId}`),
  mySubjects: (teacherId: string | number) =>
    api.get(`/api/v1/teacher-portal/my-subjects?teacher_id=${teacherId}`),
  students: (classId: string | number) =>
    api.get(`/api/v1/teacher-portal/students/${classId}`),
};

// Parent Portal APIs
export const parentAPI = {
  children: (phone: string) =>
    api.get(`/api/v1/parent-portal/children?phone=${phone}`),
    profile: (id: string | number) =>
      api.get(`/api/v1/parent-portal/children/${id}/profile`),
  results: (id: string | number, examId?: number) =>
    api.get(`/api/v1/parent-portal/children/${id}/results${examId ? `?exam_id=${examId}` : ""}`),
  attendance: (id: string | number, year?: string, month?: string) =>
    api.get(`/api/v1/parent-portal/children/${id}/attendance?year=${year || "2026"}&month=${month || "6"}`),
  fees: (id: string | number) =>
    api.get(`/api/v1/parent-portal/children/${id}/fees`),
};

// Student Portal APIs
export const studentAPI = {
  dashboard: (studentCode: string) =>
    api.get(`/api/v1/student-portal/dashboard?student_code=${studentCode}`),
  profile: (studentCode: string) =>
    api.get(`/api/v1/student-portal/profile?student_code=${studentCode}`),
  results: (studentCode: string) =>
    api.get(`/api/v1/student-portal/results?student_code=${studentCode}`),
  attendance: (studentCode: string) =>
    api.get(`/api/v1/student-portal/attendance?student_code=${studentCode}`),
  fees: (studentCode: string) =>
    api.get(`/api/v1/student-portal/fees?student_code=${studentCode}`),
};
