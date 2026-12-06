import React, { useState, useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import styled, { keyframes } from 'styled-components';
import { GlobalStyle } from './styles/GlobalStyles';
import { authService } from './services/firebase';
import { notificationService } from './utils/notificationService';
import Navbar from './components/Navbar';
import InstallPrompt from './components/InstallPrompt';

// ─── IMPORTS LAZY ──────────────────────────────────────────
const Home = React.lazy(() => import('./pages/Home'));
const Login = React.lazy(() => import('./pages/Login'));
const BusinessDetail = React.lazy(() => import('./pages/BusinessDetail'));
const BusinessStart = React.lazy(() => import('./pages/BusinessStart'));
const Perfil = React.lazy(() => import('./pages/Perfil'));
const Favoritos = React.lazy(() => import('./pages/Favoritos'));
const Ferramentas = React.lazy(() => import('./pages/Ferramentas'));
const MeusPlanos = React.lazy(() => import('./pages/MeusPlanos'));
const Jornada = React.lazy(() => import('./pages/Jornada'));
const Guia = React.lazy(() => import('./pages/Guia'));
const Sobre = React.lazy(() => import('./pages/Sobre'));
const Consultor = React.lazy(() => import('./pages/Consultor'));
const Metas = React.lazy(() => import('./pages/Metas')); // 🆕 NOVA PÁGINA
const EmailVerification = React.lazy(() => import('./components/EmailVerification'));

// ─── ANIMAÇÕES ─────────────────────────────────────────────
const pageEnter = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

// ─── CONTAINERS ────────────────────────────────────────────
const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #0a1530 0%, #0d1b3e 50%, #0a1530 100%);
  
  /* Compensa a Navbar fixa de 72px */
  padding-top: 72px;
  padding-bottom: 0;

  @media (max-width: 768px) {
    /* Compensa a Navbar (64px) e o menu inferior (64px) */
    padding-top: 64px;
    padding-bottom: calc(64px + env(safe-area-inset-bottom, 0));
  }
`;

const PageWrapper = styled.div`
  animation: ${pageEnter} 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: opacity, transform;
`;

// ─── FALLBACK E LOADING ────────────────────────────────────
const SuspenseFallback = styled.div`
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  gap: 20px;
`;

const FallbackCard = styled.div`
  width: 100%;
  max-width: 340px;
  height: 280px;
  border-radius: 20px;
  background: linear-gradient(90deg,
    rgba(255, 255, 255, 0.03) 0%,
    rgba(255, 255, 255, 0.07) 50%,
    rgba(255, 255, 255, 0.03) 100%);
  background-size: 800px 100%;
  animation: ${shimmer} 1.6s infinite linear;
  border: 1px solid rgba(255, 255, 255, 0.04);
`;

const LazyFallback = () => (
  <SuspenseFallback>
    <FallbackCard />
  </SuspenseFallback>
);

const InitialLoadingScreen = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a1530 0%, #0d1b3e 50%, #0a1530 100%);
  gap: 20px;
`;

const Spinner = styled.div`
  width: 50px;
  height: 50px;
  border: 4px solid rgba(251, 191, 36, 0.2);
  border-top-color: #fbbf24;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`;

// ─── TRANSIÇÃO ─────────────────────────────────────────────
const PageTransition = ({ children }) => {
  const location = useLocation();
  return <PageWrapper key={location.pathname}>{children}</PageWrapper>;
};

// ─── ROTA PRIVADA ──────────────────────────────────────────
const PrivateRoute = ({ user, children }) => {
  return user ? children : <Navigate to="/login" replace />;
};

// ─── ROTAS ─────────────────────────────────────────────────
const AppRoutes = ({ user, handleLogin, handleRegister }) => {
  const location = useLocation();

  return (
    <PageTransition>
      <Suspense fallback={<LazyFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} onRegister={handleRegister} />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} onRegister={handleRegister} />}
          />

          {/* 🔓 ROTAS PÚBLICAS */}
          <Route path="/business/:id/comecar" element={<BusinessStart user={user} />} />
          <Route path="/business/:id" element={<BusinessDetail user={user} />} />

          {/* 🌐 ROTAS PÚBLICAS GERAIS */}
          <Route path="/guia" element={<Guia />} />
          <Route path="/sobre" element={<Sobre />} />

          {/* 🔒 ROTAS PRIVADAS */}
          <Route
            path="/"
            element={<PrivateRoute user={user}><Home user={user} /></PrivateRoute>}
          />
          <Route
            path="/perfil"
            element={<PrivateRoute user={user}><Perfil /></PrivateRoute>}
          />
          <Route
            path="/favoritos"
            element={<PrivateRoute user={user}><Favoritos /></PrivateRoute>}
          />
          <Route
            path="/ferramentas"
            element={<PrivateRoute user={user}><Ferramentas /></PrivateRoute>}
          />
          <Route
            path="/meus-planos"
            element={<PrivateRoute user={user}><MeusPlanos /></PrivateRoute>}
          />
          <Route
            path="/jornada"
            element={<PrivateRoute user={user}><Jornada /></PrivateRoute>}
          />
          <Route
            path="/consultor"
            element={<PrivateRoute user={user}><Consultor /></PrivateRoute>}
          />
          {/* 🆕 ROTA DE METAS */}
          <Route
            path="/metas"
            element={<PrivateRoute user={user}><Metas /></PrivateRoute>}
          />
        </Routes>
      </Suspense>
    </PageTransition>
  );
};

