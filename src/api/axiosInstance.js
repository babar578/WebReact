import axios from 'axios'
import { STORAGE_KEYS } from '../constants/api'
import { storage } from '../utils/storage'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Shared Axios instance for all API calls.
 * - baseURL comes from Vite env (see .env)
 * - Request interceptor attaches JWT from login (GetTSC_ULoginAsync)
 * - Response interceptor handles 401 globally
 */
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// Attach Bearer token on every request when the user is logged in
axiosInstance.interceptors.request.use(
  (config) => {
    const token = storage.getString(STORAGE_KEYS.TOKEN)
    if (token) {
      // Backend stores token as "Bearer <jwt>" — send as Authorization header
      config.headers.Authorization = token.startsWith('Bearer ')
        ? token
        : `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      storage.remove(STORAGE_KEYS.USER)
      storage.remove(STORAGE_KEYS.TOKEN)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    error.userMessage = getApiErrorMessage(error)
    return Promise.reject(error)
  }
)

export default axiosInstance
