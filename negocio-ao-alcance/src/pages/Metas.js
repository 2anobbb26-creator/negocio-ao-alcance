import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import styled, { keyframes } from 'styled-components';
import confetti from 'canvas-confetti';
import { auth } from '../services/firebase';
import { useToast } from '../components/Toast';

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.08); }
`;

const brilhoDeslizante = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`;

const Page = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 20px 80px;

  @media (max-width: 768px) { padding: 24px 16px 80px; }
  @media (max-width: 480px) { padding: 20px 12px 80px; }
`;

const Title = styled.h1`
  font-size: 1.8rem;
  font-weight: 800;
  color: #eef4ff;
  margin: 0 0 8px;

  @media (max-width: 480px) { font-size: 1.4rem; }
`;

const Subtitle = styled.p`
  color: #a8b8d8;
  font-size: 0.95rem;
  margin: 0 0 28px;

  @media (max-width: 480px) {
    font-size: 0.85rem;
    margin-bottom: 20px;
  }
`;

const SectionTitle = styled.h2`
  color: #fbbf24;
  font-size: 1.1rem;
  font-weight: 800;
  margin: 32px 0 16px;
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 480px) {
    font-size: 0.95rem;
    margin: 24px 0 12px;
  }
`;

const Card = styled.div`
  padding: 24px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 16px;
  animation: ${fadeInUp} 0.5s ease-out;
  transition: all 0.3s;

  @media (max-width: 480px) {
    padding: 18px 16px;
    border-radius: 16px;
    margin-bottom: 12px;
  }
`;

const GoalTitle = styled.h3`
  color: #eef4ff;
  font-size: 1.1rem;
  margin: 0 0 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    font-size: 0.95rem;
    gap: 8px;
  }
`;

const BadgeBonus = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  background: rgba(74, 222, 128, 0.15);
  border: 1px solid rgba(74, 222, 128, 0.4);
  border-radius: 999px;
  color: #4ade80;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  animation: ${pulse} 2s infinite;

  @media (max-width: 480px) {
    font-size: 0.55rem;
    padding: 2px 8px;
  }
`;

const GoalValue = styled.div`
  color: #86efac;
  font-size: 1.6rem;
  font-weight: 800;
  margin-bottom: 4px;

  @media (max-width: 480px) { font-size: 1.2rem; }
`;

const GoalMeta = styled.div`
  color: #8899aa;
  font-size: 0.85rem;
  margin-bottom: 16px;

  @media (max-width: 480px) {
    font-size: 0.75rem;
    margin-bottom: 12px;
  }
`;

const ProgressBar = styled.div`
  height: 10px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 10px;

  @media (max-width: 480px) { height: 8px; }
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${p => p.$percent}%;
  background: ${p => p.$concluida
    ? 'linear-gradient(90deg, #fbbf24, #f59e0b)'
    : 'linear-gradient(90deg, #4f7cff, #22c55e)'};
  border-radius: 999px;
  transition: width 0.6s ease;
  box-shadow: ${p => p.$concluida
    ? '0 0 12px rgba(251, 191, 36, 0.5)'
    : 'none'};
`;

const ProgressMeta = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #a8b8d8;
  font-weight: 700;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 480px) { font-size: 0.68rem; }
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 6px;
  }
