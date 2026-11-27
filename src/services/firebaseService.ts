import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export interface DadosSentimentos {
  nome: string;
  humores: string[];
  bateriaSocial: number;
  estresse: number;
  limites: string[];
  recado: string;
  emCriseExtrema: boolean;
  particularidadeRecente?: string;
  fotoBase64?: string;
  localizacao?: string;
  ultimaAtualizacao?: string;
}

// Tipagem de cada item do Mural "Regra de Ouro"
export interface RegraDeOuro {
  id: string;
  titulo: string;
  vigencia: 'Hoje' | 'Esta Semana' | 'Permanente';
  detalhes: string;
  ativa: boolean;
  autorNome: string;
  criadoEm: string;
}

// 1. Criar Conta com a Chave de Conexão
export const cadastrarUsuario = async (
  nome: string,
  email: string,
  pass: string,
  chaveCasal: string,
  condicoes: string[],
  avatar: string
) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  const uid = userCredential.user.uid;

  await setDoc(doc(db, 'usuarios', uid), {
    uid,
    nome,
    email,
    chaveCasal: chaveCasal.trim(),
    condicoes,
    avatar,
  });

  const refCasal = doc(db, 'conexoes', chaveCasal.trim());
  const snapCasal = await getDoc(refCasal);

  if (!snapCasal.exists()) {
    await setDoc(refCasal, {
      criadoEm: new Date().toISOString(),
    });
  }

  await setDoc(
    refCasal,
    {
      [uid]: {
        nome,
        humores: ['Calma'],
        bateriaSocial: 70,
        estresse: 20,
        limites: ['Carinho'],
        recado: '',
        emCriseExtrema: false,
        fotoBase64: '',
        localizacao: '',
        ultimaAtualizacao: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    },
    { merge: true }
  );

  return uid;
};

// 2. Entrar na Conta
export const entrarUsuario = async (email: string, pass: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, pass);
  const uid = userCredential.user.uid;

  const snap = await getDoc(doc(db, 'usuarios', uid));
  if (snap.exists()) {
    return snap.data();
  }
  return null;
};

// 3. Salvar as mudanças de Sentimentos
export const atualizarMeusSentimentos = async (
  chaveCasal: string,
  uid: string,
  dados: Partial<DadosSentimentos>
) => {
  const refCasal = doc(db, 'conexoes', chaveCasal.trim());
  await updateDoc(refCasal, {
    [`${uid}.humores`]: dados.humores,
    [`${uid}.bateriaSocial`]: dados.bateriaSocial,
    [`${uid}.estresse`]: dados.estresse,
    [`${uid}.limites`]: dados.limites,
    [`${uid}.recado`]: dados.recado,
    [`${uid}.emCriseExtrema`]: dados.emCriseExtrema,
    [`${uid}.particularidadeRecente`]: dados.particularidadeRecente || '',
    [`${uid}.fotoBase64`]: dados.fotoBase64 || '',
    [`${uid}.localizacao`]: dados.localizacao || '',
    [`${uid}.ultimaAtualizacao`]: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  });
};

// 4. Escutar em tempo real o que o parceiro faz
export const escutarSentimentosParceiro = (
  chaveCasal: string,
  meuUid: string,
  callback: (dadosParceiro: DadosSentimentos | null) => void
) => {
  const refCasal = doc(db, 'conexoes', chaveCasal.trim());

  return onSnapshot(refCasal, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      const keys = Object.keys(data).filter(
        (k) => k !== meuUid && k !== 'criadoEm'
      );

      if (keys.length > 0) {
        const parceiroUid = keys[0];
        callback(data[parceiroUid] as DadosSentimentos);
      } else {
        callback(null);
      }
    } else {
      callback(null);
    }
  });
};

// =========================================================
// FUNÇÕES DO MURAL "REGRA DE OURO" (CRUD NO FIRESTORE)
// =========================================================

// C - Create: Adicionar nova Regra de Ouro
export const adicionarRegraDeOuro = async (
  chaveCasal: string,
  novaRegra: Omit<RegraDeOuro, 'id' | 'criadoEm'>
) => {
  const colRef = collection(db, 'conexoes', chaveCasal.trim(), 'regrasDeOuro');
  await addDoc(colRef, {
    ...novaRegra,
    criadoEm: new Date().toISOString(),
  });
};

// R - Read: Escutar lista de Regras de Ouro em tempo real
export const escutarRegrasDeOuro = (
  chaveCasal: string,
  callback: (regras: RegraDeOuro[]) => void
) => {
  const colRef = collection(db, 'conexoes', chaveCasal.trim(), 'regrasDeOuro');
  const q = query(colRef, orderBy('criadoEm', 'desc'));

  return onSnapshot(q, (snapshot) => {
    const lista: RegraDeOuro[] = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<RegraDeOuro, 'id'>),
    }));
    callback(lista);
  });
};

// U - Update: Alterar status (ativa/pausada) ou dados de uma Regra de Ouro
export const atualizarRegraDeOuro = async (
  chaveCasal: string,
  regraId: string,
  dadosAtualizados: Partial<RegraDeOuro>
) => {
  const docRef = doc(db, 'conexoes', chaveCasal.trim(), 'regrasDeOuro', regraId);
  await updateDoc(docRef, dadosAtualizados);
};

// D - Delete: Excluir uma Regra de Ouro
export const excluirRegraDeOuro = async (
  chaveCasal: string,
  regraId: string
) => {
  const docRef = doc(db, 'conexoes', chaveCasal.trim(), 'regrasDeOuro', regraId);
  await deleteDoc(docRef);
};