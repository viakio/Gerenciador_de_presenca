// Interfaces TypeScript espelhando os Serializers

export type DiaSemana = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab';
export type TipoAula = 'normal' | 'prova' | 'apresentacao' | 'feriado';
export type StatusPresenca = 'pendente' | 'presente' | 'faltou';

export interface Aluno {
  id: number;
  email: string;
  temSemestre: boolean;
}

export interface Semestre {
  id: number;
  inicio: string; // YYYY-MM-DD
  fim: string;    // YYYY-MM-DD
  numero: number;
}

export interface BlocoAula {
  id?: number;
  diaSemana: DiaSemana;
  horarioInicio: string; // HH:MM:SS ou HH:MM
  horarioFim: string;
}

export interface MateriaCreate {
  id?: number;
  nome: string;
  totalAulas: number;
  limiteFaltas: number;
  blocos: BlocoAula[];
}

export interface MateriaMenu {
  id: number;
  nome: string;
  totalAulas: number;
  limiteFaltas: number;
  faltasRestantes: number;
}

export interface AulaMenu {
  id: number;
  data: string;
  tipoAula: TipoAula;
  temPendencia: boolean;
}

export interface AulaSemanal {
  id: number;
  nomeMateria: string;
  data: string;
  tipoAula: TipoAula;
  anotacoes: string | null;
}

export interface Presenca {
  id: number;
  status: StatusPresenca;
}

export interface AulaEdicao {
  id: number;
  tipoAula: TipoAula;
  anotacoes: string | null;
  presencas: Presenca[];
}

// Estado passado via React Router para evitar novo ajuste no backend
export interface AulaNavState {
  nomeMateria?: string;
  data?: string;
}