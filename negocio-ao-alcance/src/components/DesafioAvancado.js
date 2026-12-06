import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { auth } from '../services/firebase';
import { useToast } from './Toast';

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Container = styled.div`
  padding: 32px 28px;
  border-radius: 24px;
  background: linear-gradient(135deg, rgba(74, 140, 247, 0.12), rgba(168, 85, 247, 0.08));
  border: 1px solid rgba(74, 140, 247, 0.3);
  text-align: center;
  animation: ${fadeInUp} 0.6s ease-out;
  margin: 24px 0;

  @media (max-width: 768px) {
    padding: 24px 20px;
    border-radius: 20px;
    margin: 20px 0;
  }

  @media (max-width: 480px) {
    padding: 20px 16px;
    border-radius: 16px;
    margin: 16px 0;
  }
`;

const Icon = styled.div`
  font-size: 3rem;
  margin-bottom: 12px;

  @media (max-width: 480px) {
    font-size: 2.4rem;
    margin-bottom: 8px;
  }
`;

const Title = styled.h2`
  font-size: 1.4rem;
  font-weight: 800;
  color: #eef4ff;
  margin: 0 0 8px;

  @media (max-width: 480px) {
    font-size: 1.15rem;
  }
`;

const Subtitle = styled.p`
  color: #a8b8d8;
  font-size: 0.95rem;
  margin: 0 0 24px;
  line-height: 1.6;

  @media (max-width: 480px) {
    font-size: 0.85rem;
    margin-bottom: 18px;
  }
`;

const GoalBox = styled.div`
  display: inline-block;
  padding: 16px 28px;
  background: rgba(74, 222, 128, 0.1);
  border: 1px solid rgba(74, 222, 128, 0.3);
  border-radius: 16px;
  margin-bottom: 24px;

  @media (max-width: 480px) {
    padding: 12px 20px;
    border-radius: 12px;
    margin-bottom: 18px;
  }
`;

const GoalLabel = styled.div`
  color: #a8d5b8;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 6px;

  @media (max-width: 480px) {
    font-size: 0.65rem;
  }
`;

const GoalValue = styled.div`
  color: #86efac;
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;

  @media (max-width: 480px) {
    font-size: 1.5rem;
  }
`;

const Button = styled.button`
  padding: 14px 32px;
  border-radius: 14px;
  border: none;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: #fff;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(34, 197, 94, 0.4);
  transition: all 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 32px rgba(34, 197, 94, 0.5);
  }

  @media (max-width: 480px) {
    width: 100%;
    padding: 14px 20px;
    font-size: 0.9rem;
  }
`;

// ─── COMPONENTE ────────────────────────────────────────────
const DesafioAvancado = ({ business, onConcluir }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const aceitarDesafio = () => {
    const user = auth.currentUser;
    if (!user) return;

    const objetivo = Math.max(1000, (business.maxInvestment || 500) * 2);
    const novaMeta = {
      id: `meta_${business.id}_${Date.now()}`,
      titulo: `Faturar com ${business.name}`,
      emoji: business.image || '🎯',
      businessId: business.id,
      objetivo,
      atual: 0,
      criadaEm: Date.now(),
      prazo: Date.now() + 90 * 24 * 60 * 60 * 1000,
    };

    const key = `metas_${user.uid}`;
    const existentes = JSON.parse(localStorage.getItem(key) || '[]');
    localStorage.setItem(key, JSON.stringify([novaMeta, ...existentes]));

    showToast('🚀 Desafio aceito! Acompanhe em Minhas Metas', 'success', 3000);
    if (onConcluir) onConcluir();
    setTimeout(() => navigate('/metas'), 800);
  };

  return (
    <Container>
      <Icon>🚀</Icon>
      <Title>Desafio Avançado</Title>
      <Subtitle>
        Você concluiu o roteiro de <strong>{business.name}</strong>!<br />
        Agora que tal <strong>faturar de verdade</strong>?
      </Subtitle>

      <GoalBox>
        <GoalLabel>Meta sugerida</GoalLabel>
        <GoalValue>
          R$ {Math.max(1000, (business.maxInvestment || 500) * 2).toLocaleString('pt-BR')}
        </GoalValue>
      </GoalBox>

      <div>
        <Button onClick={aceitarDesafio}>
          🔥 Aceitar Desafio
        </Button>
      </div>
    </Container>
  );
};

export default DesafioAvancado;