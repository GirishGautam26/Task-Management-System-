const API_BASE_URL = 'http://localhost:9191/api';

async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log('Making API call to:', url);

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  console.log('Response status:', response.status, response.statusText);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API call failed with status:', response.status, 'Response:', errorText);
    throw new Error(`API call failed: ${response.statusText}`);
  }

  return response.json();
}

const ADMIN_USER = {
  id: "admin",
  email: "admin@example.com",
  name: "System Administrator",
  role: "admin",
  status: "approved",
  createdAt: new Date().toISOString(),
};

class AuthService {
  static instance;
  users = [];

  constructor() {
    // Load users from localStorage
    const savedUsers = localStorage.getItem("task_management_users");
    this.users = savedUsers ? JSON.parse(savedUsers) : [ADMIN_USER];
  }

  static getInstance() {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  saveUsers() {
    localStorage.setItem("task_management_users", JSON.stringify(this.users));
  }

  async login(email, password) {
    try {
      console.log('Attempting authentication for:', email);
      
      // Call backend authentication API
      const response = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      console.log('Authentication response:', response);

      // Handle different authentication scenarios
      if (response.token === 'user-not-found') {
        throw new Error('User not found. Please register first.');
      }
      
      if (response.token === 'invalid-password') {
        throw new Error('Invalid password. Please try again.');
      }
      
      if (response.token === 'pending-approval') {
        throw new Error('Your account is pending admin approval. Please wait for approval.');
      }

      if (response.user) {
        // Store authentication data
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('refresh_token', response.refreshToken);
        localStorage.setItem('current_user', JSON.stringify(response.user));

        console.log('Login successful:', response.user);
        console.log('User role:', response.user.role);
        console.log('User role type:', typeof response.user.role);
        return response.user;
      } else {
        throw new Error('Authentication failed');
      }

    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async register(email, password, name) {
    try {
      const response = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      });
      console.log('Registration response:', response);
      return response;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  getCurrentUser() {
    const savedUser = localStorage.getItem('current_user');
    return savedUser ? JSON.parse(savedUser) : null;
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
  }

  getAllUsers() {
    // This would need admin authentication
    return [];
  }

  updateUserStatus(userId, status) {
    // This would need admin authentication
    return false;
  }

  clearAllData() {
    localStorage.removeItem('current_user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('task_management_tasks');
    setTimeout(() => window.location.reload(), 500);
  }

  removeDuplicateUsers() {
    // Not needed with backend
  }
}

export { AuthService, ADMIN_USER };