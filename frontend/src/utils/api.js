// API utility functions for handling cookie-based authentication

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

// Default axios configuration
export const apiConfig = {
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    }
};

// Helper function to handle API responses
export const handleApiResponse = async (response) => {
    if (response.ok) {
        return await response.json();
    } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
};

// Helper function to make authenticated API calls
export const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('accessToken');

    const config = {
        ...apiConfig,
        ...options,
        headers: {
            ...apiConfig.headers,
            ...options.headers,
        }
    };

    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        let response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        
        // Handle token refresh if needed
        if (response.status === 401) {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                // Try to refresh token
                const refreshResponse = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ refreshToken }),
                });

                if (refreshResponse.ok) {
                    const refreshData = await refreshResponse.json();
                    localStorage.setItem('accessToken', refreshData.data.accessToken);
                    localStorage.setItem('refreshToken', refreshData.data.refreshToken);

                    // Retry the original request with new token
                    config.headers['Authorization'] = `Bearer ${refreshData.data.accessToken}`;
                    response = await fetch(`${API_BASE_URL}${endpoint}`, config);
                } else {
                    // Refresh failed, clear tokens and redirect to login
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    window.location.href = '/login';
                    throw new Error('Authentication required');
                }
            } else {
                // No refresh token, clear tokens and redirect to login
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
                throw new Error('Authentication required');
            }
        }

        return handleApiResponse(response);
    } catch (error) {
        console.error('API call error:', error);
        throw error;
    }
};

// Helper function to check if user is authenticated
export const checkAuthStatus = async () => {
    try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            return { isAuthenticated: false, user: null };
        }

        const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            }
        });

        if (response.ok) {
            const data = await response.json();
            return { isAuthenticated: true, user: data.data.user };
        } else {
            // If profile fetch fails, assume token is invalid/expired
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            return { isAuthenticated: false, user: null };
        }
    } catch (error) {
        console.error('Auth check error:', error);
        return { isAuthenticated: false, user: null };
    }
};

// Helper function to logout
export const logout = async () => {
    try {
        // Clear tokens from localStorage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        // Optionally, make a call to backend logout endpoint if it invalidates tokens server-side
        // await fetch(`${API_BASE_URL}/api/auth/logout`, { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    }
}; 