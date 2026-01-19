const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = {
  // Users
  getUsers: () => fetch(`${API_URL}/users`).then(r => r.json()),
  createUser: async (data: any) => {
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      let errorMessage = 'Erro ao cadastrar usuário';
      try {
        const error = await response.json();
        errorMessage = error.detail || error.message || errorMessage;
      } catch (e) {
        errorMessage = `Erro ${response.status}: ${response.statusText}`;
      }
      const error = new Error(errorMessage);
      (error as any).detail = errorMessage;
      throw error;
    }
    return response.json();
  },
  updateUser: (id: number, data: any) => fetch(`${API_URL}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  deleteUser: async (id: number) => {
    const response = await fetch(`${API_URL}/users/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: `Erro ${response.status}: ${response.statusText}` }));
      throw new Error(error.error || error.message || 'Erro ao excluir usuário');
    }
    return response.json();
  },

  // Auth
  login: (email: string, password: string) => fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  }).then(r => r.ok ? r.json() : Promise.reject(new Error('Login falhou'))),

  // Courses
  getCourses: () => fetch(`${API_URL}/courses`).then(r => r.json()),
  getCourse: async (id: number) => {
    const response = await fetch(`${API_URL}/courses/${id}`);
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: `Erro ${response.status}: ${response.statusText}` }));
      throw new Error(error.error || error.message || 'Curso não encontrado');
    }
    return response.json();
  },
  createCourse: (data: any) => fetch(`${API_URL}/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  updateCourse: (id: number, data: any) => fetch(`${API_URL}/courses/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  deleteCourse: (id: number) => fetch(`${API_URL}/courses/${id}`, {
    method: 'DELETE'
  }).then(r => r.json()),

  // Videos
  getVideos: (courseId: number) => fetch(`${API_URL}/courses/${courseId}/videos`).then(r => r.json()),
  uploadVideo: async (courseId: number, formData: FormData) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/videos`, {
      method: 'POST',
      body: formData
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: `Erro ${response.status}: ${response.statusText}` }));
      throw new Error(error.error || error.message || 'Erro ao fazer upload do vídeo');
    }
    return response.json();
  },
  deleteVideo: (id: number) => fetch(`${API_URL}/videos/${id}`, {
    method: 'DELETE'
  }).then(r => r.json()),

  // Quizzes
  getQuizzes: (courseId: number) => fetch(`${API_URL}/courses/${courseId}/quizzes`).then(r => r.json()),
  createQuiz: (courseId: number, data: any) => fetch(`${API_URL}/courses/${courseId}/quizzes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // Enrollments
  getEnrollments: (params?: { userId?: number; courseId?: number }) => {
    const query = new URLSearchParams();
    if (params?.userId) query.append('userId', params.userId.toString());
    if (params?.courseId) query.append('courseId', params.courseId.toString());
    const url = `${API_URL}/enrollments${query.toString() ? `?${query}` : ''}`;
    return fetch(url).then(r => {
      if (!r.ok && r.status === 404) {
        return []; // Retornar array vazio se não encontrado
      }
      return r.json();
    });
  },
  createEnrollment: (data: any) => fetch(`${API_URL}/enrollments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  startEnrollment: (data: any) => api.createEnrollment(data),
  updateProgress: (id: number, data: any) => fetch(`${API_URL}/enrollments/${id}/progress`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  deleteEnrollment: async (enrollmentId: number) => {
    const response = await fetch(`${API_URL}/enrollments/${enrollmentId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: `Erro ${response.status}: ${response.statusText}` }));
      throw new Error(error.error || error.message || 'Erro ao remover matrícula');
    }
    return response.json();
  },

  // Video Progress
  getVideoProgress: async (enrollmentId: number) => {
    const response = await fetch(`${API_URL}/video-progress?enrollment_id=${enrollmentId}`);
    if (!response.ok) {
      // Se houver erro, retornar array vazio ao invés de lançar exceção
      console.warn(`Erro ao buscar progresso de vídeos: ${response.status}`);
      return [];
    }
    const data = await response.json();
    // Garantir que sempre retorne um array
    return Array.isArray(data) ? data : [];
  },
  updateVideoProgress: (data: any) => fetch(`${API_URL}/video-progress`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // Quiz Attempts
  submitQuizAnswer: (data: any) => fetch(`${API_URL}/quiz-attempts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // Certificates
  getCertificates: async (userId?: number) => {
    try {
      const query = userId ? `?userId=${userId}` : '';
      const response = await fetch(`${API_URL}/certificates${query}`);
      
      if (!response.ok) {
        console.error(`Erro ao buscar certificados: ${response.status}`);
        return [];
      }
      
      const data = await response.json();
      // Garantir que sempre retorne um array
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Erro ao buscar certificados:', error);
      return [];
    }
  },
  generateCertificate: (data: any) => fetch(`${API_URL}/certificates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // Certificate Templates
  getCertificateTemplates: async () => {
    try {
      const response = await fetch(`${API_URL}/certificate-templates`);
      if (!response.ok) {
        // Se houver erro, retornar array vazio ao invés de lançar exceção
        console.warn(`Erro ao buscar templates de certificado: ${response.status}`);
        return [];
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Erro ao buscar templates de certificado:', error);
      return [];
    }
  },

  // Analytics
  getAnalyticsOverview: () => fetch(`${API_URL}/analytics/overview`).then(r => r.json()),
  getCoursesAnalytics: () => fetch(`${API_URL}/analytics/courses`).then(r => r.json()),
  getStudentsAnalytics: () => fetch(`${API_URL}/analytics/students`).then(r => r.json()),
  getEnrollmentsTimeline: () => fetch(`${API_URL}/analytics/enrollments/timeline`).then(r => r.json()),
  getCourseCompletion: () => fetch(`${API_URL}/analytics/course-completion`).then(r => r.json()),
  getStudentDetails: (studentId: number) => fetch(`${API_URL}/analytics/students/${studentId}`).then(r => r.json()),

  getMyCourses: async (userId: number) => {
    const response = await fetch(`${API_URL}/my-courses?user_id=${userId}`);
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: `Erro ${response.status}: ${response.statusText}` }));
      throw new Error(error.error || error.message || 'Erro ao buscar cursos do usuário');
    }
    return response.json();
  },
};
