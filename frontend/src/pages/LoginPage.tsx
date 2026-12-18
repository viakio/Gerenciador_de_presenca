// Tela 01: Login, Cadastro e Primeiro Acesso

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { CalendarCheck } from 'lucide-react';

export function LoginPage() {
  const [modo, setModo] = useState<'login' | 'cadastro' | 'semestre'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inicio, setInicio] = useState('2026-08-03');
  const [fim, setFim] = useState('2026-12-18');
  const [numero, setNumero] = useState(1);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, cadastrar, marcarSemestreCriado } = useAuth();
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);
    try {
      const aluno = modo === 'login'
        ? await login(email, password)
        : await cadastrar(email, password);

      if (!aluno.temSemestre) {
        setModo('semestre');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setErro(err.response?.data?.detail || 'Verifique seu e-mail e senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleSemestre = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);
    try {
      await api.post('/semestre/', { inicio, fim, numero: Number(numero) });
      marcarSemestreCriado();
      navigate('/grade');
    } catch {
      setErro('A data de fim deve ser posterior à data de início.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-50/60 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Presença IFSP</h1>
            <p className="text-xs text-gray-500">Controle simples do semestre em um só lugar</p>
          </div>
        </div>

        {erro && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {erro}
          </div>
        )}

        {modo !== 'semestre' ? (
          <form onSubmit={handleAuth} className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-700">
              {modo === 'login' ? 'Entrar no Sistema' : 'Criar Conta'}
            </h2>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aluno@ifsp.edu.br"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Senha</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Aguarde...' : modo === 'login' ? 'Acessar Calendário' : 'Cadastrar e Continuar'}
            </button>
            <button
              type="button"
              onClick={() => { setModo(modo === 'login' ? 'cadastro' : 'login'); setErro(''); }}
              className="w-full text-sm text-emerald-700 hover:underline pt-1 cursor-pointer"
            >
              {modo === 'login' ? 'Primeiro acesso? Criar conta' : 'Já tem conta? Entrar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSemestre} className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-700">Configurar Semestre</h2>
            <p className="text-sm text-gray-500">Defina as datas de início e fim das aulas para gerar seu calendário.</p>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Número do Semestre</label>
              <input
                type="number"
                min={1}
                required
                value={numero}
                onChange={(e) => setNumero(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Início</label>
                <input
                  type="date"
                  required
                  value={inicio}
                  onChange={(e) => setInicio(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Fim</label>
                <input
                  type="date"
                  required
                  value={fim}
                  onChange={(e) => setFim(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition cursor-pointer"
            >
              {loading ? 'Salvando...' : 'Salvar e Montar Grade'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}