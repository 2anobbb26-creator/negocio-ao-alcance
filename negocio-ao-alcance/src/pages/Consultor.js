import React, { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import styled, { keyframes } from 'styled-components';
import { useToast } from '../components/Toast';

// ─── ANIMAÇÕES ─────────────────────────────────────────────
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.05); }
`;

// ─── LAYOUT ────────────────────────────────────────────────
const Page = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 20px 80px;
`;

const Hero = styled.header`
  position: relative;
  padding: 44px 36px 36px;
  margin-bottom: 24px;
  border-radius: 26px;
  text-align: center;
  overflow: hidden;
  animation: ${fadeInUp} 0.6s ease-out;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);

  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, #4f7cff, #a855f7);
  }
`;

const HeroIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 10px;
  animation: ${pulse} 3s ease-in-out infinite;
`;

const Title = styled.h1`
  font-size: 1.8rem;
  font-weight: 800;
  margin: 0 0 8px;
  background: linear-gradient(135deg, #ffffff 0%, #d0e0ff 40%, #7eb8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  color: #a8b8d8;
  font-size: 0.95rem;
  margin: 0 auto;
  max-width: 500px;
`;

// ─── ABAS ──────────────────────────────────────────────────
const TabsContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  overflow-x: auto;
  padding-bottom: 6px;
  
  &::-webkit-scrollbar { height: 4px; }
  &::-webkit-scrollbar-thumb { background: rgba(74, 140, 247, 0.3); border-radius: 4px; }
`;

const Tab = styled.button`
  padding: 12px 18px;
  border-radius: 12px;
  border: 1px solid ${p => p.$active ? 'rgba(74, 140, 247, 0.6)' : 'rgba(255, 255, 255, 0.05)'};
  background: ${p => p.$active ? 'rgba(74, 140, 247, 0.15)' : 'rgba(255, 255, 255, 0.02)'};
  color: ${p => p.$active ? '#fff' : '#8899aa'};
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;

  &:hover { background: rgba(74, 140, 247, 0.1); }
`;

const Card = styled.section`
  padding: 28px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  animation: ${fadeInUp} 0.4s ease-out;
`;

const CardTitle = styled.h3`
  font-size: 1.15rem;
  color: #eef4ff;
  margin: 0 0 20px;
  font-weight: 800;
`;

// ─── CHAT (MENTOR) ─────────────────────────────────────────
const ChatWindow = styled.div`
  height: 450px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: rgba(10, 21, 48, 0.4);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  margin-bottom: 16px;

  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(74, 140, 247, 0.3); border-radius: 6px; }
`;

const Message = styled.div`
  display: flex;
  gap: 12px;
  max-width: 85%;
  align-self: ${p => p.$isUser ? 'flex-end' : 'flex-start'};
  flex-direction: ${p => p.$isUser ? 'row-reverse' : 'row'};
  animation: ${fadeInUp} 0.3s ease-out;
`;

const Avatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 1.1rem;
  background: ${p => p.$isUser ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'linear-gradient(135deg, #4f7cff, #7eb8ff)'};
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const Bubble = styled.div`
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 0.9rem;
  line-height: 1.5;
  background: ${p => p.$isUser ? 'rgba(168, 85, 247, 0.15)' : 'rgba(74, 140, 247, 0.1)'};
  color: #e8eef7;
  border: 1px solid ${p => p.$isUser ? 'rgba(168, 85, 247, 0.3)' : 'rgba(74, 140, 247, 0.2)'};
  border-top-right-radius: ${p => p.$isUser ? '4px' : '16px'};
  border-top-left-radius: ${p => p.$isUser ? '16px' : '4px'};
  white-space: pre-wrap;
`;

const SuggestionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const SuggestionChip = styled.button`
  padding: 8px 14px;
  background: rgba(74, 140, 247, 0.08);
  border: 1px solid rgba(74, 140, 247, 0.2);
  border-radius: 100px;
  color: #a8ccff;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(74, 140, 247, 0.2);
    color: #fff;
  }
`;

const InputRow = styled.div`
  display: flex;
  gap: 10px;
`;

const ChatInput = styled.input`
  flex: 1;
  padding: 14px 20px;
  background: rgba(10, 21, 48, 0.8);
  border: 1.5px solid rgba(74, 140, 247, 0.3);
  border-radius: 100px;
  color: #e8eef7;
  font-family: inherit;
  font-size: 0.95rem;
  outline: none;
  transition: all 0.25s;

  &:focus { border-color: rgba(74, 140, 247, 0.7); }
  &::placeholder { color: #556677; }
`;

const SendBtn = styled.button`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #2563eb, #4f7cff);
  color: #fff;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4);
  transition: all 0.2s;

  &:hover { transform: scale(1.05); }
  svg { width: 20px; height: 20px; margin-left: -2px; }
`;

// ─── CHECKLIST ─────────────────────────────────────────────
const ProgressCircleWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 30px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 480px) { flex-direction: column; text-align: center; }
`;

const ProgressCircle = styled.div`
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  position: relative;
  background: conic-gradient(#22c55e ${p => p.$percent * 3.6}deg, rgba(255,255,255,0.05) 0deg);
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    inset: 8px;
    border-radius: 50%;
    background: #0d1b3e;
  }
