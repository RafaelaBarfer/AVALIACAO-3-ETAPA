import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { COLORS } from '../constants/theme';

interface AuthScreenProps {
  onGoToSetup: (dadosIniciais: { nome: string; email: string; pass: string; chaveCasal: string }) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onGoToSetup }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [chaveConexao, setChaveConexao] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha.');
      return;
    }

    if (isLogin) {
      // Iniciar sessão
      setCarregando(true);
      try {
        await signInWithEmailAndPassword(auth, email.trim(), senha);
      } catch (err: any) {
        Alert.alert('Falha ao entrar', 'E-mail ou senha inválidos.');
      } finally {
        setCarregando(false);
      }
    } else {
      // Criação de Conta: valida e avança para a personalização de perfil
      if (!nome.trim()) {
        Alert.alert('Atenção', 'Informe como deseja ser chamada(o).');
        return;
      }
      if (chaveConexao.trim().length < 8) {
        Alert.alert('Chave curta', 'A chave do casal deve conter no mínimo 8 dígitos.');
        return;
      }

      onGoToSetup({
        nome: nome.trim(),
        email: email.trim(),
        pass: senha,
        chaveCasal: chaveConexao.trim(),
      });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.brandSubtitle}>Conexão & Afeto</Text>
          <Text style={styles.brandTitle}>Nós dois.</Text>
          <Text style={styles.brandDescription}>
            Um espaço seguro para você e sua pessoa querida se entenderem sem atrito.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabSelector}>
            <TouchableOpacity
              style={[styles.tabButton, isLogin && styles.tabButtonActive]}
              onPress={() => setIsLogin(true)}
            >
              <Text style={[styles.tabText, isLogin && styles.tabTextActive]}>Entrar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabButton, !isLogin && styles.tabButtonActive]}
              onPress={() => setIsLogin(false)}
            >
              <Text style={[styles.tabText, !isLogin && styles.tabTextActive]}>Criar Conta</Text>
            </TouchableOpacity>
          </View>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Como quer ser chamada(o)?</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Rafa"
                placeholderTextColor={COLORS.textMuted}
                value={nome}
                onChangeText={setNome}
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="seuemail@exemplo.com"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
            />
          </View>

          {!isLogin && (
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Chave Secreta do Casal</Text>
                <View style={styles.miniBadge}>
                  <Text style={styles.miniBadgeText}>Mín. 8 dígitos</Text>
                </View>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: GabrielERafa2026"
                placeholderTextColor={COLORS.textMuted}
                value={chaveConexao}
                onChangeText={setChaveConexao}
                autoCapitalize="none"
              />
              <Text style={styles.helperText}>
                Combinem essa mesma palavra/código para sincronizar os aparelhos.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.submitPill}
            onPress={handleSubmit}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitPillText}>
                {isLogin ? 'Entrar no App' : 'Continuar para Perfil'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, padding: 24, paddingTop: 70, justifyContent: 'center' },
  header: { marginBottom: 28 },
  brandSubtitle: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1.5 },
  brandTitle: { fontSize: 40, fontWeight: '900', color: COLORS.textMain, marginTop: 2, letterSpacing: -1 },
  brandDescription: { fontSize: 14, color: '#4B5563', marginTop: 6, lineHeight: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 32, padding: 24, borderWidth: 1.5, borderColor: COLORS.borderSoft },
  tabSelector: { flexDirection: 'row', backgroundColor: '#F4F4F5', borderRadius: 999, padding: 4, marginBottom: 24 },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 999 },
  tabButtonActive: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.textMain, fontWeight: '800' },
  inputGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.textMain, marginBottom: 6 },
  miniBadge: { backgroundColor: COLORS.yellowCard, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  miniBadgeText: { fontSize: 10, fontWeight: '800', color: '#854D0E' },
  input: { backgroundColor: COLORS.background, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 13, fontSize: 14, color: COLORS.textMain, borderWidth: 1, borderColor: COLORS.borderSoft },
  helperText: { fontSize: 11, color: COLORS.textMuted, marginTop: 6, lineHeight: 16 },
  submitPill: { backgroundColor: COLORS.pillDark, borderRadius: 999, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
  submitPillText: { color: COLORS.pillText, fontSize: 15, fontWeight: '700' },
});