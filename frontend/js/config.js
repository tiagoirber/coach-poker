// =============================================================
// config.js — Configurações globais do frontend
//
// Este arquivo inicializa o Firebase Client SDK e exporta
// as instâncias prontas para uso em todos os outros módulos.
// =============================================================

// URL do seu servidor Express (backend)
// Em desenvolvimento: localhost; em produção: URL do Cloud Run ou Render
export const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://127.0.0.1:3001/api'
  : '/api';

// Configuração do Firebase (pode ser pública — é o projeto, não a chave admin)
// Encontre em: Firebase Console → Configurações do projeto → Seus apps → Configuração SDK
const firebaseConfig = {
  apiKey:            "AIzaSyDLgfdHXk87rgvjDia19-BcgKiLRDpUNhU",
  authDomain:        "poker-coach-ia.firebaseapp.com",
  projectId:         "poker-coach-ia",
  storageBucket:     "poker-coach-ia.firebasestorage.app",
  messagingSenderId: "310712863013",
  appId:             "1:310712863013:web:2b0f206cd0d9a41d8172cc",
};

// Guard contra inicialização dupla (se dois scripts importarem este arquivo)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Exporta a instância de Auth para os outros módulos.
// O frontend não acessa o Firestore direto — tudo passa pela API (api.js).
export const fbAuth = firebase.auth();

// Currículo e XP vivem em curriculum.js (dados puros, também lidos pelo backend).
export { CURRICULUM, XP_BY_CATEGORY } from './curriculum.js';

// Cores de cada categoria (para badges coloridos)
export const CATEGORY_COLORS = {
  MATH:     { bg:'rgba(52,211,153,0.15)',  text:'#34d399' },
  PREFLOP:  { bg:'rgba(147,197,253,0.15)', text:'#93c5fd' },
  POSTFLOP: { bg:'rgba(196,181,253,0.15)', text:'#c4b5fd' },
  MENTAL:   { bg:'rgba(251,191,36,0.15)',  text:'#fbbf24' },
  ICM:      { bg:'rgba(252,165,165,0.15)', text:'#fca5a5' },
};
