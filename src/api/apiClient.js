// API Client - Kuunganisha Frontend na Backend
const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const apiClient = {
  // ============ PROFESSIONALS ============
  
  getProfessionals: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/`);
      if (!response.ok) throw new Error('Failed to fetch professionals');
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching professionals:', error);
      throw error;
    }
  },

  getProfessional: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}/`);
      if (!response.ok) throw new Error('Professional not found');
      return await response.json();
    } catch (error) {
      console.error(`❌ Error fetching professional ${id}:`, error);
      throw error;
    }
  },

  createProfessional: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw result;
      }
      
      return result;
    } catch (error) {
      console.error('❌ Error creating professional:', error);
      throw error;
    }
  },

  loginProfessional: async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Login failed');
      }
      
      return result;
    } catch (error) {
      console.error('❌ Error logging in:', error);
      throw error;
    }
  },

  // ============ UPDATE PROFESSIONAL - IMEBORESHA ============
  updateProfessional: async (id, data) => {
    try {
      console.log(`📤 Updating professional ${id}...`);
      console.log('📤 Data:', data);
      
      const response = await fetch(`${API_BASE_URL}/professionals/${id}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      console.log('📥 Response status:', response.status);
      console.log('📥 Response ok:', response.ok);
      
      // ============ SOMA TEXT KWANZA ============
      const text = await response.text();
      console.log('📥 Response text (first 200 chars):', text.substring(0, 200));
      
      if (!response.ok) {
        // Jaribu kuparse kama JSON
        try {
          const error = JSON.parse(text);
          throw new Error(error.error || error.detail || 'Update failed');
        } catch (e) {
          // Kama sio JSON, toa error ya server
          throw new Error(`Server error ${response.status}: ${text.substring(0, 100)}`);
        }
      }
      
      // Parse JSON
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error('Invalid JSON response from server');
      }
      
    } catch (error) {
      console.error(`❌ Error updating professional ${id}:`, error);
      throw error;
    }
  },

  deleteProfessional: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/professionals/${id}/`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Delete failed');
      return await response.json();
    } catch (error) {
      console.error(`❌ Error deleting professional ${id}:`, error);
      throw error;
    }
  },

  searchProfessionals: async (params) => {
    try {
      const query = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/professionals/search/?${query}`);
      
      if (!response.ok) throw new Error('Search failed');
      return await response.json();
    } catch (error) {
      console.error('❌ Error searching professionals:', error);
      throw error;
    }
  },

  // ============ ADMINS ============
  
  loginAdmin: async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admins/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Admin login failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error logging in as admin:', error);
      throw error;
    }
  },

  getAdmins: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admins/`);
      if (!response.ok) throw new Error('Failed to fetch admins');
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching admins:', error);
      throw error;
    }
  },

  createAdmin: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admins/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Admin creation failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error creating admin:', error);
      throw error;
    }
  },

  getIncompleteUsers: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admins/incomplete/`);
      if (!response.ok) throw new Error('Failed to fetch incomplete users');
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching incomplete users:', error);
      throw error;
    }
  },

  getAdminStats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admins/stats/`);
      if (!response.ok) throw new Error('Failed to fetch stats');
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching admin stats:', error);
      throw error;
    }
  },

  adminDeleteUser: async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admins/users/${userId}/`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Delete failed');
      return await response.json();
    } catch (error) {
      console.error(`❌ Error deleting user ${userId}:`, error);
      throw error;
    }
  },

  // ============ JOB APPLICATIONS ============
  
  getApplications: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/applications/`);
      if (!response.ok) throw new Error('Failed to fetch applications');
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching applications:', error);
      throw error;
    }
  },

  createApplication: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/applications/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Application creation failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error creating application:', error);
      throw error;
    }
  },

  getProfessionalApplications: async (professionalId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/applications/professional/${professionalId}/`);
      if (!response.ok) throw new Error('Failed to fetch applications');
      return await response.json();
    } catch (error) {
      console.error(`❌ Error fetching applications for professional ${professionalId}:`, error);
      throw error;
    }
  }
};

export default apiClient;