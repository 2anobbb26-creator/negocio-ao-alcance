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

const Button = styled.button`
  padding: 10px 20px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: #fff;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s;

  &:hover { transform: translateY(-2px); }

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

    .valor {
      margin-left: auto;
    }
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

// ─── COMPONENTE ────────────────────────────────────────────
const Metas = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [metas, setMetas] = useState([]);
  const [modalMeta, setModalMeta] = useState(null);
  const [valorVenda, setValorVenda] = useState('');
  const [descricao, setDescricao] = useState('');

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

    salvarMetas(novasMetas);
    setModalMeta(null);
    setValorVenda('');
    setDescricao('');

    const meta = novasMetas.find(m => m.id === modalMeta.id);
    if (meta && meta.atual >= meta.objetivo) {
      showToast('🎉 Meta batida! Parabéns!', 'success', 3000);
    } else {
      showToast(`💰 Venda de R$ ${valor.toFixed(2)} registrada!`, 'success', 2000);
    }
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

            <ButtonRow>
              <Button onClick={() => setModalMeta(meta)}>
                💰 Registrar venda
              </Button>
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
              <ButtonGhost onClick={() => setModalMeta(null)}>
                Cancelar
              </ButtonGhost>
              <Button onClick={registrarVenda}>
                ✓ Registrar
              </Button>
            </ButtonRow>
          </Modal>
        </ModalOverlay>
      )}
    </Page>
  );
};

export default Metas;