`;

// 🟢 NOVO VISUAL DO BOTÃO DE REGISTRAR VENDA
const ButtonVenda = styled.button`
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid rgba(34, 197, 94, 0.4);
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(22, 163, 74, 0.1));
  color: #4ade80;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  letter-spacing: 0.03em;

  svg {
    width: 18px;
    height: 18px;
  }

  &:hover {
    background: linear-gradient(135deg, #22c55e, #16a34a);
    color: #fff;
    border-color: transparent;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(34, 197, 94, 0.4);
  }

  &:active { transform: translateY(0) scale(0.98); }

  @media (max-width: 480px) {
    width: 100%;
    padding: 14px;
    font-size: 0.85rem;
  }
`;

const ButtonGold = styled.button`
  padding: 10px 20px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: #0a1530;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 8px 24px rgba(251, 191, 36, 0.4);

  &:hover {
    background: linear-gradient(135deg, #fcd34d, #fbbf24);
    box-shadow: 0 12px 32px rgba(251, 191, 36, 0.6);
    transform: translateY(-2px);
  }

  @media (max-width: 480px) {
    width: 100%;
    padding: 12px;
    font-size: 0.82rem;
  }
`;

const ButtonGhost = styled.button`
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  color: #a8b8d8;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;

  &:hover { background: rgba(255, 255, 255, 0.05); color: #fff; }

  @media (max-width: 480px) {
    width: 100%;
    padding: 12px;
    font-size: 0.82rem;
  }
`;

const HistoryList = styled.div`
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const HistoryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(74, 140, 247, 0.05);
  border: 1px solid rgba(74, 140, 247, 0.1);
  border-radius: 10px;
  font-size: 0.82rem;
  color: #a8b8d8;

  .desc {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .valor {
    color: #86efac;
    font-weight: 800;
    white-space: nowrap;
  }

  .excluir {
    background: transparent;
    border: none;
    color: #f87171;
    cursor: pointer;
    font-size: 0.8rem;
    padding: 4px 8px;
    border-radius: 6px;
    transition: background 0.2s;

    &:hover { background: rgba(239, 68, 68, 0.15); }
  }

  @media (max-width: 480px) {
    font-size: 0.75rem;
    padding: 8px 10px;
  }

  @media (max-width: 360px) {
    flex-wrap: wrap;

    .desc {
      width: 100%;
      white-space: normal;
      margin-bottom: 4px;
    }

    .valor { margin-left: auto; }
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: ${fadeInUp} 0.2s ease-out;

  @media (max-width: 480px) {
    align-items: flex-end;
    padding: 0;
  }
`;

const Modal = styled.div`
  background: linear-gradient(145deg, #0d1b3e 0%, #0a1530 100%);
  border: 1px solid rgba(74, 140, 247, 0.3);
  border-radius: 20px;
  padding: 28px;
  max-width: 420px;
  width: 100%;

  @media (max-width: 480px) {
    border-radius: 20px 20px 0 0;
    padding: 24px 20px calc(24px + env(safe-area-inset-bottom, 0px));
    max-height: 90vh;
    overflow-y: auto;
  }
`;

const ModalParabens = styled(Modal)`
  border: 1px solid rgba(251, 191, 36, 0.5);
  text-align: center;
  box-shadow: 0 0 60px rgba(251, 191, 36, 0.3);
`;

const IconeGrande = styled.div`
  font-size: 3.5rem;
  margin-bottom: 12px;
  animation: ${pulse} 1.5s ease-in-out infinite;

  @media (max-width: 480px) { font-size: 2.8rem; }
`;

const TituloParabens = styled.h2`
  color: #fbbf24;
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0 0 12px;

  @media (max-width: 480px) { font-size: 1.2rem; }
`;

const TextoParabens = styled.p`
  color: #a8b8d8;
  font-size: 0.9rem;
  margin: 0 0 8px;
  line-height: 1.5;

  strong { color: #eef4ff; }

  @media (max-width: 480px) { font-size: 0.82rem; }
`;

const NovoDesafioBox = styled.div`
  margin: 20px 0;
  padding: 16px;
  background: rgba(251, 191, 36, 0.08);
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 14px;

  .label {
    color: #fbbf24;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 6px;
  }

  .value {
    color: #fbbf24;
    font-size: 1.6rem;
    font-weight: 800;
  }

  .bonus {
    font-size: 0.75rem;
    color: #86efac;
    margin-top: 4px;
  }

  @media (max-width: 480px) {
    padding: 12px;
    .value { font-size: 1.3rem; }
  }
`;

const ModalTitle = styled.h3`
  color: #eef4ff;
  font-size: 1.15rem;
  margin: 0 0 8px;
  font-weight: 800;

  @media (max-width: 480px) { font-size: 1rem; }
`;

const ModalText = styled.p`
  color: #a8b8d8;
  font-size: 0.85rem;
  margin: 0 0 20px;
  line-height: 1.5;

  @media (max-width: 480px) { font-size: 0.8rem; }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
`;

const Label = styled.label`
  color: #a8b8d8;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const Input = styled.input`
  padding: 13px 16px;
  background: rgba(10, 21, 48, 0.7);
  border: 1.5px solid rgba(74, 140, 247, 0.2);
  border-radius: 11px;
  color: #e8eef7;
  font-size: 0.95rem;
  font-family: inherit;
  outline: none;
  transition: all 0.2s;

  &:focus {
    border-color: rgba(74, 140, 247, 0.5);
    box-shadow: 0 0 0 4px rgba(74, 140, 247, 0.1);
  }

  &::placeholder { color: #556677; }
`;

const Empty = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #8899aa;

  .icon { font-size: 3rem; margin-bottom: 12px; }
  h3 { color: #eef4ff; margin: 0 0 8px; }
  p { font-size: 0.85rem; line-height: 1.5; max-width: 320px; margin: 0 auto; }

  @media (max-width: 480px) {
    padding: 40px 14px;
    .icon { font-size: 2.2rem; }
    h3 { font-size: 0.98rem; }
    p { font-size: 0.78rem; }
  }
`;

// ─── ESTILOS TECNOLÓGICOS PARA METAS CONCLUÍDAS ─────────────────
const CardTecnologico = styled.div`
  position: relative;
  background: linear-gradient(145deg, rgba(15, 23, 42, 0.95), rgba(2, 6, 23, 0.98));
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 20px;
  overflow: hidden;
  box-shadow: 0 0 40px rgba(251, 191, 36, 0.1);
  transition: all 0.3s ease;

  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, #fbbf24, transparent);
    opacity: 0.8;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: 
      linear-gradient(rgba(251, 191, 36, 0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(251, 191, 36, 0.03) 1px, transparent 1px);
    background-size: 20px 20px;
    pointer-events: none;
    z-index: 0;
  }

  @media (max-width: 480px) {
    padding: 18px;
    border-radius: 16px;
  }
`;

const HeaderTec = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  position: relative;
  z-index: 1;
  flex-wrap: wrap;

  @media (max-width: 480px) { gap: 8px; }
`;

const IconeTec = styled.div`
  font-size: 1.8rem;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 12px;

  @media (max-width: 480px) {
    width: 40px;
    height: 40px;
    font-size: 1.4rem;
  }
`;

const TituloTec = styled.h3`
  flex: 1;
  color: #eef4ff;
  font-size: 1.15rem;
  font-weight: 800;
  margin: 0;
  letter-spacing: 0.02em;

  @media (max-width: 480px) { font-size: 1rem; }
`;

const BadgeTec = styled.span`
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: #0a1530;
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.3);
  white-space: nowrap;
`;

const ValoresTec = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 16px;
  position: relative;
  z-index: 1;
  flex-wrap: wrap;
  gap: 10px;
`;

const ValorAtingido = styled.div`
  color: #fbbf24;
  font-size: 1.8rem;
  font-weight: 800;
  line-height: 1.1;
  
  span {
    color: rgba(251, 191, 36, 0.5);
    font-size: 1rem;
    font-weight: 600;
    margin-left: 8px;
  }

  @media (max-width: 480px) {
    font-size: 1.4rem;
    span { font-size: 0.85rem; }
  }
`;

const DataTec = styled.div`
  color: #8899aa;
  font-size: 0.8rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;

  @media (max-width: 480px) { font-size: 0.75rem; }
`;

const ProgressoBarra = styled.div`
  height: 12px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
  border: 1px solid rgba(251, 191, 36, 0.2);
`;

const ProgressoPreenchido = styled.div`
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #f59e0b, #fbbf24, #fde047);
  border-radius: 999px;
  position: relative;
`;

const BrilhoEfeito = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  animation: ${brilhoDeslizante} 2s infinite linear;
  border-radius: 999px;
`;

const HistoricoVendas = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
`;

const ItemVenda = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  font-size: 0.85rem;

  .desc { color: #a8b8d8; }
  .valor { color: #86efac; font-weight: 800; }

  @media (max-width: 480px) {
    font-size: 0.75rem;
    padding: 8px 10px;
  }
`;

const AcaoTec = styled.div`
  position: relative;
  z-index: 1;
`;

const ButtonGoldTec = styled.button`
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid rgba(251, 191, 36, 0.5);
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.15), rgba(245, 158, 11, 0.1));
  color: #fbbf24;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  &:hover {
    background: linear-gradient(135deg, #fbbf24, #f59e0b);
    color: #0a1530;
    box-shadow: 0 8px 24px rgba(251, 191, 36, 0.4);
    transform: translateY(-2px);
  }

  &:active { transform: translateY(0); }
`;

// ─── COMPONENTE ────────────────────────────────────────────
const Metas = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [metas, setMetas] = useState([]);
  const [modalMeta, setModalMeta] = useState(null);
  const [valorVenda, setValorVenda] = useState('');
  const [descricao, setDescricao] = useState('');
  const [metaBatida, setMetaBatida] = useState(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const key = `metas_${user.uid}`;
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    setMetas(saved);
  }, []);

  const salvarMetas = (novasMetas) => {
    const user = auth.currentUser;
    if (!user) return;
    const key = `metas_${user.uid}`;
    localStorage.setItem(key, JSON.stringify(novasMetas));
    setMetas(novasMetas);
  };

  const dispararConfete = () => {
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#fbbf24', '#22c55e', '#4f7cff', '#a855f7'],
    });
    setTimeout(() => {
      confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0 }, colors: ['#fbbf24', '#22c55e'] });
      confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1 }, colors: ['#fbbf24', '#a855f7'] });
    }, 250);
  };

  const calcularProximoObjetivo = (metaAtual) => {
    const proximo = metaAtual.objetivo * 2.5;
    if (proximo < 1000) return Math.ceil(proximo / 100) * 100;
    if (proximo < 10000) return Math.ceil(proximo / 500) * 500;
    return Math.ceil(proximo / 1000) * 1000;
  };

  const aceitarDesafioDeMeta = (metaConcluida) => {
    const novoObjetivo = calcularProximoObjetivo(metaConcluida);
    
    // 🔥 BÔNUS DE INÍCIO (10% do objetivo anterior para dar um empurrãozinho)
    const bonusInicio = Math.floor(metaConcluida.objetivo * 0.1);

    // Limpa o título para não ficar "Superar Superar..."
    const tituloLimpo = metaConcluida.titulo.replace(/^Superar\s+/i, '');
    const tituloNovo = `Superar ${tituloLimpo}`;

    const novaMeta = {
      id: `meta_${Date.now()}`,
      titulo: tituloNovo,
      emoji: metaConcluida.emoji || '🚀',
      businessId: metaConcluida.businessId,
      objetivo: novoObjetivo,
      atual: bonusInicio, 
      bonusInicio: bonusInicio, // Salva para exibir o badge
      criadaEm: Date.now(),
      prazo: Date.now() + 90 * 24 * 60 * 60 * 1000,
      vendas: [],
      desafioAnterior: metaConcluida.objetivo,
    };

    const user = auth.currentUser;
    if (!user) return;
    const key = `metas_${user.uid}`;
    
    // Remove a meta antiga e adiciona a nova no topo
    const novasMetas = metas.filter(m => m.id !== metaConcluida.id);
    novasMetas.unshift(novaMeta);
    
    localStorage.setItem(key, JSON.stringify(novasMetas));
    setMetas(novasMetas);
    
    showToast(`🚀 Desafio aceito! Você já começou com R$ ${bonusInicio.toLocaleString('pt-BR')} de bônus!`, 'success', 4000);
  };

  const registrarVenda = () => {
    if (!modalMeta) return;
    const valor = parseFloat(valorVenda.replace(',', '.')) || 0;
    if (valor <= 0) {
      showToast('⚠️ Digite um valor válido', 'warning');
      return;
    }

    const novasMetas = metas.map(m => {
      if (m.id !== modalMeta.id) return m;
      const novaVenda = {
        id: `venda_${Date.now()}`,
        valor,
        descricao: descricao || 'Venda',
        data: Date.now(),
      };
      return {
        ...m,
        atual: m.atual + valor,
        vendas: [...(m.vendas || []), novaVenda],
      };
    });

    const meta = novasMetas.find(m => m.id === modalMeta.id);
    const bateuMeta = meta && meta.atual >= meta.objetivo && !meta.concluida;

    if (bateuMeta) {
      const atualizadas = novasMetas.map(m =>
        m.id === meta.id ? { ...m, concluida: true, concluidaEm: Date.now() } : m
      );
      salvarMetas(atualizadas);
      setMetaBatida(meta);
      dispararConfete();
    } else {
      salvarMetas(novasMetas);
      showToast(`💰 Venda de R$ ${valor.toFixed(2)} registrada!`, 'success', 2000);
    }

    setModalMeta(null);
    setValorVenda('');
    setDescricao('');
  };

  const excluirVenda = (metaId, vendaId) => {
    const novasMetas = metas.map(m => {
      if (m.id !== metaId) return m;
      const venda = (m.vendas || []).find(v => v.id === vendaId);
      return {
        ...m,
        atual: Math.max(0, m.atual - (venda?.valor || 0)),
        vendas: (m.vendas || []).filter(v => v.id !== vendaId),
      };
    });
    salvarMetas(novasMetas);
    showToast('🗑️ Venda removida', 'info');
  };

  if (metas.length === 0) {
    return (
      <Page>
        <Helmet><title>Minhas Metas | Negócio ao Alcance</title></Helmet>
        <Title>🎯 Minhas Metas</Title>
        <Subtitle>Acompanhe seus objetivos de faturamento</Subtitle>
        <Empty>
          <div className="icon">🎯</div>
          <h3>Nenhuma meta ainda</h3>
          <p>Conclua o roteiro de um negócio para desbloquear seu primeiro desafio!</p>
          <ButtonGold onClick={() => navigate('/ferramentas')} style={{ marginTop: 20 }}>
            Explorar negócios
          </ButtonGold>
        </Empty>
      </Page>
    );
  }

  const metasAtivas = metas.filter(m => !m.concluida);
  const metasConcluidas = metas.filter(m => m.concluida);

  return (
    <Page>
      <Helmet><title>Minhas Metas | Negócio ao Alcance</title></Helmet>
      <Title>🎯 Minhas Metas</Title>
      <Subtitle>Acompanhe seus objetivos de faturamento</Subtitle>

      {/* Metas ativas */}
      {metasAtivas.map(meta => {
        const percent = Math.min(100, Math.round((meta.atual / meta.objetivo) * 100));
        return (
          <Card key={meta.id}>
            <GoalTitle>
              {meta.emoji} {meta.titulo}
              {meta.bonusInicio && (
                <BadgeBonus>✨ + R$ {meta.bonusInicio.toLocaleString('pt-BR')} Bônus</BadgeBonus>
              )}
            </GoalTitle>
            <GoalValue>
              R$ {meta.atual.toLocaleString('pt-BR')} / R$ {meta.objetivo.toLocaleString('pt-BR')}
            </GoalValue>
            <GoalMeta>
              Criada em {new Date(meta.criadaEm).toLocaleDateString('pt-BR')}
              {meta.prazo && ` · Prazo: ${new Date(meta.prazo).toLocaleDateString('pt-BR')}`}
            </GoalMeta>

            <ProgressBar>
              <ProgressFill $percent={percent} />
            </ProgressBar>
            <ProgressMeta>
              <span>{percent}% concluído</span>
              <span>Faltam R$ {(meta.objetivo - meta.atual).toLocaleString('pt-BR')}</span>
            </ProgressMeta>

            <ButtonRow>
              <ButtonVenda onClick={() => setModalMeta(meta)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                Registrar venda
              </ButtonVenda>
            </ButtonRow>

            {meta.vendas && meta.vendas.length > 0 && (
              <HistoryList>
                {meta.vendas.slice().reverse().map(venda => (
                  <HistoryItem key={venda.id}>
                    <span className="desc">{venda.descricao}</span>
                    <span className="valor">+ R$ {venda.valor.toFixed(2)}</span>
                    <button
                      className="excluir"
                      onClick={() => excluirVenda(meta.id, venda.id)}
                      title="Excluir venda"
                    >
                      ✕
                    </button>
                  </HistoryItem>
                ))}
              </HistoryList>
            )}
          </Card>
        );
      })}

      {/* Metas concluídas */}
      {metasConcluidas.length > 0 && (
        <>
          <SectionTitle>🏆 Metas Concluídas</SectionTitle>
          {metasConcluidas.map(meta => (
            <CardTecnologico key={meta.id}>
              <HeaderTec>
                <IconeTec>{meta.emoji}</IconeTec>
                <TituloTec>{meta.titulo}</TituloTec>
                <BadgeTec>✅ Concluída</BadgeTec>
              </HeaderTec>

              <ValoresTec>
                <ValorAtingido>
                  R$ {meta.atual.toLocaleString('pt-BR')}
                  <span>/ R$ {meta.objetivo.toLocaleString('pt-BR')}</span>
                </ValorAtingido>
                <DataTec>
                  📅 {new Date(meta.concluidaEm).toLocaleDateString('pt-BR')}
                </DataTec>
              </ValoresTec>

              <ProgressoBarra>
                <ProgressoPreenchido />
                <BrilhoEfeito />
              </ProgressoBarra>

              <HistoricoVendas>
                {meta.vendas?.map(venda => (
                  <ItemVenda key={venda.id}>
                    <span className="desc">{venda.descricao}</span>
                    <span className="valor">+ R$ {venda.valor.toFixed(2)}</span>
                  </ItemVenda>
                ))}
              </HistoricoVendas>

              <AcaoTec>
                <ButtonGoldTec onClick={() => aceitarDesafioDeMeta(meta)}>
                  🚀 Aceitar novo desafio
                </ButtonGoldTec>
              </AcaoTec>
            </CardTecnologico>
          ))}
        </>
      )}

      {/* Modal de registrar venda */}
      {modalMeta && (
        <ModalOverlay onClick={() => setModalMeta(null)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>💰 Registrar venda</ModalTitle>
            <ModalText>
              Meta: <strong>{modalMeta.titulo}</strong><br />
              Atual: R$ {modalMeta.atual.toLocaleString('pt-BR')} / R$ {modalMeta.objetivo.toLocaleString('pt-BR')}
            </ModalText>

            <Field>
              <Label>Valor da venda (R$)</Label>
              <Input
                type="text"
                placeholder="Ex: 150"
                value={valorVenda}
                onChange={(e) => setValorVenda(e.target.value.replace(/[^0-9,.]/g, ''))}
                autoFocus
              />
            </Field>

            <Field>
              <Label>Descrição (opcional)</Label>
              <Input
                type="text"
                placeholder="Ex: Bolo de chocolate"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </Field>

            <ButtonRow>
              <ButtonGhost onClick={() => setModalMeta(null)}>Cancelar</ButtonGhost>
              <ButtonVenda onClick={registrarVenda} style={{ flex: 1 }}>
                ✓ Registrar
              </ButtonVenda>
            </ButtonRow>
          </Modal>
        </ModalOverlay>
      )}

      {/* Modal de meta batida + desbloqueio */}
      {metaBatida && (
        <ModalOverlay onClick={() => setMetaBatida(null)}>
          <ModalParabens onClick={(e) => e.stopPropagation()}>
            <IconeGrande>🎉</IconeGrande>
            <TituloParabens>Meta Batida!</TituloParabens>
            <TextoParabens>
              Você faturou <strong>R$ {metaBatida.objetivo.toLocaleString('pt-BR')}</strong> com{' '}
              <strong>{metaBatida.titulo}</strong>!
            </TextoParabens>
            <TextoParabens>
              Em apenas <strong>{Math.ceil((Date.now() - metaBatida.criadaEm) / 86400000)} dias</strong>.
            </TextoParabens>

            <NovoDesafioBox>
              <div className="label">🎁 Desbloqueado</div>
              <div className="value">
                R$ {calcularProximoObjetivo(metaBatida).toLocaleString('pt-BR')}
              </div>
              <div className="bonus">
                + Bônus de início: R$ {Math.floor(metaBatida.objetivo * 0.1).toLocaleString('pt-BR')}!
              </div>
            </NovoDesafioBox>

            <ButtonGold onClick={() => {
              aceitarDesafioDeMeta(metaBatida);
              setMetaBatida(null);
            }}>
              🚀 Aceitar novo desafio
            </ButtonGold>

            <ButtonGhost onClick={() => setMetaBatida(null)} style={{ marginTop: 8 }}>
              Depois
            </ButtonGhost>
          </ModalParabens>
        </ModalOverlay>
      )}
    </Page>
  );
};

export default Metas;