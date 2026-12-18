// Tela 02: Cadastro de Matérias na Grade Horária

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { type BlocoAula, type DiaSemana, type MateriaCreate } from '../types';
import { ArrowLeft, Check } from 'lucide-react';

const DIAS: { key: DiaSemana; label: string }[] = [
  { key: 'seg', label: 'Seg' },
  { key: 'ter', label: 'Ter' },
  { key: 'qua', label: 'Qua' },
  { key: 'qui', label: 'Qui' },
  { key: 'sex', label: 'Sex' },
];

const HORARIOS = [
  { inicio: '07:00', fim: '07:50' },
  { inicio: '07:50', fim: '08:40' },
  { inicio: '08:40', fim: '09:30' },
  { inicio: '09:45', fim: '10:35' },
  { inicio: '10:35', fim: '11:25' },
];

export function GradeHorariaPage() {
  const [nome, setNome] = useState('');
  const [totalAulas, setTotalAulas] = useState(80);
  const [limiteFaltas, setLimiteFaltas] = useState(20);
  const [blocosSelecionados, setBlocosSelecionados] = useState<BlocoAula[]>([]);
  const [materias, setMaterias] = useState<MateriaCreate[]>([]);
  const [mensagem, setMensagem] = useState('');

  const carregarMaterias = async () => {
    const { data } = await api.get('/materias/');
    setMaterias(data);
  };

  useEffect(() => {
    carregarMaterias();
  }, []);

  const toggleBloco = (diaSemana: DiaSemana, horarioInicio: string, horarioFim: string) => {
    const existe = blocosSelecionados.some(
      (b) => b.diaSemana === diaSemana && b.horarioInicio === horarioInicio
    );
    if (existe) {
      setBlocosSelecionados((prev) =>
        prev.filter((b) => !(b.diaSemana === diaSemana && b.horarioInicio === horarioInicio))
      );
    } else {
      setBlocosSelecionados((prev) => [...prev, { diaSemana, horarioInicio, horarioFim }]);
    }
  };

  const encontrarMateriaNoSlot = (dia: DiaSemana, inicio: string) => {
    return materias.find((m) =>
      m.blocos.some((b) => b.diaSemana === dia && b.horarioInicio.startsWith(inicio))
    )?.nome;
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem('');
    if (blocosSelecionados.length === 0) {
      setMensagem('Selecione pelo menos um horário na grade.');
      return;
    }
    try {
      await api.post('/materias/', {
        nome,
        totalAulas: Number(totalAulas),
        limiteFaltas: Number(limiteFaltas),
        blocos: blocosSelecionados,
      });
      setNome('');
      setBlocosSelecionados([]);
      setMensagem('Matéria salva e aulas geradas no calendário!');
      carregarMaterias();
    } catch {
      setMensagem('Erro ao salvar matéria. Verifique se o limite de faltas é menor que o total de aulas.');
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50/40 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 rounded-xl bg-white border border-emerald-100 text-emerald-700 hover:bg-emerald-50">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Montar Grade Horária</h1>
          </div>
        </div>

        <form onSubmit={handleSalvar} className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Matéria</label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Física II"
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Total de Aulas</label>
              <input
                type="number"
                required
                min={2}
                value={totalAulas}
                onChange={(e) => setTotalAulas(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Limite de Faltas</label>
              <input
                type="number"
                required
                min={1}
                value={limiteFaltas}
                onChange={(e) => setLimiteFaltas(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <p className="text-sm text-gray-500 mb-3">Clique nos blocos de horário da semana para adicionar a matéria:</p>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-emerald-50 text-emerald-800 text-sm">
                  <th className="p-3 border border-emerald-100 rounded-tl-xl text-left">Horário</th>
                  {DIAS.map((d) => (
                    <th key={d.key} className="p-3 border border-emerald-100">{d.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HORARIOS.map((h) => (
                  <tr key={h.inicio}>
                    <td className="p-3 border border-gray-100 text-sm font-medium text-gray-600 whitespace-nowrap">
                      {h.inicio} - {h.fim}
                    </td>
                    {DIAS.map((d) => {
                      const selecionado = blocosSelecionados.some(
                        (b) => b.diaSemana === d.key && b.horarioInicio === h.inicio
                      );
                      const salva = encontrarMateriaNoSlot(d.key, h.inicio);
                      return (
                        <td
                          key={d.key}
                          onClick={() => !salva && toggleBloco(d.key, h.inicio, h.fim)}
                          className={`p-3 border border-gray-100 text-center text-sm transition select-none ${
                            salva
                              ? 'bg-gray-50 text-gray-700 font-medium cursor-default'
                              : selecionado
                              ? 'bg-emerald-500 text-white font-semibold cursor-pointer'
                              : 'hover:bg-emerald-50 cursor-pointer text-gray-400'
                          }`}
                        >
                          {salva ? salva : selecionado ? <span className="inline-flex items-center gap-1"><Check className="w-4 h-4" /> Selecionado</span> : '+'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-700">{mensagem}</span>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer transition"
            >
              Salvar Matéria
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}