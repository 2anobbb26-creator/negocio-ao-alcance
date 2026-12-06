import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import styled, { keyframes } from 'styled-components';
import { auth } from '../services/firebase';
import { useToast } from '../components/Toast';

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Page = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 20px 80px;

  @media (max-width: 768px) {
    padding: 24px 16px 80px;
  }

  @media (max-width: 480px) {
    padding: 20px 12px 80px;
  }
`;

const Title = styled.h1`
  font-size: 1.8rem;
  font-weight: 800;
  color: #eef4ff;
  margin: 0 0 8px;

  @media (max-width: 480px) {
    font-size: 1.4rem;
  }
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

const Card = styled.div`
  padding: 24px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 16px;
  animation: ${fadeInUp} 0.5s ease-out;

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

  @media (max-width: 480px) {
    font-size: 0.95rem;
    gap: 8px;
  }
`;

const GoalValue = styled.div`
  color: #86efac;
  font-size: 1.6rem;
  font-weight: 800;
  margin-bottom: 4px;

  @media (max-width: 480px) {
    font-size: 1.2rem;
  }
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

  @media (max-width: 480px) {
    height: 8px;
  }
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${p => p.$percent}%;
  background: linear-gradient(90deg, #4f7cff, #22c55e);
  border-radius: 999px;
  transition: width 0.6s ease;
`;

const ProgressMeta = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #a8b8d8;
  font-weight: 700;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    font-size: 0.68rem;
  }
`;

const Button = styled.button`
  padding: 12px 24px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #2563eb, #4f7cff);
  color: #fff;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s;

  &:hover { transform: translateY(-2px); }

  @media (max-width: 480px) {
    width: 100%;
    padding: 14px;
    font-size: 0.88rem;
  }
`;

const Empty = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #8899aa;

  .icon {
    font-size: 3rem;
    margin-bottom: 12px;

    @media (max-width: 480px) {
      font-size: 2.2rem;
    }
  }

  h3 {
    color: #eef4ff;
    margin: 0 0 8px;
    font-size: 1.1rem;

    @media (max-width: 480px) {
      font-size: 0.98rem;
    }
  }

  p {
    font-size: 0.85rem;
    line-height: 1.5;
    max-width: 320px;
    margin: 0 auto;

    @media (max-width: 480px) {
      font-size: 0.78rem;
    }
  }

  @media (max-width: 480px) {
    padding: 40px 14px;
  }
`;

// ─── COMPONENTE ────────────────────────────────────────────
const Metas = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [metas, setMetas] = useState([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const key = `metas_${user.uid}`;
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    setMetas(saved);
  }, []);

  const atualizarProgresso = (id, novoValor) => {
    const user = auth.currentUser;
    if (!user) return;

    const key = `metas_${user.uid}`;
    const atualizadas = metas.map(m => 
      m.id === id ? { ...m, atual: novoValor } : m
    );
    localStorage.setItem(key, JSON.stringify(atualizadas));
    setMetas(atualizadas);

    const meta = atualizadas.find(m => m.id === id);
    if (meta && meta.atual >= meta.objetivo) {
      showToast('🎉 Meta batida! Parabéns!', 'success', 3000);
    }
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
          <Button onClick={() => navigate('/ferramentas')} style={{ marginTop: 20 }}>
            Explorar negócios
          </Button>
        </Empty>
      </Page>
    );
  }

  return (
    <Page>
      <Helmet><title>Minhas Metas | Negócio ao Alcance</title></Helmet>
      <Title>🎯 Minhas Metas</Title>
      <Subtitle>Acompanhe seus objetivos de faturamento</Subtitle>

      {metas.map(meta => {
        const percent = Math.min(100, Math.round((meta.atual / meta.objetivo) * 100));
        return (
          <Card key={meta.id}>
            <GoalTitle>
              {meta.emoji} {meta.titulo}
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
          </Card>
        );
      })}
    </Page>
  );
};

export default Metas;