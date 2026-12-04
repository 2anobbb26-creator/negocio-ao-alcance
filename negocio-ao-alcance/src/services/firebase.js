import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove 
} from 'firebase/firestore';

// ─── CONFIGURAÇÃO DO FIREBASE ──────────────────────────────
// ⚠️ COLOQUE SUAS CHAVES REAIS AQUI (ou use variáveis de ambiente)
const firebaseConfig = {
  apiKey: "AIzaSyDWPINcbRAUWxL2j6cbTYxof66qOhHl38w",
  authDomain: "negocio-ao-alcance.firebaseapp.com",
  projectId: "negocio-ao-alcance",
  storageBucket: "negocio-ao-alcance.firebasestorage.app",
  messagingSenderId: "925789845874",
  appId: "1:925789845874:web:e5aba521e7d6fef17405eb",
  measurementId: "G-63GCF5Z85F"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta as instâncias do Auth e Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

// ─── SERVIÇOS DE AUTENTICAÇÃO E DADOS ──────────────────────
export const authService = {
  // 1. Login
  login: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      if (!userCredential.user.emailVerified) {
        // Se não estiver verificado, desloga e avisa
        await signOut(auth);
        return { success: false, error: 'EMAIL_NOT_VERIFIED', user: userCredential.user };
      }
      return { success: true, user: userCredential.user };
    } catch (error) {
      console.error("Erro no login:", error);
      let message = "E-mail ou senha incorretos.";
      if (error.code === 'auth/user-not-found') message = "Usuário não encontrado.";
      if (error.code === 'auth/wrong-password') message = "Senha incorreta.";
      if (error.code === 'auth/too-many-requests') message = "Muitas tentativas. Tente novamente mais tarde.";
      return { success: false, error: message };
    }
  },

  // 2. Registro (AGORA DESLOGA APÓS CRIAR)
  register: async (email, password, name, phone) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      // 1. Envia o e-mail de verificação
      await sendEmailVerification(userCredential.user);

      // 2. Salva os dados no Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name,
        email,
        phone: phone || '',
        createdAt: new Date().toISOString(),
        favorites: []
      });

      // 3. 🛠️ FORÇA O LOGOUT para que ele só entre após verificar
      await signOut(auth);

      return { success: true };
    } catch (error) {
      console.error("Erro no registro:", error);
      let message = "Erro ao criar conta.";
      if (error.code === 'auth/email-already-in-use') message = "Este e-mail já está em uso.";
      if (error.code === 'auth/weak-password') message = "A senha deve ter pelo menos 6 caracteres.";
      return { success: false, error: message };
    }
  },

  // 3. Logout
  logout: async () => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      console.error("Erro ao sair:", error);
      return { success: false, error: error.message };
    }
  },

  // 4. Observador
  onAuthStateChanged: (callback) => {
    return onAuthStateChanged(auth, callback);
  },

  // 5. Recuperação de Senha
  resetPassword: async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      console.error("Erro ao enviar e-mail de recuperação:", error);
      let message = "Não foi possível enviar o e-mail.";
      if (error.code === 'auth/user-not-found') message = "Não encontramos uma conta com este e-mail.";
      if (error.code === 'auth/invalid-email') message = "E-mail inválido.";
      return { success: false, error: message };
    }
  },

  // 6. Reenviar E-mail de Verificação
  resendVerificationEmail: async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        await sendEmailVerification(user);
        return { success: true };
      }
      return { success: false, error: "Nenhum usuário logado." };
    } catch (error) {
      console.error("Erro ao reenviar e-mail:", error);
      return { success: false, error: "Aguarde alguns minutos antes de tentar novamente." };
    }
  },

  // 7. Verificar se o E-mail foi confirmado
  checkEmailVerified: async () => {
    try {
      const user = auth.currentUser;
      if (!user) return { success: false, error: "Nenhum usuário logado." };

      await user.reload(); 
      
      if (auth.currentUser.emailVerified) {
        return { success: true, verified: true };
      } else {
        return { success: true, verified: false };
      }
    } catch (error) {
      console.error("Erro ao verificar e-mail:", error);
      return { success: false, error: "Erro ao verificar. Tente novamente." };
    }
  },

  // 8. Adicionar Favorito
  addFavorite: async (uid, businessId) => {
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        favorites: arrayUnion(businessId)
      });
      return { success: true };
    } catch (error) {
      console.error("Erro ao adicionar favorito:", error);
      return { success: false, error: error.message };
    }
  },

  // 9. Remover Favorito
  removeFavorite: async (uid, businessId) => {
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        favorites: arrayRemove(businessId)
      });
      return { success: true };
    } catch (error) {
      console.error("Erro ao remover favorito:", error);
      return { success: false, error: error.message };
    }
  },

  // 10. Buscar dados do usuário
  getUserData: async (uid) => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return { success: true, data: userSnap.data() };
      } else {
        return { success: false, error: "Usuário não encontrado no banco." };
      }
    } catch (error) {
      console.error("Erro ao buscar dados do usuário:", error);
      return { success: false, error: error.message };
    }
  },

  // 11. Buscar Apenas Favoritos
  getFavorites: async (uid) => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return { success: true, data: userSnap.data().favorites || [] };
      } else {
        return { success: false, error: "Usuário não encontrado." };
      }
    } catch (error) {
      console.error("Erro ao buscar favoritos:", error);
      return { success: false, error: error.message };
    }
  }
};