// ─── APP ───────────────────────────────────────────────────
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsVerification, setNeedsVerification] = useState(false);

  useEffect(() => {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      setTimeout(() => {
        splash.classList.add('hidden');
        setTimeout(() => splash.remove(), 500);
      }, 300);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        if (!firebaseUser.emailVerified) {
          setUser({
            ...firebaseUser,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
          });
          setNeedsVerification(true);
          setLoading(false);
          return;
        }

        setNeedsVerification(false);
        setUser({
          ...firebaseUser,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
          phone: '',
          favorites: [],
          searchHistory: []
        });

        const newNotifs = notificationService.checkForNewBusinesses(firebaseUser.uid);
        if (newNotifs.length > 0) {
          console.log('🔔 Novos negócios detectados:', newNotifs.length);
        }
      } else {
        setUser(null);
        setNeedsVerification(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/service-worker.js')
          .then((registration) => console.log('✅ SW:', registration.scope))
          .catch((error) => console.warn('⚠️ SW erro:', error));
      });
    }
  }, []);

  const handleLogin = async (email, password) => {
    const result = await authService.login(email, password);
    if (!result.success && result.error === 'EMAIL_NOT_VERIFIED') {
      return { success: false, error: 'EMAIL_NOT_VERIFIED', user: result.user };
    }
    if (result.success) return { success: true };
    return { success: false, error: result.error };
  };

  const handleRegister = async (email, password, name, phone) => {
    const result = await authService.register(email, password, name, phone);
    if (result.success) return { success: true };
    return { success: false, error: result.error };
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setNeedsVerification(false);
  };

  // Tela de carregamento inicial aprimorada (substitui o texto simples)
  if (loading) {
    return (
      <HelmetProvider>
        <GlobalStyle />
        <InitialLoadingScreen>
          <Spinner />
          <p style={{ color: '#a8b8d8', fontSize: '0.9rem', letterSpacing: '1px' }}>
            Carregando seu negócio...
          </p>
        </InitialLoadingScreen>
      </HelmetProvider>
    );
  }

  if (user && needsVerification) {
    return (
      <HelmetProvider>
        <Router>
          <GlobalStyle />
          <Suspense fallback={<LazyFallback />}>
            <EmailVerification
              user={user}
              onVerified={() => {
                setNeedsVerification(false);
                window.location.reload();
              }}
            />
          </Suspense>
        </Router>
      </HelmetProvider>
    );
  }

  return (
    <HelmetProvider>
      <Router>
        <GlobalStyle />
        <AppContainer>
          <Navbar user={user} onLogout={handleLogout} />
          <InstallPrompt />
          <AppRoutes
            user={user}
            handleLogin={handleLogin}
            handleRegister={handleRegister}
          />
        </AppContainer>
      </Router>
    </HelmetProvider>
  );
}

export default App;