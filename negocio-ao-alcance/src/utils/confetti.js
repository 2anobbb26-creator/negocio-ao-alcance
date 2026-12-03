// src/utils/confetti.js
import confetti from 'canvas-confetti';

const STORAGE_KEY = 'confetti_shown_';

/**
 * Retorna true se o usuário ainda NÃO viu o confetti
 * (ou seja, é a primeira vez que ele favorita algo)
 */
export function shouldShowConfetti(uid) {
  if (!uid) return false;
  try {
    return !localStorage.getItem(STORAGE_KEY + uid);
  } catch {
    return false;
  }
}

/**
 * Marca que o usuário já viu o confetti,
 * para não disparar de novo em cada favorito
 */
export function markConfettiShown(uid) {
  if (!uid) return;
  try {
    localStorage.setItem(STORAGE_KEY + uid, 'true');
  } catch {
    // ignora erros de localStorage (modo privado, etc.)
  }
}

/**
 * Dispara o efeito de confetti
 */
export function fireFavoriteConfetti() {
  // Rajada principal
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#4a8cf7', '#7eb8ff', '#a855f7', '#ffffff', '#ef4444'],
  });

  // Duas rajadas laterais depois de um instante
  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#4a8cf7', '#a855f7', '#ef4444'],
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#7eb8ff', '#ffffff', '#ef4444'],
    });
  }, 250);
}