// Estado global de autenticação e flag temSemestre

import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { type Aluno } from '../types';

interface AuthContextType {
  aluno: Aluno | null;
  login: (email: string, password: string) => Promise<Aluno>;
  cadastrar: (email: string, password: string) => Promise<Aluno>;
  marcarSemestreCriado: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [aluno, setAluno] = useState<Aluno | null>(() => {
    const saved = localStorage.getItem('aluno');
    return saved ? JSON.parse(saved) : null;
  });

  const salvarSessao = (data: { access: string; refresh: string; aluno: Aluno }) => {
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    localStorage.setItem('aluno', JSON.stringify(data.aluno));
    setAluno(data.aluno);
    return data.aluno;
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/login/', { email, password });
    return salvarSessao(data);
  };

  const cadastrar = async (email: string, password: string) => {
    const { data } = await api.post('/cadastro/', { email, password });
    return salvarSessao(data);
  };

  const marcarSemestreCriado = () => {
    if (!aluno) return;
    const atualizado = { ...aluno, temSemestre: true };
    localStorage.setItem('aluno', JSON.stringify(atualizado));
    setAluno(atualizado);
  };

  const logout = () => {
    localStorage.clear();
    setAluno(null);
  };

  return (
    <AuthContext.Provider value={{ aluno, login, cadastrar, marcarSemestreCriado, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);