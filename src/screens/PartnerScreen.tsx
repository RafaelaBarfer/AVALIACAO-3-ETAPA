import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { escutarSentimentosParceiro, DadosSentimentos } from '../services/firebaseService';
import { useAuth } from '../contexts/AuthContext';

export const PartnerScreen = () => {
  const { user, userData } = useAuth();
  const [partnerData, setPartnerData] = useState<DadosSentimentos | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!user || !userData?.chaveCasal) {
      setCarregando(false);
      return;
    }

    const unsubscribe = escutarSentimentosParceiro(
      userData.chaveCasal,
      user.uid,
      (dados) => {
        setPartnerData(dados);
        setCarregando(false);
      }
    );

    return () => unsubscribe();
  }, [user, userData?.chaveCasal]);

  if (carregando) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.pillDark} />
      </View>
    );
  }

  if (!partnerData) {
    return (
      <View style={[styles.container, styles.center, { padding: 24 }]}>
        <Text style={styles.emptyTitle}>
          À espera do primeiro registro... 💌
        </Text>
        <Text style={styles.emptySubtitle}>
          Assim que a sua pessoa querida entrar e confirmar as escolhas dela, o estado aparecerá aqui em tempo real.
        </Text>
      </View>
    );
  }

  if (partnerData.emCriseExtrema) {
    return (
      <View style={[styles.container, styles.emergencyContainer]}>
        <View style={styles.emergencyCard}>
          <Text style={styles.emergencyIcon}>⚠️</Text>
          <Text style={styles.emergencyTitle}>{partnerData.nome} precisa de ajuda agora!</Text>
          <Text style={styles.emergencySubtitle}>
            Modo SOS ativado. Entre em contato ou ofereça apoio presencial sem cobrar respostas longas.
          </Text>
          <TouchableOpacity style={styles.emergencyButton}>
            <Text style={styles.emergencyButtonText}>Entrar em contato</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.dateText}>
          Atualizado às {partnerData.ultimaAtualizacao || 'pouco'}
        </Text>
        <Text style={styles.title}>Como {partnerData.nome} está:</Text>

        {/* Exibe a localização se o parceiro tiver marcado */}
        {partnerData.localizacao ? (
          <View style={styles.locationPill}>
            <Ionicons name="location" size={14} color="#166534" />
            <Text style={styles.locationPillText}>{partnerData.localizacao}</Text>
          </View>
        ) : null}
      </View>

      {/* Exibe a Foto do Momento se o parceiro tiver enviado */}
      {partnerData.fotoBase64 ? (
        <View style={styles.photoCard}>
          <Text style={styles.photoCaption}>📸 Momento registrado agora:</Text>
          <Image
            source={{ uri: partnerData.fotoBase64 }}
            style={styles.partnerPhoto}
          />
        </View>
      ) : null}

      {partnerData.particularidadeRecente ? (
        <View style={styles.alertCard}>
          <Text style={styles.alertBadge}>Aviso recente</Text>
          <Text style={styles.alertText}>{partnerData.particularidadeRecente}</Text>
        </View>
      ) : null}

      <View style={[styles.blockCard, { backgroundColor: COLORS.yellowCard }]}>
        <Text style={styles.cardHeader}>Humor Registrado</Text>
        <View style={styles.tagWrap}>
          {partnerData.humores?.map((h) => (
            <View key={h} style={styles.blackPill}>
              <Text style={styles.blackPillText}>{h}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.blockCard, { backgroundColor: COLORS.blueCard }]}>
        <View style={styles.meterSection}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeader}>Bateria Social</Text>
            <View style={styles.roundBadge}>
              <Text style={styles.roundBadgeText}>{partnerData.bateriaSocial}%</Text>
            </View>
          </View>
          {partnerData.bateriaSocial <= 30 && (
            <Text style={styles.helperNotice}>
              💡 Bateria baixa: Evite cobranças ou conversas densas agora.
            </Text>
          )}
        </View>

        <View style={[styles.meterSection, { marginTop: 16 }]}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeader}>Nível de Estresse</Text>
            <View style={styles.roundBadge}>
              <Text style={styles.roundBadgeText}>{partnerData.estresse}%</Text>
            </View>
          </View>
          {partnerData.estresse >= 80 && (
            <Text style={styles.dangerNotice}>
              ⚠️ Nível crítico: Alta chance de sobrecarga ou estafa.
            </Text>
          )}
        </View>
      </View>

      <View style={styles.whiteCard}>
        <Text style={styles.cardHeader}>Como agir com {partnerData.nome} agora:</Text>
        <View style={styles.tagWrap}>
          {partnerData.limites?.map((l) => (
            <View key={l} style={styles.outlinePill}>
              <Text style={styles.outlinePillText}>{l}</Text>
            </View>
          ))}
        </View>

        {partnerData.recado ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>Recado:</Text>
            <Text style={styles.noteText}>"{partnerData.recado}"</Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 95 },
  header: { marginBottom: 20 },
  dateText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase' },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textMain, marginTop: 4 },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 10,
    gap: 6,
  },
  locationPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
  },
  photoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
  },
  photoCaption: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 10,
    marginLeft: 4,
  },
  partnerPhoto: {
    width: '100%',
    height: 220,
    borderRadius: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textMain, textAlign: 'center' },
  emptySubtitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 8, textAlign: 'center', lineHeight: 18 },
  alertCard: { backgroundColor: '#FEF3C7', borderRadius: 20, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#FDE047' },
  alertBadge: { fontSize: 11, fontWeight: '800', color: '#B45309', textTransform: 'uppercase', marginBottom: 2 },
  alertText: { fontSize: 14, fontWeight: '600', color: '#92400E' },
  blockCard: { borderRadius: 28, padding: 20, marginBottom: 16 },
  whiteCard: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 20, marginBottom: 16, borderWidth: 1.5, borderColor: COLORS.borderSoft },
  cardHeader: { fontSize: 17, fontWeight: '800', color: COLORS.textMain, marginBottom: 10 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  blackPill: { backgroundColor: '#18181B', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999 },
  blackPillText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  outlinePill: { backgroundColor: '#F4F4F5', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  outlinePillText: { color: '#27272A', fontWeight: '600', fontSize: 13 },
  meterSection: { backgroundColor: 'rgba(255, 255, 255, 0.45)', borderRadius: 20, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundBadge: { backgroundColor: '#18181B', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  roundBadgeText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  helperNotice: { color: '#0369A1', fontSize: 12, fontWeight: '600', marginTop: 6 },
  dangerNotice: { color: '#DC2626', fontSize: 12, fontWeight: '700', marginTop: 6 },
  noteBox: { marginTop: 16, backgroundColor: '#F9FAFB', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: COLORS.borderSoft },
  noteLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  noteText: { fontSize: 14, color: COLORS.textMain, fontStyle: 'italic' },
  emergencyContainer: { justifyContent: 'center', padding: 24 },
  emergencyCard: { backgroundColor: '#FEE2E2', borderRadius: 32, padding: 28, alignItems: 'center', borderWidth: 2, borderColor: '#EF4444' },
  emergencyIcon: { fontSize: 48, marginBottom: 12 },
  emergencyTitle: { fontSize: 22, fontWeight: '800', color: '#991B1B', textAlign: 'center', marginBottom: 8 },
  emergencySubtitle: { fontSize: 14, color: '#7F1D1D', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  emergencyButton: { backgroundColor: '#DC2626', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 999, width: '100%', alignItems: 'center' },
  emergencyButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});