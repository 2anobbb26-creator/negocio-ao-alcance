import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';

const slideUp = keyframes`
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
`;

const Banner = styled.div`
  position: fixed;
  /* No celular, sobe 80px para não bater no menu inferior. No PC fica a 20px do chão */
  bottom: ${props => props.isMobile ? '80px' : '20px'};
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 40px);
  max-width: 500px;
  background: linear-gradient(145deg, #0d1b3e 0%, #0a1530 100%);
  border: 1px solid rgba(251, 191, 36, 0.4);
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
  z-index: 9999;
  animation: ${slideUp} 0.4s ease-out;
  gap: 16px;

  @media (max-width: 768px) {
    bottom: 80px; /* Garante que fique acima do menu mobile */
    width: calc(100% - 24px);
    padding: 14px 16px;
  }
`;

const Content = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;

  .icon {
    font-size: 1.8rem;
  }

  .text {
    display: flex;
    flex-direction: column;

    strong {
      color: #fff;
      font-size: 0.95rem;
      line-height: 1.2;
      margin-bottom: 4px;
    }
    
    span {
      color: #a8b8d8;
      font-size: 0.75rem;
      line-height: 1.3;
    }
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InstallBtn = styled.button`
  background: #fbbf24;
  color: #0a1530;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 800;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;

  &:hover {
    background: #f59e0b;
    transform: scale(1.05);
  }
`;

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  color: #8899aa;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detecta se é mobile e se é iOS
    const checkDevice = () => {
      setIsMobile(window.innerWidth <= 768);
      
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(isIOSDevice);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);

    // Verifica se o usuário já fechou o banner recentemente
    const isDismissed = localStorage.getItem('pwa_banner_dismissed');
    if (isDismissed) {
      const dismissedTime = parseInt(isDismissed, 10);
      if (Date.now() - dismissedTime < 3 * 24 * 60 * 60 * 1000) { // 3 dias
        return;
      }
    }

    // Se for iOS, mostra o banner com instruções manuais
    if (/iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()) && !window.navigator.standalone) {
      setIsVisible(true);
    }

    // Evento padrão para Android/Chrome
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    window.addEventListener('appinstalled', () => {
      setIsVisible(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('resize', checkDevice);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('Usuário instalou o app');
    }
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('pwa_banner_dismissed', Date.now().toString());
  };

  if (!isVisible) return null;

  return (
    <Banner isMobile={isMobile}>
      <Content>
        <span className="icon">{isIOS ? '🍎' : '📱'}</span>
        <div className="text">
          <strong>Instale o Negócio ao Alcance</strong>
          <span>
            {isIOS 
              ? 'Toque em Compartilhar ↑ e depois em "Adicionar à Tela de Início".' 
              : 'Acesso rápido e offline direto na sua tela inicial.'}
          </span>
        </div>
      </Content>
      
      <Actions>
        {!isIOS && (
          <InstallBtn onClick={handleInstallClick}>Baixar App</InstallBtn>
        )}
        <CloseBtn onClick={handleDismiss} title="Fechar">✕</CloseBtn>
      </Actions>
    </Banner>
  );
};

export default InstallPrompt;