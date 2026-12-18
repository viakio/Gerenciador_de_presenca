// Telas 03 e 04: Calendário Mensal + Semanal Focada

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { type AulaMenu, type AulaSemanal, type MateriaMenu, type TipoAula } from '../types';
import { AlertCircle, BookOpen, Calendar, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';

const CORES_TIPO: Record<TipoAula, string> = {
  normal: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  prova: 'bg-red-100 text-red-800 border-red-200',
  apresentacao: 'bg-amber-100 text-amber-800 border-amber-200',
  feriado: 'bg-slate-200 text-slate-700 border-slate-300',
};

const LABEL_TIPO: Record<TipoAula, string> = {
  normal: 'Normal',
  prova: 'Prova',
  apresentacao: 'Apres.',
  feriado: 'Feriado',
};

function getNumeroSemanaISO(date: Date) {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  return Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function CalendarioPage() {
  const [visao, setVisao] = useState<'mensal' | 'semanal'>('mensal');
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [semana, setSemana] = useState(getNumeroSemanaISO(new Date()));
  const [aulasMensal, setAulasMensal] = useState<AulaMenu[]>([]);
  const [aulasSemanal, setAulasSemanal] = useState<AulaSemanal[]>([]);
  const [materias, setMaterias] = useState<MateriaMenu[]>([]);

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (visao === 'mensal') {
      api.get(`/menu/?mes=${mes}`).then(({ data }) => {
        setAulasMensal(data.aulas);
        setMaterias(data.materias);
      });
    } else {
      api.get(`/menu-semanal/?semana=${semana}`).then(({ data }) => {
        setAulasSemanal(data.aulas);
      });
    }
  }, [visao, mes, semana]);

  const diasNoMes = new Date(2026, mes, 0).getDate();
  const diasArray = Array.from({ length: diasNoMes }, (_, i) => i + 1);

  const abrirAjuste = (id: number, data: string, nomeMateria?: string) => {
    navigate(`/aulas/${id}/ajuste`, { state: { data, nomeMateria } });
  };

  const abrirPresenca = (id: number, data: string, nomeMateria?: string) => {
    navigate(`/aulas/${id}/presenca`, { state: { data, nomeMateria } });
  };

  return (
    <div className="min-h-screen bg-emerald-50/40">
      <header className="bg-white border-b border-emerald-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-emerald-600" />
          <h1 className="text-xl font-bold text-gray-800">Presença IFSP</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/grade" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-medium">
            <BookOpen className="w-4 h-4" /> Grade Horária
          </Link>
          <button onClick={logout} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 cursor-pointer" title="Sair">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-2">
              <button
                onClick={() => visao === 'mensal' ? setMes((m) => Math.max(1, m - 1)) : setSemana((s) => Math.max(1, s - 1))}
                className="p-2 rounded-lg hover:bg-emerald-50 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 text-emerald-700" />
              </button>
              <span className="font-semibold text-gray-800 min-w-[140px] text-center">
                {visao === 'mensal' ? `Mês ${mes} / 2026` : `Semana ${semana}`}
              </span>
              <button
                onClick={() => visao === 'mensal' ? setMes((m) => Math.min(12, m + 1)) : setSemana((s) => Math.min(52, s + 1))}
                className="p-2 rounded-lg hover:bg-emerald-50 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 text-emerald-700" />
              </button>
            </div>

            <div className="flex bg-emerald-50 p-1 rounded-xl">
              <button
                onClick={() => setVisao('mensal')}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition ${
                  visao === 'mensal' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-800'
                }`}
              >
                Mês inteiro
              </button>
              <button
                onClick={() => setVisao('semanal')}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition ${
                  visao === 'semanal' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-800'
                }`}
              >
                Apenas a semana
              </button>
            </div>
          </div>

          {visao === 'mensal' ? (
            <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-4">
              <div className="grid grid-cols-7 gap-2">
                {diasArray.map((dia) => {
                  const dataStr = `2026-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
                  const aulasDoDia = aulasMensal.filter((a) => a.data === dataStr);
                  return (
                    <div key={dia} className="min-h-[96px] p-2 rounded-xl border border-gray-100 bg-gray-50/40 flex flex-col gap-1">
                      <span className="text-xs font-semibold text-gray-500">{dia}</span>
                      {aulasDoDia.map((aula) => (
                        <div key={aula.id} className="flex flex-col gap-1">
                          <button
                            onClick={() => aula.temPendencia ? abrirPresenca(aula.id, aula.data) : abrirAjuste(aula.id, aula.data)}
                            className={`text-left text-xs px-2 py-1 rounded-lg border font-medium flex items-center justify-between cursor-pointer ${CORES_TIPO[aula.tipoAula]}`}
                          >
                            <span>{LABEL_TIPO[aula.tipoAula]}</span>
                            {aula.temPendencia && <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aulasSemanal.length === 0 ? (
                <div className="col-span-full bg-white rounded-2xl p-8 text-center text-gray-500 border border-emerald-100">
                  Nenhuma aula encontrada nesta semana.
                </div>
              ) : (
                aulasSemanal.map((aula) => (
                  <div key={aula.id} className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-gray-500">{aula.data}</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${CORES_TIPO[aula.tipoAula]}`}>
                          {LABEL_TIPO[aula.tipoAula]}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">{aula.nomeMateria}</h3>
                      {aula.anotacoes && (
                        <p className="text-sm text-gray-600 mt-2 bg-emerald-50/60 p-2.5 rounded-xl">
                          {aula.anotacoes}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => abrirPresenca(aula.id, aula.data, aula.nomeMateria)}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer"
                      >
                        Presença
                      </button>
                      <button
                        onClick={() => abrirAjuste(aula.id, aula.data, aula.nomeMateria)}
                        className="flex-1 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-medium cursor-pointer"
                      >
                        Ajustar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <aside className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 h-fit">
          <h2 className="text-base font-bold text-gray-800 mb-4">Saldo de Faltas</h2>
          <div className="space-y-3">
            {materias.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="font-semibold text-gray-800 text-sm">{m.nome}</div>
                <div className="text-xs text-emerald-700 mt-1">
                  <strong>{m.faltasRestantes}</strong> faltas restantes (limite: {m.limiteFaltas})
                </div>
              </div>
            ))}
          </div>
        </aside>
      </main>
    </div>
  );
}