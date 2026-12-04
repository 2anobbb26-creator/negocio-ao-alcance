import React, { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { authService } from '../services/firebase';

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a1530 0%, #0d1b3e 50%, #0a1530 100%);
  padding: 20px;
`;

const Card = styled.div`
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(74, 140, 247, 0.2);
  padding: 40px 30px;
  border-radius: 24px;
  max-width: 440px;
  width: 100%;
  text-align: center;
  animation: ${fadeInUp} 0.5s ease-out;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
`;

const Icon = styled.div`
  font-size: 4rem;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  color: #fff;
  font-size: 1.6rem;
  margin: 0 0 12px;
  font-weight: 800;
`;

const Text = styled.p`
  color: #a8b8d8;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 8px;
`;

const Email = styled.span`
  color: #7eb8ff;
  font-weight: 700;
  display: block;
  margin-top: 4px;
  word-break: break-all;
`;

const Button = styled.button`
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: none;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  background: ${props => props.$primary 
    ? 'linear-gradient(135deg, #2563eb, #4f7cff)' 
    : 'rgba(255, 255, 255, 0.06)'};
  color: ${props => props.$primary ? '#fff' : '#a8b8d8'};
  border: ${props => props.$primary ? 'none' : '1px solid rgba(255, 255, 255, 0.1)'};
  box-shadow: ${props => props.$primary ? '0 4px 15px rgba(37, 99, 235, 0.4)' : 'none'};

  &:hover {
    transform: translateY(-2px);
    background: ${props => props.$primary 
      ? 'linear-gradient(135deg, #3b82f6, #60a5fa)' 
      : 'rgba(255, 255, 255, 0.1)'};
  }

  &:active {
    transform: translateY(0) scale(0.98);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ErrorMessage = styled.div`
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #fca5a5;
  padding: 12px;
  border-radius: 10px;
  font-size: 0.85rem;
  margin-top: 20px;
  text-align: center;
`;

const SuccessMessage = styled.div`
  background: rgba(34, 197, 94, 0.15);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: #86efac;
  padding: 12px;
  border-radius: 10px;
  font-size: 0.85rem;
  margin-top: 20px;
  text-align: center;
`;

const EmailVerification = ({ user, onVerified }) => {
  const [loading, setLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState({ text: '', type: '' });

  const handleResend = async () => {
    setLoading(true);
    setResendStatus({ text: '', type: '' });

    const result = await authService.resendVerificationEmail();

    setLoading(false);

    if (result.success) {
      setResendStatus({ 
        text: 'E-mail reenviado com sucesso! Verifique sua caixa de entrada e o spam.', 
        type: 'success' 
      });
    } else {
      setResendStatus({ 
        text: result.error, 
        type: 'error' 
      });
    }
  };

  const handleCheckVerification = async () => {
    setLoading(true);
    setResendStatus({ text: '', type: '' });

    // 🛠️ CORREÇÃO: Chama a função do firebase.js em vez de user.reload()
    const result = await authService.checkEmailVerified();

    setLoading(false);

    if (result.success && result.verified) {
      onVerified();
    } else {
      setResendStatus({ 
        text: 'E-mail ainda não verificado. Verifique sua caixa de entrada e o spam.', 
        type: 'error' 
      });
    }
  };

  return (
    <Container>
      <Card>
        <Icon>📧</Icon>
        <Title>Verifique seu e-mail</Title>
        
        <Text>
          Enviamos um link de verificação para
          <Email>{user?.email || 'seu e-mail cadastrado'}</Email>
        </Text>

        <Text>
          Abra o e-mail e clique no link para ativar sua conta.
        </Text>
        <Text>
          Não recebeu? <strong>Verifique a caixa de spam</strong> também.
        </Text>

        {resendStatus.text && (
          resendStatus.type === 'success' 
            ? <SuccessMessage>{resendStatus.text}</SuccessMessage>
            : <ErrorMessage>{resendStatus.text}</ErrorMessage>
        )}

        <Button 
          $primary 
          onClick={handleCheckVerification} 
          disabled={loading}
        >
          ✅ Já verifiquei meu e-mail
        </Button>

        <Button 
          onClick={handleResend} 
          disabled={loading}
        >
          {loading ? 'Enviando...' : '📨 Reenviar e-mail'}
        </Button>
      </Card>
    </Container>
  );
};

export default EmailVerification;