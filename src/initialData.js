export const TODAY_STR = new Date().toISOString().split('T')[0];

export const INITIAL_USERS = [
  {
    idUsuario: 1,
    nome: 'Lucas Mendes',
    email: 'cliente@barberflow.com',
    senha: '123',
    telefone: '(34) 99812-3456',
    tipoPerfil: 'CLIENTE',
  },
  {
    idUsuario: 2,
    nome: 'Carlos Navalha',
    email: 'carlos@barberflow.com',
    senha: '123',
    telefone: '(34) 99711-2233',
    tipoPerfil: 'BARBEIRO',
    especialidade: 'Degradê & Barboterapia',
    ativo: true,
  },
  {
    idUsuario: 3,
    nome: 'Rafael Estilo',
    email: 'rafael@barberflow.com',
    senha: '123',
    telefone: '(34) 99655-8899',
    tipoPerfil: 'BARBEIRO',
    especialidade: 'Cortes Clássicos & Tesoura',
    ativo: true,
  },
  {
    idUsuario: 4,
    nome: 'Gestor BarberFlow',
    email: 'admin@barberflow.com',
    senha: '123',
    telefone: '(34) 3210-9900',
    tipoPerfil: 'ADMIN',
  },
];

export const INITIAL_SERVICES = [
  {
    idServico: 1,
    nome: 'Corte Cabelo Moderno',
    preco: 45.0,
    duracaoMinutos: 40,
    descricao: 'Corte completo na máquina e tesoura com acabamento na navalha e lavagem.',
    ativo: true,
  },
  {
    idServico: 2,
    nome: 'Barba Completa Terapia',
    preco: 35.0,
    duracaoMinutos: 30,
    descricao: 'Modelagem de barba com toalha quente, óleo essencial e hidratação.',
    ativo: true,
  },
  {
    idServico: 3,
    nome: 'Combo Cabelo + Barba',
    preco: 70.0,
    duracaoMinutos: 60,
    descricao: 'Pacote completo de visual: corte personalizado + barboterapia tradicional.',
    ativo: true,
  },
  {
    idServico: 4,
    nome: 'Pezinho & Sobrancelha',
    preco: 25.0,
    duracaoMinutos: 20,
    descricao: 'Alinhamento de contornos na navalha e design masculino de sobrancelha.',
    ativo: true,
  },
];

export const INITIAL_COUPONS = [
  { codigo: 'BARBER10', percentualDesconto: 10, ativo: true },
  { codigo: 'VIP20', percentualDesconto: 20, ativo: true },
];

export const INITIAL_APPOINTMENTS = [
  {
    idAgendamento: 101,
    idCliente: 1,
    idBarbeiro: 2,
    idServico: 3,
    data: TODAY_STR,
    hora: '09:00',
    status: 'CONCLUIDO',
    valorTotal: 70.0,
    cupomAplicado: null,
  },
  {
    idAgendamento: 102,
    idCliente: 1,
    idBarbeiro: 2,
    idServico: 1,
    data: TODAY_STR,
    hora: '10:20',
    status: 'CONFIRMADO',
    valorTotal: 45.0,
    cupomAplicado: null,
  },
  {
    idAgendamento: 103,
    idCliente: 1,
    idBarbeiro: 3,
    idServico: 2,
    data: TODAY_STR,
    hora: '14:00',
    status: 'CONCLUIDO',
    valorTotal: 35.0,
    cupomAplicado: null,
  },
];

export const INITIAL_BLOCKS = [
  {
    idBloqueio: 1,
    idBarbeiro: 2,
    data: TODAY_STR,
    horaInicio: '12:00',
    horaFim: '13:00',
    motivo: 'Intervalo de Almoço',
  },
];

export const TIME_SLOTS = [
  '09:00',
  '09:40',
  '10:20',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '14:40',
  '15:20',
  '16:00',
  '17:00',
  '18:00',
];