`;

const ProgressText = styled.div`
  position: relative;
  z-index: 1;
  font-size: 1.5rem;
  font-weight: 800;
  color: #fff;
`;

const ProgressInfo = styled.div`
  h4 { color: #fff; font-size: 1.2rem; margin: 0 0 4px; }
  p { color: #8899aa; font-size: 0.9rem; margin: 0; line-height: 1.5; }
`;

const CheckList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const CheckItem = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid ${p => p.$checked ? 'rgba(34, 197, 94, 0.4)' : 'rgba(255, 255, 255, 0.08)'};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover { background: rgba(255, 255, 255, 0.04); }
`;

const Checkbox = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  flex-shrink: 0;
  border: 2px solid ${p => p.$checked ? '#22c55e' : 'rgba(255,255,255,0.2)'};
  background: ${p => p.$checked ? '#22c55e' : 'transparent'};
  display: grid;
  place-items: center;
  transition: all 0.2s;

  svg { width: 14px; height: 14px; color: #fff; stroke-width: 3; }
`;

const CheckContent = styled.div`
  flex: 1;
  strong {
    display: block;
    color: ${p => p.$checked ? '#86efac' : '#e8eef7'};
    font-size: 0.95rem;
    margin-bottom: 4px;
    text-decoration: ${p => p.$checked ? 'line-through' : 'none'};
  }
  span { color: #8899aa; font-size: 0.82rem; line-height: 1.4; display: block; }
`;

// ─── BASE DE CONHECIMENTO (MENTOR) ─────────────────────────
const CONHECIMENTO = [
  // ─── CONVERSAS CASUAIS ──────────────────────────────────
  {
    keywords: ['oi', 'ola', 'olá', 'bom dia', 'boa tarde', 'boa noite', 'eae', 'e ai', 'tudo bem', 'opa'],
    pergunta: 'Saudação',
    resposta: 'Olá! 👋 Que bom te ver por aqui. Sou seu Mentor Virtual e estou pronto para tirar suas dúvidas sobre empreendedorismo.\n\nVocê pode perguntar sobre:\n• MEI e CNPJ\n• Precificação\n• Nota fiscal\n• Como conseguir clientes\n• Fluxo de caixa\n\nComo posso te ajudar hoje?'
  },
  {
    keywords: ['obrigado', 'obrigada', 'valeu', 'vlw', 'brigado', 'brigada', 'agradeco', 'agradeço'],
    pergunta: 'Agradecimento',
    resposta: 'Por nada! 😊 Estou sempre aqui se precisar. Continue firme no seu negócio, cada passo conta! 🚀'
  },
  {
    keywords: ['tchau', 'ate logo', 'até logo', 'falou', 'flw', 'adeus', 'ate mais', 'até mais'],
    pergunta: 'Despedida',
    resposta: 'Até logo! 👋 Volte sempre que precisar. Sucesso no seu empreendimento! 💙'
  },

  // ─── DÚVIDAS DE NEGÓCIO CLÁSSICAS ─────────────────────────
  {
    keywords: ['mei', 'abrir mei', 'microempreendedor', 'cnpj', 'formalizar'],
    pergunta: 'Como abrir um MEI?',
    resposta: 'O MEI custa menos de R$ 70/mês e libera CNPJ, nota fiscal e INSS.\n\nPara abrir:\n1) Acesse gov.br/mei\n2) Preencha seus dados\n3) Escolha a atividade (CNAE)\n4) Pague o primeiro DAS\n\nÉ tudo online e gratuito!'
  },
  {
    keywords: ['nota fiscal', 'emitir nota', 'rpa', 'emissor', 'nf'],
    pergunta: 'Como emitir nota fiscal?',
    resposta: 'Se você é MEI, use o Emissor Nacional de Nota Fiscal (grátis).\n\nSe é autônomo, pode emitir RPA pela prefeitura.\n\nEmita sempre, mesmo quando não for obrigatório: protege você e comprova renda.'
  },
  {
    keywords: ['preço', 'precificar', 'quanto cobrar', 'preço de custo', 'margem', 'lucro', 'valor'],
    pergunta: 'Como precificar meu serviço?',
    resposta: 'A fórmula é:\n\n(Custos diretos + Mão de obra + Custos fixos) ÷ (1 − Margem)\n\nExemplo: se gasta R$ 20 de material, R$ 80 de mão de obra e R$ 15 de custos fixos, e quer 40% de margem:\n(20+80+15) ÷ (1-0,4) = R$ 191,67'
  },
  {
    keywords: ['cliente', 'primeiro cliente', 'vender', 'conseguir clientes', 'clientes', 'vendas'],
    pergunta: 'Como conseguir os primeiros clientes?',
    resposta: 'Comece com quem você conhece (amigos, família), monte um Instagram simples, entre em grupos do bairro, ofereça um desconto agressivo em troca de depoimento e faça parcerias.\n\nMeta realista: 3 clientes na 1ª semana, 10 no primeiro mês.'
  },
  {
    keywords: ['separar', 'finanças', 'conta', 'dinheiro', 'pj', 'pf', 'organizar'],
    pergunta: 'Como separar finanças pessoais e do negócio?',
    resposta: 'Abra uma conta PJ grátis (Nubank, Inter, Cora), defina seu pró-labore mensal, registre tudo em planilha ou app, reserve 10% para emergência e separe o valor dos impostos.\n\nTrate seu negócio como um cliente.'
  },
  {
    keywords: ['instagram', 'vender no instagram', 'redes sociais', 'postar'],
    pergunta: 'Como vender pelo Instagram?',
    resposta: 'Bio que vende (o que faz + como comprar), destaques organizados (Produtos, Depoimentos, Como funciona), conteúdo que gera desejo, CTA em todo post ("Chama no Direct") e responda rápido!\n\nO Direct é sua loja.'
  },
  {
    keywords: ['fluxo de caixa', 'organizar dinheiro', 'controle', 'planilha'],
    pergunta: 'Como organizar o fluxo de caixa?',
    resposta: 'Registre todo dinheiro que entra e sai (planilha ou app), separe por categoria (Vendas, Materiais, Impostos), projete os próximos 30 dias e reserve 30 min toda sexta-feira para atualizar.\n\nÉ o hábito que salva empresas.'
  },
  {
    keywords: ['mvp', 'mínimo viável', 'validar', 'testar', 'protótipo'],
    pergunta: 'O que é MVP?',
    resposta: 'MVP é a versão mais simples do negócio que já permite testar se as pessoas querem comprar.\n\nEx: se quer fazer bolos, venda para 5 vizinhos antes de comprar a batedeira profissional.\n\nConverse com 10 pessoas; se 3 disserem "eu compraria", é sinal verde.'
  },
  {
    keywords: ['cliente difícil', 'reclamação', 'insatisfeito', 'reclamar', 'problema'],
    pergunta: 'Como lidar com clientes difíceis?',
    resposta: '1) Respire antes de responder\n2) Escute sem interromper\n3) Use a fórmula "Empatia + Solução"\n4) Seja firme mas educado\n5) Saiba dizer "não" se o cliente for abusivo\n\nClientes insatisfeitos bem atendidos viram os mais fiéis.'
  },
  {
    keywords: ['mei me ltda', 'qual escolher', 'tipo de empresa', 'mei ou me', 'ltda', 'sociedade'],
    pergunta: 'MEI, ME ou LTDA?',
    resposta: 'MEI: até R$ 81 mil/ano, imposto fixo (~R$ 70/mês), 1 funcionário.\n\nME: até R$ 360 mil/ano, Simples Nacional (4-19%), sem limite de funcionários.\n\nLTDA: para sócios.\n\nComece como MEI e migre para ME quando estourar o limite.'
  },

  // ─── NOVAS PERGUNTAS DO MENTOR (Foco em Dúvidas Reais) ────
  {
    keywords: ['capital de giro', 'dinheiro para começar', 'reserva', 'investimento inicial'],
    pergunta: 'Quanto preciso para começar?',
    resposta: 'Além de comprar o material, você precisa de um "Capital de Giro". É o dinheiro para pagar as contas (luz, internet, transporte) até as vendas começarem a dar lucro.\n\nO ideal é ter uma reserva de 3 a 6 meses do seu custo de vida básico. Se não tiver, comece como serviço digital (custo quase zero) ou venda sob encomenda (não gasta com estoque).'
  },
  {
    keywords: ['sonegar', 'imposto', 'pagar imposto', 'das', 'simples nacional'],
    pergunta: 'Preciso pagar impostos?',
    resposta: 'Sim, pagar impostos é o que torna o seu negócio legal e permite emitir nota fiscal. Como MEI, você paga um valor fixo mensal (o DAS), que gira em torno de R$ 70.\n\nNão pagar impede que você venda para empresas, tome empréstimos no banco e pode gerar multas pesadas no futuro. O barato sai caro!'
  },
  {
    keywords: ['motivação', 'desanimado', 'desistir', 'cansado', 'sem clientes'],
    pergunta: 'O negócio não está dando certo',
    resposta: 'Todo negócio tem uma fase de "vale da morte", onde a empolgação inicial passa e os resultados ainda não chegaram.\n\nO segredo é não desistir antes do tempo. Reveja o seu produto: ele resolve o problema de alguém? Você está divulgando todos os dias? Peça feedback a amigos.\n\nÀs vezes, o que precisamos não é de um negócio novo, mas de uma estratégia nova para o mesmo negócio.'
  },
  {
    keywords: ['estoque', 'comprar atacado', 'fornecedor', 'revender'],
    pergunta: 'Como comprar de fornecedores?',
    resposta: 'Para revenda, o ideal é comprar no atacado (como no Brás, 25 de Março, ou sites como Alibaba/Shopee).\n\nDica de ouro: NUNCA compre um estoque grande no começo. Compre poucas unidades, faça fotos bonitas, venda primeiro para depois repor. O dinheiro parado no estoque é o que quebra as lojas.'
  },
  {
    keywords: ['contratar', 'funcionário', 'sozinho', 'ajudante'],
    pergunta: 'Quando contratar um funcionário?',
    resposta: 'Só contrate quando você já não consegue mais dar conta do trabalho e o seu lucro já paga o salário do funcionário (que custa cerca de 1,7x o salário registrado).\n\nAntes disso, use freelancers ou parceiros para não ter o custo fixo de um funcionário todo mês.'
  },
  {
    keywords: ['marketing digital', 'anúncio', 'facebook ads', 'google ads', 'impulsionar'],
    pergunta: 'Devo pagar por anúncios?',
    resposta: 'Se você está começando e tem pouco dinheiro, não. Foque no marketing orgânico (posts, grupos, WhatsApp).\n\nO tráfego pago (anúncios) só vale a pena se a sua oferta já estiver convertendo com o público orgânico. Se você colocar dinheiro em anúncio sem saber vender, vai apenas perder dinheiro mais rápido.'
  },
  {
    keywords: ['nome', 'marca', 'identidade visual', 'logo', 'instagram'],
    pergunta: 'Como escolher o nome do negócio?',
    resposta: 'O nome precisa ser: 1) Fácil de falar, 2) Fácil de lembrar e 3) Fácil de achar no Instagram.\n\nNão precisa de um logo incrível no começo. Comece com o seu próprio nome (ex: "Bolos da Maria") ou algo que explique o que você faz. Você pode criar um design gratuito no Canva ou no Looka e trocar depois quando o negócio crescer.'
  },
  {
    keywords: ['prejuízo', 'deu errado', 'falir', 'dívida'],
    pergunta: 'E se eu tiver prejuízo?',
    resposta: 'Ter prejuízo no início é normal, o importante é entender o porquê. Se foi por falta de vendas, reveja seu marketing. Se foi porque o produto custava mais caro do que o preço de venda, refaça a conta.\n\nNunca esconda uma dívida debaixo do tapete. Converse com os credores, corte gastos desnecessários e pense em formas de gerar caixa rápido (vender com desconto, fazer serviços extras).'
  },
  {
    keywords: ['vender para empresas', 'b2b', 'cnpj', 'contrato', 'firma'],
    pergunta: 'Como vender para empresas?',
    resposta: 'Empresas (CNPJ) geralmente só compram de quem tem CNPJ (MEI no mínimo).\n\nMonte um "Kit de Apresentação": um PDF com os seus produtos, preços e formas de pagamento. Envie por e-mail (b2b@empresa.com.br) ou entregue em mãos. Seja claro, pontual e sempre emita nota fiscal.'
  },
  {
    keywords: ['sacoleira', 'vender na rua', 'ambulante', 'feira'],
    pergunta: 'Posso vender na rua?',
    resposta: 'Sim, mas você precisa se formalizar (geralmente como MEI ou autônomo) e verificar a prefeitura da sua cidade. Cada cidade tem regras diferentes para o comércio ambulante (licenças, alvarás).\n\nSe for fazer isso, tente parcerias com eventos ou feiras de empreendedores locais para começar. É uma ótima forma de testar o produto e ver a reação do público.'
  },
  {
    keywords: ['tempo para lucrar', 'retorno', 'quando vou ganhar dinheiro', 'payback'],
    pergunta: 'Em quanto tempo verei lucro?',
    resposta: 'Isso varia muito do negócio. Serviços digitais (artes, currículos) costumam dar retorno em 1 ou 2 meses. Negócios com estoque (roupas, acessórios) ou que precisam de equipamentos caros (maquinário) podem levar de 3 a 6 meses.\n\nNão pense em lucro nos primeiros meses. O foco inicial deve ser **reinvestir** tudo o que ganhar para comprar mais material e divulgar o negócio.'
  }
];

// ─── FUNÇÃO DE BUSCA INTELIGENTE (SCORE) ───────────────────
const getResposta = (texto) => {
  const t = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .trim();

  if (!t) return 'Pode digitar sua dúvida que eu te ajudo! 😊';

  let melhorResposta = null;
  let maiorScore = 0;

  for (const item of CONHECIMENTO) {
    let score = 0;
    
    for (const kw of item.keywords) {
      const kwNorm = kw
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/g, '')
        .trim();

      // Se a frase contiver a palavra-chave exata
      if (t === kwNorm) {
        score += 10;
      } else if (t.includes(kwNorm)) {
        score += kwNorm.length > 3 ? 3 : 1;
      }
    }

    if (score > maiorScore) {
      maiorScore = score;
      melhorResposta = item.resposta;
    }
  }

  if (maiorScore > 0) {
    return melhorResposta;
  }

  return 'Ainda não tenho a resposta para isso, mas recomendo dar uma olhada no nosso **Guia do Empreendedor**, lá tem vários artigos que podem te ajudar!\n\nSe a dúvida persistir, tente reformular com palavras mais simples (ex: "MEI", "precificar", "nota fiscal").';
};

// ─── BASE DE CHECKLIST ─────────────────────────────────────
const CHECKLIST_ITEMS = [
  { id: 1, titulo: 'Tenho CNPJ (MEI ou outro)', desc: 'Emitir nota fiscal e abrir conta PJ exige CNPJ.' },
  { id: 2, titulo: 'Tenho Alvará de Funcionamento', desc: 'Obrigatório para a maioria dos negócios físicos.' },
  { id: 3, titulo: 'Conheço as regras do meu setor', desc: 'Vigilância Sanitária, Bombeiros, etc.' },
  { id: 4, titulo: 'Tenho contrato de prestação de serviço', desc: 'Protege você e o cliente de imprevistos.' },
  { id: 5, titulo: 'Tenho seguro do negócio', desc: 'Contra incêndio, roubo ou danos a terceiros.' },
  { id: 6, titulo: 'Separo as finanças (PJ x PF)', desc: 'Nunca misture o dinheiro da empresa com o pessoal.' },
  { id: 7, titulo: 'Guardo 10% do faturamento', desc: 'Fundo de emergência para meses ruins.' },
  { id: 8, titulo: 'Pago os impostos em dia', desc: 'Evita multas, juros e problemas com o Fisco.' },
  { id: 9, titulo: 'Tenho reserva para 3 meses', desc: 'Cobre contas fixas caso o negócio demore a engrenar.' },
  { id: 10, titulo: 'Registro todas as vendas', desc: 'Necessário para IR, controle e crescimento.' }
];

// ─── COMPONENTE ────────────────────────────────────────────
const Consultor = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('mentor');

  // Mentor (Chat)
  const [messages, setMessages] = useState([
    { text: 'Olá! Sou seu Mentor Virtual. 👋\n\nPode me perguntar qualquer coisa sobre empreendedorismo: MEI, precificação, nota fiscal, como conseguir clientes... Estou aqui pra ajudar!', isUser: false }
  ]);
  const [input, setInput] = useState('');
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const textoUser = input;
    const userMsg = { text: textoUser, isUser: true };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const resp = getResposta(textoUser);
      setMessages(prev => [...prev, { text: resp, isUser: false }]);
    }, 600);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const sugestoes = [
    'Como abrir um MEI?',
    'Como precificar?',
    'Como conseguir clientes?',
    'O que é MVP?'
  ];

  // Checklist
  const [checked, setChecked] = useState({});
  
  const toggleCheck = (id) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = Object.values(checked).filter(Boolean).length;
  const totalItems = CHECKLIST_ITEMS.length;
  const percent = Math.round((checkedCount / totalItems) * 100);

  const getFeedback = () => {
    if (percent === 100) return { title: 'Negócio Blindado! 🛡️', desc: 'Você está protegido em todas as frentes. Continue assim!' };
    if (percent >= 70) return { title: 'Muito Bom! 👏', desc: 'Você já está bem protegido, mas ainda faltam alguns itens para ficar 100% seguro.' };
    if (percent >= 40) return { title: 'Atenção! ⚠️', desc: 'Você tem pontos importantes descobertos. Não deixe para depois: um imprevisto pode custar caro.' };
    return { title: 'Alerta Vermelho! 🚨', desc: 'Seu negócio está muito vulnerável. Priorize os itens básicos como CNPJ e separação de finanças.' };
  };

  const feedback = getFeedback();

  return (
    <>
      <Helmet>
        <title>Consultor | Negócio ao Alcance</title>
      </Helmet>

      <Page>
        <Hero>
          <HeroIcon>🧠</HeroIcon>
          <Title>Consultor Inteligente</Title>
          <Subtitle>
            Seu assistente 24h para tirar dúvidas e proteger seu negócio.
          </Subtitle>
        </Hero>

        <TabsContainer>
          <Tab $active={activeTab === 'mentor'} onClick={() => setActiveTab('mentor')}>
            💬 Mentor Virtual
          </Tab>
          <Tab $active={activeTab === 'checklist'} onClick={() => setActiveTab('checklist')}>
            🛡️ Checklist de Segurança
          </Tab>
        </TabsContainer>

        {/* ABA MENTOR */}
        {activeTab === 'mentor' && (
          <Card>
            <CardTitle>Pergunte o que quiser</CardTitle>
            
            <ChatWindow ref={chatRef}>
              {messages.map((msg, idx) => (
                <Message key={idx} $isUser={msg.isUser}>
                  <Avatar $isUser={msg.isUser}>{msg.isUser ? '👤' : '🤖'}</Avatar>
                  <Bubble $isUser={msg.isUser}>{msg.text}</Bubble>
                </Message>
              ))}
            </ChatWindow>

            <SuggestionsRow>
              {sugestoes.map((s, i) => (
                <SuggestionChip key={i} onClick={() => { setInput(s); }}>
                  {s}
                </SuggestionChip>
              ))}
            </SuggestionsRow>

            <InputRow>
              <ChatInput 
                type="text" 
                placeholder="Digite sua dúvida..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <SendBtn onClick={handleSend}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </SendBtn>
            </InputRow>
          </Card>
        )}

        {/* ABA CHECKLIST */}
        {activeTab === 'checklist' && (
          <Card>
            <ProgressCircleWrapper>
              <ProgressCircle $percent={percent}>
                <ProgressText>{percent}%</ProgressText>
              </ProgressCircle>
              <ProgressInfo>
                <h4>{feedback.title}</h4>
                <p>{feedback.desc}</p>
              </ProgressInfo>
            </ProgressCircleWrapper>

            <CheckList>
              {CHECKLIST_ITEMS.map(item => (
                <CheckItem key={item.id} $checked={checked[item.id]}>
                  <Checkbox $checked={checked[item.id]} onClick={() => toggleCheck(item.id)}>
                    {checked[item.id] && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </Checkbox>
                  <CheckContent $checked={checked[item.id]}>
                    <strong>{item.titulo}</strong>
                    <span>{item.desc}</span>
                  </CheckContent>
                </CheckItem>
              ))}
            </CheckList>
          </Card>
        )}
      </Page>
    </>
  );
};

export default Consultor;