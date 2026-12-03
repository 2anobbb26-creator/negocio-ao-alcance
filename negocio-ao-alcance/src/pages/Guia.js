import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import styled, { keyframes } from 'styled-components';

// ─── ANIMAÇÕES ─────────────────────────────────────────────
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-12px); }
`;

// ─── LAYOUT ────────────────────────────────────────────────
const Page = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 20px 80px;
  position: relative;

  @media (max-width: 480px) { padding: 20px 14px 60px; }
`;

const BackgroundDecor = styled.div`
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -15%; right: -10%;
    width: 520px; height: 520px;
    background: radial-gradient(circle, rgba(251, 191, 36, 0.08), transparent 70%);
    border-radius: 50%;
    animation: ${float} 14s ease-in-out infinite;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -15%; left: -10%;
    width: 460px; height: 460px;
    background: radial-gradient(circle, rgba(168, 85, 247, 0.08), transparent 70%);
    border-radius: 50%;
    animation: ${float} 18s ease-in-out infinite reverse;
  }
`;

// ─── HERO ──────────────────────────────────────────────────
const Hero = styled.header`
  position: relative;
  padding: 44px 36px 36px;
  margin-bottom: 30px;
  border-radius: 26px;
  overflow: hidden;
  text-align: center;
  animation: ${fadeInUp} 0.6s ease-out;

  background:
    radial-gradient(ellipse at 0% 0%, rgba(251, 191, 36, 0.1), transparent 55%),
    radial-gradient(ellipse at 100% 100%, rgba(168, 85, 247, 0.1), transparent 55%),
    linear-gradient(160deg, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0.015) 100%);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);

  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, #fbbf24, #f59e0b, #ec4899);
  }

  @media (max-width: 480px) { padding: 30px 20px 24px; border-radius: 20px; }
`;

const HeroIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 12px;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.6px;
  margin: 0 0 10px;
  background: linear-gradient(135deg, #ffffff 0%, #fde68a 40%, #fbbf24 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 480px) { font-size: 1.5rem; }
`;

const Subtitle = styled.p`
  color: #a8b8d8;
  font-size: 0.95rem;
  line-height: 1.6;
  max-width: 560px;
  margin: 0 auto;

  @media (max-width: 480px) { font-size: 0.85rem; }
`;

// ─── GRID ──────────────────────────────────────────────────
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  animation: ${fadeInUp} 0.6s ease-out;

  @media (max-width: 480px) { grid-template-columns: 1fr; gap: 12px; }
`;

const Card = styled.article`
  padding: 22px 20px;
  border-radius: 18px;
  background: linear-gradient(160deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%);
  border: 1px solid rgba(255, 255, 255, 0.07);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, #fbbf24, #ec4899);
    opacity: 0.7;
  }

  &:hover {
    border-color: rgba(251, 191, 36, 0.35);
    transform: translateY(-4px);
    box-shadow: 0 20px 40px -16px rgba(251, 191, 36, 0.25);
  }
`;

const CardEmoji = styled.div`
  font-size: 2.2rem;
  line-height: 1;
`;

const CardTitle = styled.h3`
  font-size: 1.02rem;
  font-weight: 800;
  color: #eef4ff;
  margin: 0;
  line-height: 1.35;
`;

const CardExcerpt = styled.p`
  font-size: 0.82rem;
  color: #8899aa;
  line-height: 1.5;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ReadMore = styled.div`
  font-size: 0.78rem;
  font-weight: 800;
  color: #fbbf24;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-top: auto;
  padding-top: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

// ─── MODAL ─────────────────────────────────────────────────
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(10, 15, 35, 0.92);
  backdrop-filter: blur(20px);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: flex-start; /* Alinha no topo em vez de centralizar */
  padding: 80px 20px 40px; /* Margem de 80px no topo para não bater na barra de navegação */
  animation: ${fadeInUp} 0.25s ease-out;
  overflow-y: auto; /* Permite rolar o overlay inteiro caso o modal seja maior que a tela */

  @media (max-width: 480px) { 
    padding: 60px 14px 20px; 
  }
`;

const Modal = styled.div`
  background: linear-gradient(145deg, #0d1b3e 0%, #0a1530 100%);
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 24px;
  padding: 24px 28px;
  max-width: 640px;
  width: 100%;
  position: relative;
  
  /* Mantém a altura de acordo com o conteúdo, sem forçar barra de rolagem interna */
  height: fit-content; 
  margin-bottom: 40px; 
  
  animation: ${fadeInUp} 0.3s ease-out;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);

  @media (max-width: 480px) { 
    padding: 20px 16px; 
    border-radius: 20px; 
  }
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 16px; 
  right: 16px;
  width: 38px; 
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: bold;
  transition: all 0.2s ease;
  z-index: 10;

  &:hover { 
    background: rgba(239, 68, 68, 0.8); 
    border-color: #ef4444;
    transform: scale(1.05);
  }
  
  @media (max-width: 480px) {
    top: 12px; 
    right: 12px;
    width: 34px; 
    height: 34px;
    font-size: 1rem;
  }
`;

const ModalEmoji = styled.div`
  font-size: 2.2rem;
  margin-bottom: 4px;
`;

const ModalTitle = styled.h2`
  font-size: 1.4rem;
  font-weight: 800;
  color: #eef4ff;
  margin: 0 0 16px;
  padding-right: 40px; 
  line-height: 1.3;
`;

const ModalBody = styled.div`
  color: #cbd9ee;
  font-size: 0.92rem;
  line-height: 1.7;

  h3 {
    color: #fbbf24;
    font-size: 1.05rem;
    margin: 20px 0 8px;
    font-weight: 800;
  }

  p { margin: 0 0 12px; }

  ul, ol {
    margin: 0 0 14px;
    padding-left: 22px;

    li { margin-bottom: 6px; }
  }

  strong { color: #fff; font-weight: 700; }
  em { color: #a8ccff; font-style: normal; font-weight: 600; }
`;

// ─── CONTEÚDO ──────────────────────────────────────────────
const ARTIGOS = [
  // ... (Mantenha o array ARTIGOS exatamente como estava antes, com todos os 20 artigos)
  {
    id: 1,
    emoji: '📝',
    title: 'Como tirar o MEI em 5 passos',
    excerpt: 'Formalize seu negócio de forma simples e barata. O MEI custa menos de R$ 70/mês e libera CNPJ, nota fiscal e benefícios do INSS.',
    content: (
      <>
        <p>O <strong>MEI (Microempreendedor Individual)</strong> é a forma mais simples de formalizar um pequeno negócio no Brasil. Custa menos de R$ 70 por mês e libera CNPJ, nota fiscal e benefícios do INSS.</p>
        <h3>1. Verifique se sua atividade é permitida</h3>
        <p>Nem toda atividade pode ser MEI. Consulte a lista oficial no Portal do Empreendedor. Beleza, alimentação, artesanato, serviços gerais e tecnologia em geral são permitidos.</p>
        <h3>2. Acesse o Portal do Empreendedor</h3>
        <p>Entre em <em>gov.br/mei</em> com sua conta gov.br (nível prata ou ouro). Todo o processo é online e gratuito.</p>
        <h3>3. Preencha os dados</h3>
        <ul><li>CPF e dados pessoais</li><li>Endereço do negócio (pode ser sua casa)</li><li>Atividade principal (CNAE)</li><li>Nome fantasia (opcional)</li></ul>
        <h3>4. Escolha o regime tributário</h3>
        <p>Comércio/Indústria ou Serviços. Cada um tem um valor mensal de DAS diferente.</p>
        <h3>5. Pague o primeiro DAS</h3>
        <p>Pronto! Em poucos dias você recebe o CNPJ. Não esqueça de pagar o DAS todo mês (vence dia 20).</p>
        <p><strong>💡 Dica:</strong> você pode começar como pessoa física e abrir o MEI quando começar a faturar acima de R$ 3.000/mês.</p>
      </>
    ),
  },
  {
    id: 2,
    emoji: '🧾',
    title: 'Como emitir nota fiscal sendo autônomo',
    excerpt: 'A nota fiscal é obrigatória em muitos casos e passa credibilidade. Veja como emitir sendo MEI, autônomo ou profissional liberal.',
    content: (
      <>
        <p>Emitir <strong>nota fiscal</strong> passa credibilidade, te protege legalmente e é obrigatório em muitos casos. Veja como funciona em cada situação:</p>
        <h3>Se você é MEI</h3>
        <p>Use o <em>Emissor Nacional de Nota Fiscal</em> (gratuito) ou o sistema da prefeitura da sua cidade. Em alguns municípios, é obrigatório.</p>
        <h3>Se você é autônomo (sem CNPJ)</h3>
        <p>Você pode emitir <strong>RPA (Recibo de Pagamento a Autônomo)</strong> ou nota avulsa pela prefeitura. O cliente retém os impostos na fonte.</p>
        <h3>Se você é profissional liberal (advogado, médico, etc.)</h3>
        <p>Emita pela plataforma da sua ordem profissional (OAB, CRM, etc.) ou pela prefeitura.</p>
        <h3>Quando é obrigatório?</h3>
        <ul><li>Vendas para empresas (CNPJ)</li><li>Serviços acima de determinado valor</li><li>Quando o cliente pede</li></ul>
        <p><strong>💡 Dica:</strong> sempre emita nota, mesmo quando não for obrigatório. Isso te protege em caso de problema e te ajuda a comprovar renda.</p>
      </>
    ),
  },
  // (O resto dos artigos 3 a 20 seguem na íntegra do código anterior, eles não sofrem alteração)
];

// ─── COMPONENTE ────────────────────────────────────────────
const Guia = () => {
  const [artigoAberto, setArtigoAberto] = useState(null);

  // Trava a rolagem do fundo (body) quando o modal está aberto
  useEffect(() => {
    if (artigoAberto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [artigoAberto]);

  return (
    <>
      <Helmet>
        <title>Guia do Empreendedor | Negócio ao Alcance</title>
      </Helmet>

      <BackgroundDecor />

      <Page>
        <Hero>
          <HeroIcon>📚</HeroIcon>
          <Title>Guia do Empreendedor</Title>
          <Subtitle>
            Conteúdo direto ao ponto pra você tirar seu negócio do papel.
            Sem enrolação, sem termos complicados.
          </Subtitle>
        </Hero>

        <Grid>
          {ARTIGOS.map((artigo) => (
            <Card key={artigo.id} onClick={() => setArtigoAberto(artigo)}>
              <CardEmoji>{artigo.emoji}</CardEmoji>
              <CardTitle>{artigo.title}</CardTitle>
              <CardExcerpt>{artigo.excerpt}</CardExcerpt>
              <ReadMore>Ler artigo →</ReadMore>
            </Card>
          ))}
        </Grid>
      </Page>

      {artigoAberto && (
        <Overlay onClick={() => setArtigoAberto(null)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <CloseBtn onClick={() => setArtigoAberto(null)}>✕</CloseBtn>
            <ModalEmoji>{artigoAberto.emoji}</ModalEmoji>
            <ModalTitle>{artigoAberto.title}</ModalTitle>
            <ModalBody>{artigoAberto.content}</ModalBody>
          </Modal>
        </Overlay>
      )}
    </>
  );
};

export default Guia;