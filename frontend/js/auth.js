// =============================================================
// auth.js — Gerencia autenticação no frontend
//
// Fluxo de login:
//  1. Usuário preenche email/senha no formulário
//  2. Firebase Auth (client SDK) verifica as credenciais
//  3. Se válido, Firebase retorna um ID Token (JWT)
//  4. Frontend salva o token e redireciona para o dashboard
//
// O token é enviado no header de cada chamada ao backend:
//   Authorization: Bearer <id_token>
// =============================================================

import { fbAuth } from './config.js';
import { userApi } from './api.js';

// Impede o redirect automático enquanto o perfil está sendo criado
// (/users/me cria na 1ª chamada). Sem isso o dashboard abriria antes do
// perfil existir e /progress/me responderia 404.
let _registering = false;

// Garante o perfil no Firestore e vai para o dashboard.
async function ensureProfileAndGo() {
  try {
    await userApi.getMe();
  } catch (err) {
    // Não bloqueia o login: o dashboard chama /users/me de novo
    console.warn('Aviso ao criar perfil:', err.message);
  }
  window.location.href = '/pages/dashboard.html';
}

// ── Observador de estado de autenticação ─────────────────────
fbAuth.onAuthStateChanged(async (user) => {
  const path = window.location.pathname;
  const isAuthPage    = path.endsWith('index.html') || path === '/' || path.endsWith('/');
  const isDashboard   = path.includes('dashboard');
  const isLesson      = path.includes('lesson');
  const isAdmin       = path.includes('admin');
  const isFlashcards  = path.includes('flashcards');
  const isProfile     = path.includes('profile');

  if (user) {
    // Só redireciona se NÃO estiver no meio do registro Google
    // (evita race condition onde o redirect acontece antes do perfil ser criado)
    if (isAuthPage && !_registering) {
      window.location.href = '/pages/dashboard.html';
    }
  } else {
    if (isDashboard || isLesson || isAdmin || isFlashcards || isProfile) {
      window.location.href = '/index.html';
    }
  }
});

// ── Handlers dos formulários ──────────────────────────────────

// Alterna entre as abas Login e Registro
window.switchTab = function(tab) {
  const isLogin = tab === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-register').classList.toggle('hidden',  isLogin);

  const tabLogin    = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');

  if (isLogin) {
    tabLogin.style.cssText    = 'background:#1a3a1a; color:#7ec87e; font-size:12px; letter-spacing:1px; text-transform:uppercase;';
    tabRegister.style.cssText = 'background:transparent; color:var(--ink-green); font-size:12px; letter-spacing:1px; text-transform:uppercase;';
  } else {
    tabRegister.style.cssText = 'background:#1a3a1a; color:#7ec87e; font-size:12px; letter-spacing:1px; text-transform:uppercase;';
    tabLogin.style.cssText    = 'background:transparent; color:var(--ink-green); font-size:12px; letter-spacing:1px; text-transform:uppercase;';
  }
};

// Mostra mensagem de erro no formulário
function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
}

function hideError(elementId) {
  document.getElementById(elementId)?.classList.add('hidden');
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? 'Aguarde...' : btn.dataset.label;
}

// Inicializa os labels dos botões (para restaurar após loading)
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-login')?.setAttribute('data-label', 'Entrar');
  document.getElementById('btn-register')?.setAttribute('data-label', 'Criar minha conta');
});

// ── handleLogin ───────────────────────────────────────────────
window.handleLogin = async function(event) {
  event.preventDefault();
  hideError('login-error');

  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  setLoading('btn-login', true);

  try {
    await fbAuth.signInWithEmailAndPassword(email, password);
    // onAuthStateChanged detecta o login e redireciona
  } catch (err) {
    const messages = {
      'auth/user-not-found':   'E-mail não cadastrado.',
      'auth/wrong-password':   'Senha incorreta.',
      'auth/invalid-email':    'E-mail inválido.',
      'auth/too-many-requests':'Muitas tentativas. Tente em alguns minutos.',
    };
    showError('login-error', messages[err.code] || 'Erro ao entrar. Tente novamente.');
    setLoading('btn-login', false);
  }
};

// ── handleRegister ────────────────────────────────────────────
window.handleRegister = async function(event) {
  event.preventDefault();
  hideError('reg-error');

  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm  = document.getElementById('reg-confirm').value;

  if (password !== confirm) {
    return showError('reg-error', 'As senhas não coincidem.');
  }

  setLoading('btn-register', true);
  _registering = true;

  try {
    // 1) conta no Firebase Auth; 2) nome no perfil do Auth (o backend lê
    // displayName ao criar o perfil); 3) /users/me cria o perfil e redireciona.
    const { user } = await fbAuth.createUserWithEmailAndPassword(email, password);
    await user.updateProfile({ displayName: name });
    await ensureProfileAndGo();
  } catch (err) {
    _registering = false;
    const messages = {
      'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
      'auth/weak-password':        'Senha muito fraca. Use ao menos 6 caracteres.',
      'auth/invalid-email':        'E-mail inválido.',
    };
    showError('reg-error', messages[err.code] || err.message);
    setLoading('btn-register', false);
  }
};

// ── handleResetPassword ───────────────────────────────────────
window.handleResetPassword = async function() {
  const email = document.getElementById('login-email')?.value.trim();
  if (!email) {
    return showError('login-error', 'Digite seu e-mail antes de redefinir a senha.');
  }
  try {
    await fbAuth.sendPasswordResetEmail(email);
    showError('login-error', `✅ Link de redefinição enviado para ${email}`);
    document.getElementById('login-error').style.color = '#34d399';
  } catch {
    showError('login-error', 'E-mail não encontrado ou inválido.');
  }
};

// ── handleGoogleLogin ─────────────────────────────────────────
window.handleGoogleLogin = async function() {
  _registering = true;
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    // O displayName do Google vira o nome do perfil no /users/me
    await fbAuth.signInWithPopup(provider);
    await ensureProfileAndGo();
  } catch (err) {
    _registering = false;
    if (err.code !== 'auth/popup-closed-by-user') {
      console.warn('Aviso no login Google:', err.message);
    }
  }
};

// ── logout ────────────────────────────────────────────────────
window.logout = async function() {
  await fbAuth.signOut();
  window.location.href = '/index.html';
};
