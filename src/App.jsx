import React, { useState, useEffect } from 'react';
import {
  Scissors,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  BarChart3,
  Tag,
  Lock,
  RefreshCw,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  TODAY_STR,
  INITIAL_USERS,
  INITIAL_SERVICES,
  INITIAL_COUPONS,
  INITIAL_APPOINTMENTS,
  INITIAL_BLOCKS,
  TIME_SLOTS,
} from './initialData';

function loadState(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [users, setUsers] = useState(() => loadState('bf_users', INITIAL_USERS));
  const [services, setServices] = useState(() => loadState('bf_services', INITIAL_SERVICES));
  const [appointments, setAppointments] = useState(() =>
    loadState('bf_appointments', INITIAL_APPOINTMENTS)
  );
  const [blocks, setBlocks] = useState(() => loadState('bf_blocks', INITIAL_BLOCKS));
  const [currentUser, setCurrentUser] = useState(() => loadState('bf_currentUser', null));

  const [activeTab, setActiveTab] = useState('home');
  const [toast, setToast] = useState(null);

  useEffect(() => localStorage.setItem('bf_users', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('bf_services', JSON.stringify(services)), [services]);
  useEffect(
    () => localStorage.setItem('bf_appointments', JSON.stringify(appointments)),
    [appointments]
  );
  useEffect(() => localStorage.setItem('bf_blocks', JSON.stringify(blocks)), [blocks]);
  useEffect(
    () => localStorage.setItem('bf_currentUser', JSON.stringify(currentUser)),
    [currentUser]
  );

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const resetDemoData = () => {
    setUsers(INITIAL_USERS);
    setServices(INITIAL_SERVICES);
    setAppointments(INITIAL_APPOINTMENTS);
    setBlocks(INITIAL_BLOCKS);
    notify('Dados de demonstração restaurados com sucesso!');
  };

  // --- US01: Autenticação e Cadastro ---
  const [authMode, setAuthMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [senhaInput, setSenhaInput] = useState('');
  const [nomeInput, setNomeInput] = useState('');
  const [telefoneInput, setTelefoneInput] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const found = users.find(
      (u) => u.email.toLowerCase() === emailInput.toLowerCase() && u.senha === senhaInput
    );
    if (!found) {
      notify('E-mail ou senha inválidos.', 'error');
      return;
    }
    if (found.tipoPerfil === 'BARBEIRO' && found.ativo === false) {
      notify('Este perfil de barbeiro está inativo.', 'error');
      return;
    }
    setCurrentUser(found);
    setActiveTab(
      found.tipoPerfil === 'BARBEIRO'
        ? 'barber'
        : found.tipoPerfil === 'ADMIN'
        ? 'admin'
        : 'booking'
    );
    notify(`Bem-vindo(a), ${found.nome}!`);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (users.some((u) => u.email.toLowerCase() === emailInput.toLowerCase())) {
      notify('Este e-mail já está cadastrado.', 'error');
      return;
    }
    const newUser = {
      idUsuario: Date.now(),
      nome: nomeInput,
      email: emailInput,
      senha: senhaInput,
      telefone: telefoneInput || '(34) 99999-0000',
      tipoPerfil: 'CLIENTE',
    };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    setActiveTab('booking');
    notify('Cadastro realizado com sucesso!');
  };

  const quickLogin = (user) => {
    setCurrentUser(user);
    setActiveTab(
      user.tipoPerfil === 'BARBEIRO'
        ? 'barber'
        : user.tipoPerfil === 'ADMIN'
        ? 'admin'
        : 'booking'
    );
    notify(`Acesso rápido: ${user.nome} (${user.tipoPerfil})`);
  };

  // --- US03 & US04: Consulta e Agendamento ---
  const [selectedServiceId, setSelectedServiceId] = useState(INITIAL_SERVICES[0].idServico);
  const [selectedBarberId, setSelectedBarberId] = useState(2);
  const [selectedDate, setSelectedDate] = useState(TODAY_STR);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [rescheduleTargetId, setRescheduleTargetId] = useState(null);

  const activeBarbers = users.filter((u) => u.tipoPerfil === 'BARBEIRO' && u.ativo !== false);
  const activeServices = services.filter((s) => s.ativo !== false);

  const isSlotOccupiedOrBlocked = (barberId, dateStr, slotStr) => {
    const hasAppt = appointments.some(
      (a) =>
        a.idBarbeiro === Number(barberId) &&
        a.data === dateStr &&
        a.hora === slotStr &&
        a.status === 'CONFIRMADO' &&
        a.idAgendamento !== rescheduleTargetId
    );
    if (hasAppt) return true;

    const hasBlock = blocks.some(
      (b) =>
        b.idBarbeiro === Number(barberId) &&
        b.data === dateStr &&
        slotStr >= b.horaInicio &&
        slotStr < b.horaFim
    );
    return hasBlock;
  };

  const handleApplyCoupon = () => {
    const found = INITIAL_COUPONS.find(
      (c) => c.codigo.toUpperCase() === couponCode.trim().toUpperCase() && c.ativo
    );
    if (!found) {
      setAppliedCoupon(null);
      notify('Cupom inválido ou expirado. Tente BARBER10 ou VIP20.', 'error');
      return;
    }
    setAppliedCoupon(found);
    notify(`Cupom ${found.codigo} aplicado (${found.percentualDesconto}% de desconto)!`);
  };

  const handleConfirmBooking = () => {
    if (!currentUser || currentUser.tipoPerfil !== 'CLIENTE') {
      notify('Faça login como Cliente para confirmar um agendamento.', 'error');
      setActiveTab('auth');
      return;
    }
    if (!selectedSlot) {
      notify('Selecione um horário disponível na grade.', 'error');
      return;
    }
    const srv = services.find((s) => s.idServico === Number(selectedServiceId));
    if (!srv) return;

    if (isSlotOccupiedOrBlocked(selectedBarberId, selectedDate, selectedSlot)) {
      notify('Este horário acabou de ficar indisponível. Escolha outro.', 'error');
      return;
    }

    const discount = appliedCoupon ? (srv.preco * appliedCoupon.percentualDesconto) / 100 : 0;
    const finalPrice = Math.max(0, srv.preco - discount);

    if (rescheduleTargetId) {
      setAppointments(
        appointments.map((a) =>
          a.idAgendamento === rescheduleTargetId
            ? {
                ...a,
                idBarbeiro: Number(selectedBarberId),
                idServico: srv.idServico,
                data: selectedDate,
                hora: selectedSlot,
                valorTotal: finalPrice,
                cupomAplicado: appliedCoupon ? appliedCoupon.codigo : a.cupomAplicado,
              }
            : a
        )
      );
      setRescheduleTargetId(null);
      setSelectedSlot('');
      setAppliedCoupon(null);
      setCouponCode('');
      notify('Agendamento reagendado com sucesso!');
      setActiveTab('my-appointments');
      return;
    }

    const newAppt = {
      idAgendamento: Date.now(),
      idCliente: currentUser.idUsuario,
      idBarbeiro: Number(selectedBarberId),
      idServico: srv.idServico,
      data: selectedDate,
      hora: selectedSlot,
      status: 'CONFIRMADO',
      valorTotal: finalPrice,
      cupomAplicado: appliedCoupon ? appliedCoupon.codigo : null,
    };

    setAppointments([...appointments, newAppt]);
    setSelectedSlot('');
    setAppliedCoupon(null);
    setCouponCode('');
    notify('Agendamento confirmado! Horário reservado na agenda do barbeiro.');
    setActiveTab('my-appointments');
  };

  // --- US05: Cancelar ou Reagendar ---
  const handleCancelAppt = (idAgendamento) => {
    setAppointments(
      appointments.map((a) =>
        a.idAgendamento === idAgendamento ? { ...a, status: 'CANCELADO' } : a
      )
    );
    notify('Agendamento cancelado e horário liberado na agenda.');
  };

  const startReschedule = (appt) => {
    setRescheduleTargetId(appt.idAgendamento);
    setSelectedServiceId(appt.idServico);
    setSelectedBarberId(appt.idBarbeiro);
    setSelectedDate(appt.data);
    setSelectedSlot('');
    setActiveTab('booking');
    notify('Selecione a nova data e horário para concluir o reagendamento.');
  };

  // --- US07 & US08: Ações do Barbeiro ---
  const [barberDateFilter, setBarberDateFilter] = useState(TODAY_STR);
  const [blockDate, setBlockDate] = useState(TODAY_STR);
  const [blockStart, setBlockStart] = useState('12:00');
  const [blockEnd, setBlockEnd] = useState('13:00');
  const [blockReason, setBlockReason] = useState('Intervalo / Almoço');

  const handleUpdateApptStatus = (idAgendamento, novoStatus) => {
    setAppointments(
      appointments.map((a) =>
        a.idAgendamento === idAgendamento ? { ...a, status: novoStatus } : a
      )
    );
    notify(`Status atualizado para ${novoStatus}.`);
  };

  const handleCreateBlock = (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.tipoPerfil !== 'BARBEIRO') return;
    if (blockStart >= blockEnd) {
      notify('A hora de término deve ser maior que a hora de início.', 'error');
      return;
    }

    // Extensão 5a do UC005: Verificar conflito com agendamentos confirmados
    const conflict = appointments.find(
      (a) =>
        a.idBarbeiro === currentUser.idUsuario &&
        a.data === blockDate &&
        a.status === 'CONFIRMADO' &&
        a.hora >= blockStart &&
        a.hora < blockEnd
    );

    if (conflict) {
      const cli = users.find((u) => u.idUsuario === conflict.idCliente);
      notify(
        `Conflito detectado (UC005 - 5a): já existe agendamento confirmado às ${conflict.hora} para ${
          cli ? cli.nome : 'Cliente'
        }.`,
        'error'
      );
      return;
    }

    const newBlock = {
      idBloqueio: Date.now(),
      idBarbeiro: currentUser.idUsuario,
      data: blockDate,
      horaInicio: blockStart,
      horaFim: blockEnd,
      motivo: blockReason,
    };
    setBlocks([...blocks, newBlock]);
    notify('Bloqueio de agenda registrado com sucesso!');
  };

  const handleDeleteBlock = (idBloqueio) => {
    setBlocks(blocks.filter((b) => b.idBloqueio !== idBloqueio));
    notify('Bloqueio removido.');
  };

  // --- US09, US10, US11: Ações do Administrador ---
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvPrice, setNewSrvPrice] = useState('');
  const [newSrvDuration, setNewSrvDuration] = useState('30');
  const [newSrvDesc, setNewSrvDesc] = useState('');

  const [newBarberName, setNewBarberName] = useState('');
  const [newBarberEmail, setNewBarberEmail] = useState('');
  const [newBarberSpec, setNewBarberSpec] = useState('');

  const [reportStart, setReportStart] = useState('2026-01-01');
  const [reportEnd, setReportEnd] = useState('2026-12-31');
  const [reportBarberFilter, setReportBarberFilter] = useState('ALL');

  const handleAddService = (e) => {
    e.preventDefault();
    if (!newSrvName || !newSrvPrice) return;
    const srv = {
      idServico: Date.now(),
      nome: newSrvName,
      preco: parseFloat(newSrvPrice),
      duracaoMinutos: parseInt(newSrvDuration, 10) || 30,
      descricao: newSrvDesc || 'Serviço especializado BarberFlow.',
      ativo: true,
    };
    setServices([...services, srv]);
    setNewSrvName('');
    setNewSrvPrice('');
    setNewSrvDesc('');
    notify('Novo serviço adicionado ao catálogo!');
  };

  const toggleServiceActive = (idServico) => {
    setServices(
      services.map((s) => (s.idServico === idServico ? { ...s, ativo: !s.ativo } : s))
    );
    notify('Disponibilidade do serviço atualizada.');
  };

  const handleAddBarber = (e) => {
    e.preventDefault();
    if (!newBarberName || !newBarberEmail) return;
    const barber = {
      idUsuario: Date.now(),
      nome: newBarberName,
      email: newBarberEmail,
      senha: '123',
      telefone: '(34) 99000-0000',
      tipoPerfil: 'BARBEIRO',
      especialidade: newBarberSpec || 'Corte & Barba',
      ativo: true,
    };
    setUsers([...users, barber]);
    setNewBarberName('');
    setNewBarberEmail('');
    setNewBarberSpec('');
    notify('Barbeiro cadastrado na equipe (senha padrão: 123).');
  };

  const toggleBarberActive = (idUsuario) => {
    setUsers(
      users.map((u) => (u.idUsuario === idUsuario ? { ...u, ativo: !u.ativo } : u))
    );
    notify('Status do profissional atualizado.');
  };

  // Cálculo do Relatório Financeiro (US11)
  const completedAppts = appointments.filter((a) => {
    const inPeriod = a.data >= reportStart && a.data <= reportEnd;
    const matchBarber =
      reportBarberFilter === 'ALL' || a.idBarbeiro === Number(reportBarberFilter);
    return a.status === 'CONCLUIDO' && inPeriod && matchBarber;
  });

  const grossRevenue = completedAppts.reduce((acc, cur) => acc + cur.valorTotal, 0);
  const averageTicket = completedAppts.length > 0 ? grossRevenue / completedAppts.length : 0;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      {/* Notificação Flutuante */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-red-950/95 border-red-700 text-red-200'
              : 'bg-emerald-950/95 border-emerald-700 text-emerald-200'
          }`}
        >
          {toast.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Navbar */}
      <header className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="p-2 rounded-lg bg-amber-500 text-zinc-950">
              <Scissors size={22} />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                Barber<span className="text-amber-400">Flow</span>
              </span>
              <p className="text-[11px] text-zinc-400">Gestão & Agendamento Inteligente</p>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'home'
                  ? 'bg-amber-500 text-zinc-950 font-semibold'
                  : 'text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              Início & Catálogo
            </button>

            <button
              onClick={() => setActiveTab('booking')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'booking'
                  ? 'bg-amber-500 text-zinc-950 font-semibold'
                  : 'text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              Agendar Horário
            </button>

            {currentUser?.tipoPerfil === 'CLIENTE' && (
              <button
                onClick={() => setActiveTab('my-appointments')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'my-appointments'
                    ? 'bg-amber-500 text-zinc-950 font-semibold'
                    : 'text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                Meus Agendamentos
              </button>
            )}

            {currentUser?.tipoPerfil === 'BARBEIRO' && (
              <button
                onClick={() => setActiveTab('barber')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'barber'
                    ? 'bg-amber-500 text-zinc-950 font-semibold'
                    : 'text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                Agenda do Barbeiro
              </button>
            )}

            {currentUser?.tipoPerfil === 'ADMIN' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'admin'
                    ? 'bg-amber-500 text-zinc-950 font-semibold'
                    : 'text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                Painel Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="flex items-center gap-2 bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-700">
                <User size={15} className="text-amber-400" />
                <div className="text-xs">
                  <p className="font-semibold text-zinc-100">{currentUser.nome}</p>
                  <p className="text-[10px] text-amber-400">{currentUser.tipoPerfil}</p>
                </div>
                <button
                  onClick={() => {
                    setCurrentUser(null);
                    setActiveTab('auth');
                  }}
                  title="Sair / Trocar Perfil"
                  className="ml-2 text-zinc-400 hover:text-red-400"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab('auth')}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition"
              >
                Entrar / Trocar Perfil
              </button>
            )}
          </div>
        </div>

        {/* Barra de Acesso Rápido para Demonstração */}
        <div className="bg-zinc-950 border-t border-zinc-800/80 px-4 py-1.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-amber-400 font-medium">Acesso Rápido (Demo MVP):</span>
              {users.slice(0, 4).map((u) => (
                <button
                  key={u.idUsuario}
                  onClick={() => quickLogin(u)}
                  className={`px-2 py-0.5 rounded border transition ${
                    currentUser?.idUsuario === u.idUsuario
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-700 hover:border-zinc-500 text-zinc-300'
                  }`}
                >
                  {u.tipoPerfil}: {u.nome.split(' ')[0]}
                </button>
              ))}
            </div>
            <button
              onClick={resetDemoData}
              className="flex items-center gap-1 text-zinc-400 hover:text-amber-400 transition"
            >
              <RefreshCw size={12} /> Resetar Dados
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {/* TELA 1: HOME & CATÁLOGO (US02) */}
        {activeTab === 'home' && (
          <div className="space-y-10">
            <section className="rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950/30 border border-zinc-800 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 max-w-xl">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
                  Agendamento Online Sem Filas
                </span>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
                  Escolha seu Barbeiro e Horário em Poucos Cliques.
                </h1>
                <p className="text-zinc-400 text-sm md:text-base">
                  Disponibilidade em tempo real, zero conflito de horários e atendimento pontual.
                  Use o cupom <strong className="text-amber-400">BARBER10</strong> na sua primeira
                  reserva.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('booking')}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition"
                  >
                    Fazer Agendamento
                  </button>
                  <button
                    onClick={() => setActiveTab('auth')}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-sm border border-zinc-700 transition"
                  >
                    Área do Profissional / Admin
                  </button>
                </div>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-5 w-full md:w-80 space-y-3 text-sm">
                <h3 className="font-bold text-amber-400 flex items-center gap-2">
                  <MapPin size={16} /> Unidade Uberlândia
                </h3>
                <p className="text-zinc-400 text-xs">
                  Av. João Naves de Ávila, 2121 — Santa Mônica, Uberlândia - MG
                </p>
                <div className="border-t border-zinc-800 pt-3 space-y-1 text-xs text-zinc-300">
                  <p>
                    <strong>Seg a Sáb:</strong> 09:00 às 19:00
                  </p>
                  <p className="flex items-center gap-1.5 text-zinc-400">
                    <Phone size={13} /> (34) 3210-9900
                  </p>
                </div>
              </div>
            </section>

            {/* Catálogo Público de Serviços (US02) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Catálogo de Serviços (US02)</h2>
                  <p className="text-xs text-zinc-400">
                    Selecione um serviço abaixo para iniciar seu agendamento
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeServices.map((srv) => (
                  <div
                    key={srv.idServico}
                    className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 p-5 flex flex-col justify-between transition"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 flex items-center gap-1">
                          <Clock size={12} className="text-amber-400" /> {srv.duracaoMinutos} min
                        </span>
                        <span className="text-lg font-extrabold text-amber-400">
                          R$ {srv.preco.toFixed(2)}
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-base">{srv.nome}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{srv.descricao}</p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedServiceId(srv.idServico);
                        setActiveTab('booking');
                      }}
                      className="mt-5 w-full py-2 rounded-lg bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-zinc-200 font-semibold text-xs transition"
                    >
                      Agendar este serviço
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TELA 2: LOGIN / CADASTRO (US01) */}
        {activeTab === 'auth' && (
          <div className="max-w-md mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
            <div className="flex rounded-lg bg-zinc-950 p-1 border border-zinc-800">
              <button
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-2 text-xs font-bold rounded-md transition ${
                  authMode === 'login' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400'
                }`}
              >
                Entrar (Login)
              </button>
              <button
                onClick={() => setAuthMode('register')}
                className={`flex-1 py-2 text-xs font-bold rounded-md transition ${
                  authMode === 'register' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400'
                }`}
              >
                Criar Conta Cliente
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <h2 className="text-lg font-bold text-white">Autenticação de Usuário (US01)</h2>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">E-mail</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="cliente@barberflow.com"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Senha</label>
                  <input
                    type="password"
                    required
                    value={senhaInput}
                    onChange={(e) => setSenhaInput(e.target.value)}
                    placeholder="123"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm"
                >
                  Entrar no Sistema
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <h2 className="text-lg font-bold text-white">Novo Cadastro de Cliente (US01)</h2>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={nomeInput}
                    onChange={(e) => setNomeInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">E-mail</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={telefoneInput}
                    onChange={(e) => setTelefoneInput(e.target.value)}
                    placeholder="(34) 99999-9999"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Senha</label>
                  <input
                    type="password"
                    required
                    value={senhaInput}
                    onChange={(e) => setSenhaInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm"
                >
                  Cadastrar e Acessar
                </button>
              </form>
            )}
          </div>
        )}

        {/* TELA 3: FLUXO DE AGENDAMENTO (US03, US04, UC001, UC010) */}
        {activeTab === 'booking' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">
                    {rescheduleTargetId
                      ? 'Reagendar Compromisso (US05)'
                      : 'Novo Agendamento (US03 & US04)'}
                  </h2>
                  {rescheduleTargetId && (
                    <button
                      onClick={() => setRescheduleTargetId(null)}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Cancelar reagendamento
                    </button>
                  )}
                </div>

                {/* Passo 1: Serviço */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    1. Escolha o Serviço
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {activeServices.map((srv) => (
                      <button
                        key={srv.idServico}
                        type="button"
                        onClick={() => setSelectedServiceId(srv.idServico)}
                        className={`p-3 rounded-xl border text-left transition ${
                          Number(selectedServiceId) === srv.idServico
                            ? 'bg-amber-500/15 border-amber-500 text-white'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex justify-between font-bold text-sm">
                          <span>{srv.nome}</span>
                          <span className="text-amber-400">R$ {srv.preco.toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{srv.duracaoMinutos} minutos</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Passo 2: Barbeiro */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    2. Escolha o Profissional
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {activeBarbers.map((barber) => (
                      <button
                        key={barber.idUsuario}
                        type="button"
                        onClick={() => {
                          setSelectedBarberId(barber.idUsuario);
                          setSelectedSlot('');
                        }}
                        className={`p-3 rounded-xl border text-left flex items-center gap-3 transition ${
                          Number(selectedBarberId) === barber.idUsuario
                            ? 'bg-amber-500/15 border-amber-500 text-white'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-amber-400">
                          {barber.nome.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{barber.nome}</p>
                          <p className="text-xs text-zinc-400">{barber.especialidade}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Passo 3: Data e Grade de Horários */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      3. Data e Grade de Horários Disponíveis
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      min={TODAY_STR}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setSelectedSlot('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const unavailable = isSlotOccupiedOrBlocked(
                        selectedBarberId,
                        selectedDate,
                        slot
                      );
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={unavailable}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2.5 rounded-lg text-sm font-semibold border transition ${
                            unavailable
                              ? 'bg-zinc-950/60 border-zinc-800/60 text-zinc-600 cursor-not-allowed line-through'
                              : isSelected
                              ? 'bg-amber-500 border-amber-400 text-zinc-950 shadow-lg'
                              : 'bg-sky-950/40 border-sky-700/60 text-sky-300 hover:bg-sky-900/50'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-4 text-[11px] text-zinc-400 pt-1">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-sky-700 inline-block"></span> Livre
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block"></span>{' '}
                      Selecionado
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-zinc-800 inline-block"></span>{' '}
                      Ocupado / Bloqueado
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Resumo da Reserva + Cupom (UC010) */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 h-fit space-y-5">
              <h3 className="text-lg font-bold text-white border-b border-zinc-800 pb-3">
                Resumo do Agendamento
              </h3>

              {(() => {
                const srv = services.find((s) => s.idServico === Number(selectedServiceId));
                const barber = users.find((u) => u.idUsuario === Number(selectedBarberId));
                const basePrice = srv ? srv.preco : 0;
                const discount = appliedCoupon
                  ? (basePrice * appliedCoupon.percentualDesconto) / 100
                  : 0;
                const finalPrice = Math.max(0, basePrice - discount);

                return (
                  <div className="space-y-4 text-sm">
                    <div className="space-y-2 text-zinc-300">
                      <p className="flex justify-between">
                        <span className="text-zinc-400">Serviço:</span>
                        <span className="font-semibold">{srv?.nome}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-zinc-400">Profissional:</span>
                        <span className="font-semibold">{barber?.nome}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-zinc-400">Data:</span>
                        <span className="font-semibold">{selectedDate}</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="text-zinc-400">Horário:</span>
                        <span className="font-semibold text-amber-400">
                          {selectedSlot || 'Não selecionado'}
                        </span>
                      </p>
                    </div>

                    {/* Extensão UC010: Aplicar Cupom */}
                    <div className="border-t border-zinc-800 pt-3 space-y-2">
                      <label className="text-xs text-zinc-400 flex items-center gap-1">
                        <Tag size={13} className="text-amber-400" /> Cupom Promocional (UC010)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Ex: BARBER10"
                          className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-xs uppercase"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold"
                        >
                          Aplicar
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-zinc-800 pt-3 space-y-1">
                      {appliedCoupon && (
                        <p className="flex justify-between text-xs text-emerald-400">
                          <span>Desconto ({appliedCoupon.codigo}):</span>
                          <span>- R$ {discount.toFixed(2)}</span>
                        </p>
                      )}
                      <p className="flex justify-between text-base font-extrabold text-white pt-1">
                        <span>Total a Pagar:</span>
                        <span className="text-amber-400">R$ {finalPrice.toFixed(2)}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmBooking}
                      className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm transition"
                    >
                      {rescheduleTargetId ? 'Confirmar Reagendamento' : 'Confirmar Agendamento'}
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* TELA 4: MEUS AGENDAMENTOS DO CLIENTE (US05) */}
        {activeTab === 'my-appointments' && currentUser && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Meus Agendamentos (US05)</h2>
                <p className="text-xs text-zinc-400">
                  Gerencie, reagende ou cancele seus horários reservados
                </p>
              </div>
              <button
                onClick={() => setActiveTab('booking')}
                className="px-4 py-2 rounded-lg bg-amber-500 text-zinc-950 font-bold text-xs"
              >
                + Novo Agendamento
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {appointments
                .filter((a) => a.idCliente === currentUser.idUsuario)
                .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
                .map((appt) => {
                  const srv = services.find((s) => s.idServico === appt.idServico);
                  const barber = users.find((u) => u.idUsuario === appt.idBarbeiro);
                  return (
                    <div
                      key={appt.idAgendamento}
                      className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              appt.status === 'CONFIRMADO'
                                ? 'bg-sky-500/20 text-sky-300'
                                : appt.status === 'CONCLUIDO'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-red-500/20 text-red-300'
                            }`}
                          >
                            {appt.status}
                          </span>
                          <span className="font-bold text-amber-400 text-sm">
                            R$ {appt.valorTotal.toFixed(2)}
                          </span>
                        </div>
                        <h3 className="font-bold text-white text-base">{srv?.nome}</h3>
                        <p className="text-xs text-zinc-400">
                          Profissional: <strong className="text-zinc-200">{barber?.nome}</strong>
                        </p>
                        <p className="text-xs text-zinc-300 flex items-center gap-2">
                          <Calendar size={14} className="text-amber-400" /> {appt.data} às{' '}
                          <strong>{appt.hora}</strong>
                        </p>
                      </div>

                      {appt.status === 'CONFIRMADO' && (
                        <div className="flex gap-2 border-t border-zinc-800 pt-3">
                          <button
                            onClick={() => startReschedule(appt)}
                            className="flex-1 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white"
                          >
                            Reagendar
                          </button>
                          <button
                            onClick={() => handleCancelAppt(appt.idAgendamento)}
                            className="flex-1 py-2 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-800/60 text-xs font-semibold text-red-200"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* TELA 5: PAINEL DO BARBEIRO (US06, US07, US08) */}
        {activeTab === 'barber' && currentUser?.tipoPerfil === 'BARBEIRO' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Agenda Diária (US06 & US07) */}
            <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Minha Agenda — {currentUser.nome} (US06)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Gerencie atendimentos e atualize o status de conclusão ou ausência (US07)
                  </p>
                </div>
                <input
                  type="date"
                  value={barberDateFilter}
                  onChange={(e) => setBarberDateFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-sm"
                />
              </div>

              {(() => {
                const myAppts = appointments
                  .filter(
                    (a) => a.idBarbeiro === currentUser.idUsuario && a.data === barberDateFilter
                  )
                  .sort((a, b) => a.hora.localeCompare(b.hora));

                if (myAppts.length === 0) {
                  return (
                    <p className="text-sm text-zinc-400 py-8 text-center">
                      Nenhum agendamento registrado para esta data.
                    </p>
                  );
                }

                return (
                  <div className="space-y-3">
                    {myAppts.map((appt) => {
                      const cli = users.find((u) => u.idUsuario === appt.idCliente);
                      const srv = services.find((s) => s.idServico === appt.idServico);
                      return (
                        <div
                          key={appt.idAgendamento}
                          className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-amber-400">
                                {appt.hora}
                              </span>
                              <span className="font-bold text-white text-sm">
                                {cli?.nome || 'Cliente'}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  appt.status === 'CONFIRMADO'
                                    ? 'bg-sky-500/20 text-sky-300'
                                    : appt.status === 'CONCLUIDO'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-red-500/20 text-red-300'
                                }`}
                              >
                                {appt.status}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400">
                              {srv?.nome} • R$ {appt.valorTotal.toFixed(2)}
                            </p>
                          </div>

                          {appt.status === 'CONFIRMADO' && (
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  handleUpdateApptStatus(appt.idAgendamento, 'CONCLUIDO')
                                }
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                              >
                                Concluir
                              </button>
                              <button
                                onClick={() =>
                                  handleUpdateApptStatus(appt.idAgendamento, 'AUSENTE')
                                }
                                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-red-900/70 text-zinc-300 hover:text-red-200 text-xs font-semibold"
                              >
                                Falta
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Bloqueio de Horários (US08 / UC005) */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5 h-fit">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Lock size={18} className="text-amber-400" /> Bloquear Horário (US08)
              </h3>
              <form onSubmit={handleCreateBlock} className="space-y-3 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Data do Bloqueio</label>
                  <input
                    type="date"
                    required
                    value={blockDate}
                    onChange={(e) => setBlockDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-zinc-400 mb-1">Início</label>
                    <input
                      type="time"
                      required
                      value={blockStart}
                      onChange={(e) => setBlockStart(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Fim</label>
                    <input
                      type="time"
                      required
                      value={blockEnd}
                      onChange={(e) => setBlockEnd(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Motivo</label>
                  <input
                    type="text"
                    required
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="Ex: Almoço, Folga, Curso"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold"
                >
                  Registrar Bloqueio
                </button>
              </form>

              <div className="border-t border-zinc-800 pt-4 space-y-2">
                <p className="text-xs font-bold text-zinc-400">Bloqueios Vigentes</p>
                {blocks
                  .filter((b) => b.idBarbeiro === currentUser.idUsuario)
                  .map((b) => (
                    <div
                      key={b.idBloqueio}
                      className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-zinc-200">{b.motivo}</p>
                        <p className="text-zinc-400">
                          {b.data} ({b.horaInicio} - {b.horaFim})
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteBlock(b.idBloqueio)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* TELA 6: PAINEL DO ADMINISTRADOR (US09, US10, US11) */}
        {activeTab === 'admin' && currentUser?.tipoPerfil === 'ADMIN' && (
          <div className="space-y-8">
            {/* Relatório Financeiro (US11 / UC009) */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <BarChart3 size={20} className="text-amber-400" /> Relatório de Faturamento
                    (US11)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Consolidado de atendimentos com status CONCLUÍDO no período selecionado
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="date"
                    value={reportStart}
                    onChange={(e) => setReportStart(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <span>até</span>
                  <input
                    type="date"
                    value={reportEnd}
                    onChange={(e) => setReportEnd(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <select
                    value={reportBarberFilter}
                    onChange={(e) => setReportBarberFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700"
                  >
                    <option value="ALL">Todos os Barbeiros</option>
                    {users
                      .filter((u) => u.tipoPerfil === 'BARBEIRO')
                      .map((b) => (
                        <option key={b.idUsuario} value={b.idUsuario}>
                          {b.nome}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-xs text-zinc-400">Faturamento Bruto Total</p>
                  <p className="text-2xl font-extrabold text-amber-400 mt-1">
                    R$ {grossRevenue.toFixed(2)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-xs text-zinc-400">Atendimentos Concluídos</p>
                  <p className="text-2xl font-extrabold text-white mt-1">
                    {completedAppts.length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-xs text-zinc-400">Ticket Médio</p>
                  <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                    R$ {averageTicket.toFixed(2)}
                  </p>
                </div>
              </div>
            </section>

            {/* Gestão de Serviços (US09) & Gestão de Equipe (US10) */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* US09: Serviços */}
              <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Edit3 size={18} className="text-amber-400" /> Gestão do Catálogo (US09)
                </h3>

                <form onSubmit={handleAddService} className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Nome do Serviço"
                    value={newSrvName}
                    onChange={(e) => setNewSrvName(e.target.value)}
                    className="col-span-2 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Preço (R$)"
                    value={newSrvPrice}
                    onChange={(e) => setNewSrvPrice(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Duração (min)"
                    value={newSrvDuration}
                    onChange={(e) => setNewSrvDuration(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <input
                    type="text"
                    placeholder="Descrição breve"
                    value={newSrvDesc}
                    onChange={(e) => setNewSrvDesc(e.target.value)}
                    className="col-span-2 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <button
                    type="submit"
                    className="col-span-2 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold flex items-center justify-center gap-1"
                  >
                    <Plus size={15} /> Adicionar Serviço
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {services.map((s) => (
                    <div
                      key={s.idServico}
                      className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">
                          {s.nome}{' '}
                          {!s.ativo && <span className="text-red-400 text-[10px]">(Inativo)</span>}
                        </p>
                        <p className="text-zinc-400">
                          R$ {s.preco.toFixed(2)} • {s.duracaoMinutos} min
                        </p>
                      </div>
                      <button
                        onClick={() => toggleServiceActive(s.idServico)}
                        className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                      >
                        {s.ativo ? 'Inativar' : 'Ativar'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* US10: Equipe de Barbeiros */}
              <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck size={18} className="text-amber-400" /> Gestão da Equipe (US10)
                </h3>

                <form onSubmit={handleAddBarber} className="space-y-2 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Nome do Barbeiro"
                    value={newBarberName}
                    onChange={(e) => setNewBarberName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="email"
                      required
                      placeholder="E-mail de acesso"
                      value={newBarberEmail}
                      onChange={(e) => setNewBarberEmail(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                    />
                    <input
                      type="text"
                      placeholder="Especialidade"
                      value={newBarberSpec}
                      onChange={(e) => setNewBarberSpec(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-700"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold flex items-center justify-center gap-1"
                  >
                    <Plus size={15} /> Cadastrar Barbeiro
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {users
                    .filter((u) => u.tipoPerfil === 'BARBEIRO')
                    .map((b) => (
                      <div
                        key={b.idUsuario}
                        className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-white">
                            {b.nome}{' '}
                            {b.ativo === false && (
                              <span className="text-red-400 text-[10px]">(Inativo)</span>
                            )}
                          </p>
                          <p className="text-zinc-400">
                            {b.email} • {b.especialidade}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleBarberActive(b.idUsuario)}
                          className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                        >
                          {b.ativo === false ? 'Reativar' : 'Inativar'}
                        </button>
                      </div>
                    ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-4 text-center text-xs text-zinc-500">
        BarberFlow MVP • Engenharia de Software (FACOM31501) — UFU
      </footer>
    </div>
  );
}
