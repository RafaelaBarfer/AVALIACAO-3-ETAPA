import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { RegraDeOuro } from '../services/firebaseService';

interface GoldenRuleCardProps {
  regra: RegraDeOuro;
  onAlternarAtiva: (regra: RegraDeOuro) => void;
  onEditar: (regra: RegraDeOuro) => void;
  onExcluir: (regra: RegraDeOuro) => void;
}

export const GoldenRuleCard: React.FC<GoldenRuleCardProps> = ({
  regra,
  onAlternarAtiva,
  onEditar,
  onExcluir,
}) => {
  return (
    <View style={[styles.card, !regra.ativa && styles.cardInactive]}>
      {/* Linha superior: Selo de Vigência + Status Ativo/Pausado */}
      <View style={styles.topRow}>
        <View style={styles.vigenciaBadge}>
          <Ionicons name="time-outline" size={12} color="#854D0E" />
          <Text style={styles.vigenciaText}>{regra.vigencia}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.statusPill,
            regra.ativa ? styles.statusActive : styles.statusPaused,
          ]}
          onPress={() => onAlternarAtiva(regra)}
        >
          <Text
            style={[
              styles.statusText,
              regra.ativa ? styles.statusTextActive : styles.statusTextPaused,
            ]}
          >
            {regra.ativa ? '● Ativa' : '○ Pausada'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Título e Detalhes da Regra */}
      <Text style={[styles.title, !regra.ativa && styles.textMuted]}>
        {regra.titulo}
      </Text>

      <Text style={styles.details}>{regra.detalhes}</Text>

      {/* Rodapé: Autor + Botões de Editar e Excluir */}
      <View style={styles.footer}>
        <Text style={styles.authorText}>Combinado por {regra.autorNome}</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => onEditar(regra)}
          >
            <Ionicons name="pencil-outline" size={16} color={COLORS.textMain} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconBtn, styles.deleteBtn]}
            onPress={() => onExcluir(regra)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.dangerText} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
  },
  cardInactive: {
    opacity: 0.65,
    backgroundColor: '#FAFAFA',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  vigenciaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.yellowCard,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  vigenciaText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#854D0E',
    textTransform: 'uppercase',
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusActive: {
    backgroundColor: '#DCFCE7',
  },
  statusPaused: {
    backgroundColor: '#F4F4F5',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusTextActive: {
    color: '#166534',
  },
  statusTextPaused: {
    color: COLORS.textMuted,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 4,
  },
  textMuted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  details: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F4F4F5',
    paddingTop: 10,
  },
  authorText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    backgroundColor: COLORS.background,
    padding: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  deleteBtn: {
    backgroundColor: COLORS.dangerBg,
    borderColor: '#FECACA',
  },
});