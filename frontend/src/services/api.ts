const API_BASE_URL = 'http://localhost:5000/api';

// Helper function to get auth token
const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

// Helper function to set auth token
const setAuthToken = (token: string): void => {
  localStorage.setItem('authToken', token);
};

// Helper function to remove auth token
const removeAuthToken = (): void => {
  localStorage.removeItem('authToken');
};

// Helper function to make API requests
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  const token = getAuthToken();
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  console.log(`🌐 Making API request to: ${url}`, {
    method: config.method || 'GET',
    headers: config.headers,
    body: config.body ? JSON.parse(config.body as string) : undefined
  });

  try {
    const response = await fetch(url, config);
    console.log(`📡 Response status: ${response.status}`, response.statusText);
    
    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('❌ Non-JSON response:', text);
      throw new Error(`Expected JSON response, got: ${contentType}`);
    }
    
    const data = await response.json();
    console.log(`📦 Response data:`, data);

    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return data;
  } catch (error) {
    console.error('❌ API request error:', error);
    console.error('🔍 Request details:', {
      url,
      method: config.method || 'GET',
      headers: config.headers,
      body: config.body
    });
    throw error;
  }
};

// Auth API
export const authAPI = {
  // Register new user
  signup: async (userData: { name: string; email: string; password: string }) => {
    const response = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    
    return response;
  },

  // Login user
  login: async (credentials: { email: string; password: string }) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    
    return response;
  },

  // Get current user
  getCurrentUser: async () => {
    return await apiRequest('/auth/me');
  },

  // Update user profile
  updateProfile: async (profileData: { name?: string; avatar?: string }) => {
    return await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  // Logout
  logout: () => {
    removeAuthToken();
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!getAuthToken();
  },
};

// Bug Reports API
export const bugsAPI = {
  // Submit new bug report
  submitBug: async (bugData: {
    title: string;
    description: string;
    stackTrace: string;
    code?: string;
    language?: string;
    framework?: string;
    priority?: string;
  }) => {
    return await apiRequest('/bugs', {
      method: 'POST',
      body: JSON.stringify(bugData),
    });
  },

  // Get all bug reports
  getBugs: async (filters?: {
    status?: string;
    priority?: string;
    language?: string;
    framework?: string;
    tags?: string;
    page?: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value.toString());
      });
    }
    
    return await apiRequest(`/bugs?${params.toString()}`);
  },

  // Get bug report by ID
  getBug: async (id: string) => {
    return await apiRequest(`/bugs/${id}`);
  },

  // Update bug report
  updateBug: async (id: string, updates: {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    tags?: string[];
  }) => {
    return await apiRequest(`/bugs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete bug report
  deleteBug: async (id: string) => {
    return await apiRequest(`/bugs/${id}`, {
      method: 'DELETE',
    });
  },

  // Re-analyze bug with AI
  reanalyzeBug: async (id: string) => {
    return await apiRequest(`/bugs/${id}/reanalyze`, {
      method: 'POST',
    });
  },

  // Get bug statistics
  getStats: async () => {
    return await apiRequest('/bugs/stats/overview');
  },
};

// Comments API
export const commentsAPI = {
  // Get comments for a bug
  getComments: async (bugId: string, page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return await apiRequest(`/comments/bug/${bugId}?${params.toString()}`);
  },

  // Create new comment
  createComment: async (commentData: {
    message: string;
    bugReport: string;
    parentComment?: string;
  }) => {
    return await apiRequest('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  },

  // Update comment
  updateComment: async (id: string, message: string) => {
    return await apiRequest(`/comments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ message }),
    });
  },

  // Delete comment
  deleteComment: async (id: string) => {
    return await apiRequest(`/comments/${id}`, {
      method: 'DELETE',
    });
  },

  // Toggle like on comment
  toggleLike: async (id: string) => {
    return await apiRequest(`/comments/${id}/like`, {
      method: 'POST',
    });
  },

  // Toggle dislike on comment
  toggleDislike: async (id: string) => {
    return await apiRequest(`/comments/${id}/dislike`, {
      method: 'POST',
    });
  },

  // Mark comment as solution
  markAsSolution: async (id: string) => {
    return await apiRequest(`/comments/${id}/solution`, {
      method: 'POST',
    });
  },
};

// Users API (Admin only)
export const usersAPI = {
  // Get all users (admin only)
  getUsers: async (page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return await apiRequest(`/users?${params.toString()}`);
  },

  // Get user by ID
  getUser: async (id: string) => {
    return await apiRequest(`/users/${id}`);
  },

  // Get user's bug reports
  getUserBugs: async (id: string, page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return await apiRequest(`/users/${id}/bugs?${params.toString()}`);
  },

  // Get user statistics
  getUserStats: async (id: string) => {
    return await apiRequest(`/users/${id}/stats`);
  },

  // Update user (admin only)
  updateUser: async (id: string, updates: {
    name?: string;
    email?: string;
    role?: string;
    isVerified?: boolean;
  }) => {
    return await apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete user (admin only)
  deleteUser: async (id: string) => {
    return await apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    return await apiRequest('/health');
  },
};

export default {
  auth: authAPI,
  bugs: bugsAPI,
  comments: commentsAPI,
  users: usersAPI,
  health: healthAPI,
}; 