
import { useContext } from 'react';
import { AuthContext } from '../context/authContextInstance';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>');
  }
  return context;
};
