import { initializeApp } from 'firebase/app';
// @ts-ignore - Inicialização do Auth compatível com React Native
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAePUyMhcAdLIzgnAfGFo6cAMQSQ6UX4Ow",
  authDomain: "amoraapp-67143.firebaseapp.com",
  projectId: "amoraapp-67143",
  storageBucket: "amoraapp-67143.firebasestorage.app",
  messagingSenderId: "156342452469",
  appId: "1:156342452469:web:27908445d9ae94e030c5bc"
};

// Inicializa a aplicação Firebase
const app = initializeApp(firebaseConfig);

// Inicializa o Auth com persistência nativa local (mantém o utilizador logado no telemóvel)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Inicializa a base de dados Firestore
export const db = getFirestore(app);