// API Client - Kuunganisha Frontend na Backend
const API_BASE_URL = 'http://localhost:8000/api';

export const apiClient = {
  // ============ PROFESSIONALS ============
  
  // Get all professionals
  getProfessionals: async () => {
    const response = await fetch(`${API_BASE_URL}/professionals/`);
    if (!response.ok) throw new Error('Failed to fetch professionals');
    return response.json();
  },

  // Get single professional
  getProfessional: async (id) => {
    const response = await fetch(`${API_BASE_URL}/professionals/${id}/`);
    if (!response.ok) throw new Error('Professional not found');
    return response.json();
  },

  // Create professional (Register) - Imeongezwa error handling
  createProfessional: async (data) => {
    const response = await fetch(`${API_BASE_URL}/professionals/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      // Inarudisha validation errors za Django moja kwa moja
      throw result;
    }
    
    return result;
  },

  // Professional Login
  loginProfessional: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/professionals/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    return response.json();
  },

  // Update professional
  updateProfessional: async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/professionals/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Update failed');
    }
    return response.json();
  },

  // Delete professional
  deleteProfessional: async (id) => {
    const response = await fetch(`${API_BASE_URL}/professionals/${id}/`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Delete failed');
    return response.json();
  },

  // Search professionals
  searchProfessionals: async (params) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/professionals/search/?${query}`);
    if (!response.ok) throw new Error('Search failed');
    return response.json();
  },

  // ============ ADMINS ============
  
  // Admin Login
  loginAdmin: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/admins/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Admin login failed');
    }
    return response.json();
  },

  // Get all admins
  getAdmins: async () => {
    const response = await fetch(`${API_BASE_URL}/admins/`);
    if (!response.ok) throw new Error('Failed to fetch admins');
    return response.json();
  },

  // Create admin
  createAdmin: async (data) => {
    const response = await fetch(`${API_BASE_URL}/admins/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Admin creation failed');
    }
    return response.json();
  },

  // Get incomplete users (admin only)
  getIncompleteUsers: async () => {
    const response = await fetch(`${API_BASE_URL}/admins/incomplete/`);
    if (!response.ok) throw new Error('Failed to fetch incomplete users');
    return response.json();
  },

  // Get admin stats
  getAdminStats: async () => {
    const response = await fetch(`${API_BASE_URL}/admins/stats/`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // Admin delete user
  adminDeleteUser: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/admins/users/${userId}/`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Delete failed');
    return response.json();
  },

  // ============ JOB APPLICATIONS ============
  
  // Get all applications
  getApplications: async () => {
    const response = await fetch(`${API_BASE_URL}/applications/`);
    if (!response.ok) throw new Error('Failed to fetch applications');
    return response.json();
  },

  // Create application
  createApplication: async (data) => {
    const response = await fetch(`${API_BASE_URL}/applications/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Application creation failed');
    }
    return response.json();
  },

  // Get professional applications
  getProfessionalApplications: async (professionalId) => {
    const response = await fetch(`${API_BASE_URL}/applications/professional/${professionalId}/`);
    if (!response.ok) throw new Error('Failed to fetch applications');
    return response.json();
  }
};

export default apiClient;