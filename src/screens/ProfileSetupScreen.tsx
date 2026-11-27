import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, CONDICOES_MENTAIS, AVATARES_PREDEFINIDOS } from '../constants/theme';
import { cadastrarUsuario } from '../services/firebaseService';

interface ProfileSetupScreenProps {
  dadosIniciais: {
    nome: string;
    email: string;
    pass: string;
    chaveCasal: string;
  };
  onConcluido: () => void;
  onVoltar: () => void;
}

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({
  dadosIniciais,
  onConcluido,
  onVoltar,
}) => {
  const [condicoesSelecionadas, setCondicoesSelecionadas] = useState<string[]>([]);
  const [avatarEscolhido, setAvatarEscolhido] = useState<string>('1');
  const [salvando, setSalvando] = useState(false);

  const toggleCondicao = (item: string) => {
    const opcaoApoio = 'Não tenho condições (apenas apoio)';
    if (item === opcaoApoio) {
      setCondicoesSelecionadas([opcaoApoio]);
      return;
    }
    let novaLista = condicoesSelecionadas.filter((c) => c !== opcaoApoio);
    if (novaLista.includes(item)) {
      novaLista = novaLista.filter((c) => c !== item);
    } else {
      novaLista.push(item);
    }
    setCondicoesSelecionadas(novaLista);
  };

  const handleFinalizar = async () => {
    setSalvando(true);
    try {
      await cadastrarUsuario(
        dadosIniciais.nome,
        dadosIniciais.email,
        dadosIniciais.pass,
        dadosIniciais.chaveCasal,
        condicoesSelecionadas,
        avatarEscolhido
      );
      onConcluido();
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        Alert.alert(
          'E-mail já cadastrado',
          'Este e-mail já possui uma conta. Toque em "Voltar" no topo da tela para usar outro e-mail ou entrar na sua conta.'
        );
      } else if (err.code === 'auth/invalid-email') {
        Alert.alert(
          'E-mail inválido',
          'Verifique se o e-mail foi digitado corretamente. Toque em "Voltar" no topo para corrigir.'
        );
      } else if (err.code === 'auth/weak-password') {
        Alert.alert(
          'Senha muito fraca',
          'A senha precisa ter pelo menos 6 caracteres. Toque em "Voltar" no topo para alterar.'
        );
      } else {
        Alert.alert('Erro ao criar conta', err.message);
      }
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Botão Voltar no topo */}
      <TouchableOpacity style={styles.backButton} onPress={onVoltar}>
        <Ionicons name="arrow-back" size={18} color={COLORS.textMain} />
        <Text style={styles.backButtonText}>Voltar e editar dados</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.stepText}>Passo 2 de 2 • Personalização</Text>
        <Text style={styles.title}>Fale um pouco sobre você</Text>
        <Text style={styles.subtitle}>
          Isso ajuda o seu parceiro a entender os seus momentos e gatilhos com empatia.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Escolhe o teu ícone de perfil</Text>
        <View style={styles.avatarRow}>
          {AVATARES_PREDEFINIDOS.map((av) => {
            const isSelected = avatarEscolhido === av.id;
            return (
              <TouchableOpacity
                key={av.id}
                style={[styles.avatarBubble, isSelected && styles.avatarBubbleActive]}
                onPress={() => setAvatarEscolhido(av.id)}
              >
                <Text style={styles.avatarEmoji}>{av.emoji}</Text>
                <Text style={[styles.avatarLabel, isSelected && styles.avatarLabelActive]}>
                  {av.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Particularidades & Saúde Mental</Text>
        <View style={styles.chipsContainer}>
          {CONDICOES_MENTAIS.map((condicao) => {
            const isSelected = condicoesSelecionadas.includes(condicao);
            return (
              <TouchableOpacity
                key={condicao}
                style={[
                  styles.mentalChip,
                  isSelected ? styles.mentalChipActive : styles.mentalChipDefault,
                ]}
                onPress={() => toggleCondicao(condicao)}
              >
                <Text
                  style={[
                    styles.mentalChipText,
                    isSelected ? styles.mentalTextActive : styles.mentalTextDefault,
                  ]}
                >
                  {condicao}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity
        style={styles.finishPill}
        onPress={handleFinalizar}
        disabled={salvando}
      >
        {salvando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.finishPillText}>Tudo Pronto! Entrar no Espaço</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, paddingTop: 55, paddingBottom: 40 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
    marginBottom: 18,
    gap: 6,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  header: { marginBottom: 24 },
  stepText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.textMain, marginTop: 4, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#4B5563', marginTop: 6, lineHeight: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 20, marginBottom: 18, borderWidth: 1.5, borderColor: COLORS.borderSoft },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 16 },
  avatarRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  avatarBubble: { width: '30%', backgroundColor: COLORS.background, borderRadius: 20, paddingVertical: 14, alignItems: 'center', marginBottom: 10, borderWidth: 1.5, borderColor: COLORS.borderSoft },
  avatarBubbleActive: { backgroundColor: COLORS.yellowCard, borderColor: '#EAB308' },
  avatarEmoji: { fontSize: 28, marginBottom: 4 },
  avatarLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  avatarLabelActive: { color: '#854D0E', fontWeight: '800' },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  mentalChip: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 999, marginRight: 8, marginBottom: 10, borderWidth: 1.5 },
  mentalChipDefault: { backgroundColor: COLORS.mentalDefaultBg, borderColor: COLORS.mentalDefaultBorder },
  mentalChipActive: { backgroundColor: COLORS.mentalActiveBg, borderColor: COLORS.mentalActiveBorder },
  mentalChipText: { fontSize: 13, fontWeight: '600' },
  mentalTextDefault: { color: COLORS.mentalDefaultText },
  mentalTextActive: { color: COLORS.mentalActiveText, fontWeight: '700' },
  finishPill: { backgroundColor: COLORS.pillDark, borderRadius: 999, paddingVertical: 18, alignItems: 'center', marginTop: 8 },
  finishPillText: { color: COLORS.pillText, fontSize: 16, fontWeight: '800' },
});