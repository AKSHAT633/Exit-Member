// src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient';
import API_CONFIG from '../api/apiConfig';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('eems_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (creds) => {
    let userData, token;

    // ── Agar external API URL set hai to wahan se login karo ──
    if (API_CONFIG.EXTERNAL_API_URL && API_CONFIG.EXTERNAL_API_URL.trim() !== '') {
      const externalApi = axios.create({
        baseURL: API_CONFIG.EXTERNAL_API_URL,
        timeout: 8000,
      });

      const response = await externalApi.post(API_CONFIG.LOGIN_ENDPOINT, creds);
      const resData = response.data;

      // Response ke andar nested ya direct dono cases handle
      const payload = resData.data || resData;
      token    = payload[API_CONFIG.TOKEN_KEY];
      userData = payload[API_CONFIG.USER_KEY];

    } else {
      // ── Warna pehle wala local server use karo ──
      const response = await api.post('/auth/login', creds);
      userData = response.data.user;
      token    = response.data.token;
    }

    setUser(userData);
    localStorage.setItem('eems_user', JSON.stringify(userData));
    localStorage.setItem('eems_token', token);
    return userData;
  };

  const registerUser = async (data) => {
    const response = await api.post('/auth/register', data);
    const userData = response.data.user;
    const token = response.data.token;
    setUser(userData);
    localStorage.setItem('eems_user', JSON.stringify(userData));
    localStorage.setItem('eems_token', token);
    return userData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('eems_user');
    localStorage.removeItem('eems_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, registerUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
