import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import {
  RegraDeOuro,
  adicionarRegraDeOuro,
  escutarRegrasDeOuro,
  atualizarRegraDeOuro,
  excluirRegraDeOuro,
} from '../services/firebaseService';
import { GoldenRuleCard } from '../components/GoldenRuleCard';

type VigenciaOption = 'Hoje' | 'Esta Semana' | 'Permanente';

export const GoldenRulesScreen = () => {
  const { userData } = useAuth();

  const [regras, setRegras] = useState<RegraDeOuro[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Estados do Formulário (3 campos obrigatórios)
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [vigencia, setVigencia] = useState<VigenciaOption>('Esta Semana');
  const [detalhes, setDetalhes] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Filtro de consulta
  const [apenasAtivas, setApenasAtivas] = useState(false);

  useEffect(() => {
    if (!userData?.chaveCasal) {
      setCarregando(false);
      return;
    }

    const unsubscribe = escutarRegrasDeOuro(userData.chaveCasal, (lista) => {
      setRegras(lista);
      setCarregando(false);
    });

    return () => unsubscribe();
  }, [userData?.chaveCasal]);

  const limparFormulario = () => {
    setEditandoId(null);
    setTitulo('');
    setVigencia('Esta Semana');
    setDetalhes('');
    setMostrarFormulario(false);
  };

  // Cadastrar ou Salvar Edição (com validação dos 3 campos)
  const handleSalvarRegra = async () => {
    if (!titulo.trim() || !detalhes.trim() || !vigencia) {
      Alert.alert(
        'Campos obrigatórios',
        'Preencha o título da regra, a duração e os detalhes antes de salvar.'
      );
      return;
    }

    if (!userData?.chaveCasal) return;

    setSalvando(true);
    try {
      if (editandoId) {
        await atualizarRegraDeOuro(userData.chaveCasal, editandoId, {
          titulo: titulo.trim(),
          vigencia,
          detalhes: detalhes.trim(),
        });
        Alert.alert('Atualizado! ✨', 'A Regra de Ouro foi alterada.');
      } else {
        await adicionarRegraDeOuro(userData.chaveCasal, {
          titulo: titulo.trim(),
          vigencia,
          detalhes: detalhes.trim(),
          ativa: true,
          autorNome: userData.nome || 'Parceiro(a)',
        });
        Alert.alert('Adicionada! 💛', 'Nova Regra de Ouro fixada no mural.');
      }
      limparFormulario();
    } catch (err: any) {
      Alert.alert('Erro ao salvar', err.message);
    } finally {
      setSalvando(false);
    }
  };

  const handleAlternarAtiva = async (regra: RegraDeOuro) => {
    if (!userData?.chaveCasal) return;
    try {
      await atualizarRegraDeOuro(userData.chaveCasal, regra.id, {
        ativa: !regra.ativa,
      });
    } catch (err: any) {
      Alert.alert('Erro', 'Não foi possível atualizar o status.');
    }
  };

  const handleIniciarEdicao = (regra: RegraDeOuro) => {
    setEditandoId(regra.id);
    setTitulo(regra.titulo);
    setVigencia(regra.vigencia);
    setDetalhes(regra.detalhes);
    setMostrarFormulario(true);
  };

  const handleExcluir = (regra: RegraDeOuro) => {
    Alert.alert(
      'Excluir Regra de Ouro',
      `Deseja remover "${regra.titulo}" do mural do casal?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            if (!userData?.chaveCasal) return;
            try {
              await excluirRegraDeOuro(userData.chaveCasal, regra.id);
            } catch (err: any) {
              Alert.alert('Erro ao excluir', err.message);
            }
          },
        },
      ]
    );
  };

  const regrasFiltradas = apenasAtivas
    ? regras.filter((r) => r.ativa)
    : regras;

  if (carregando) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.pillDark} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topSection}>
        <View style={styles.header}>
          <Text style={styles.subtitleTop}>Acordos & Combinados</Text>
          <Text style={styles.title}>Regras de Ouro</Text>
          <Text style={styles.description}>
            Combinados do dia ou da semana para evitar desgaste e alinhar expectativas.
          </Text>
        </View>

        {/* Botão para abrir/fechar o formulário + Filtro */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.newRuleBtn}
            onPress={() => {
              if (mostrarFormulario) {
                limparFormulario();
              } else {
                setMostrarFormulario(true);
              }
            }}
          >
            <Ionicons
              name={mostrarFormulario ? 'close' : 'add'}
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.newRuleBtnText}>
              {mostrarFormulario ? 'Fechar formulário' : 'Nova Regra de Ouro'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterBtn, apenasAtivas && styles.filterBtnActive]}
            onPress={() => setApenasAtivas(!apenasAtivas)}
          >
            <Text
              style={[
                styles.filterBtnText,
                apenasAtivas && styles.filterBtnTextActive,
              ]}
            >
              {apenasAtivas ? 'Só Ativas' : 'Todas'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Formulário fora da FlatList para o teclado nunca perder o foco */}
        {mostrarFormulario && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editandoId ? 'Editar Regra de Ouro' : 'Criar Nova Regra de Ouro'}
            </Text>

            <Text style={styles.label}>1. Qual é o combinado?</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Não falar sobre minha família esta semana"
              placeholderTextColor={COLORS.textMuted}
              value={titulo}
              onChangeText={setTitulo}
            />

            <Text style={styles.label}>2. Por quanto tempo vale?</Text>
            <View style={styles.vigenciaRow}>
              {(['Hoje', 'Esta Semana', 'Permanente'] as VigenciaOption[]).map(
                (opcao) => (
                  <TouchableOpacity
                    key={opcao}
                    style={[
                      styles.vigenciaChip,
                      vigencia === opcao && styles.vigenciaChipActive,
                    ]}
                    onPress={() => setVigencia(opcao)}
                  >
                    <Text
                      style={[
                        styles.vigenciaChipText,
                        vigencia === opcao && styles.vigenciaChipTextActive,
                      ]}
                    >
                      {opcao}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>

            <Text style={styles.label}>3. Detalhes ou como ajudar:</Text>
            <TextInput
              style={[styles.input, { minHeight: 65 }]}
              placeholder="Ex: Estou cansada desse assunto, prefiro focar em coisas leves..."
              placeholderTextColor={COLORS.textMuted}
              value={detalhes}
              onChangeText={setDetalhes}
              multiline
            />

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSalvarRegra}
              disabled={salvando}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>
                  {editandoId ? 'Salvar Alterações' : 'Fixar no Mural'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Lista com FlatList */}
      <FlatList
        data={regrasFiltradas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <GoldenRuleCard
            regra={item}
            onAlternarAtiva={handleAlternarAtiva}
            onEditar={handleIniciarEdicao}
            onExcluir={handleExcluir}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Nenhuma regra por aqui ainda ✨</Text>
            <Text style={styles.emptyText}>
              Toque em "Nova Regra de Ouro" acima para registrar um combinado do dia ou da semana.
            </Text>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { justifyContent: 'center', alignItems: 'center' },
  topSection: { paddingHorizontal: 20, paddingTop: 60 },
  listContent: { paddingHorizontal: 20, paddingBottom: 110 },
  header: { marginBottom: 16 },
  subtitleTop: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textMain,
    marginTop: 4,
  },
  description: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 6,
    lineHeight: 19,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },
  newRuleBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.pillDark,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  newRuleBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  filterBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
  },
  filterBtnActive: {
    backgroundColor: COLORS.yellowCard,
    borderColor: '#EAB308',
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  filterBtnTextActive: {
    color: '#854D0E',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
  },
  formTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textMain,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  vigenciaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  vigenciaChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  vigenciaChipActive: {
    backgroundColor: COLORS.yellowCard,
    borderColor: '#EAB308',
  },
  vigenciaChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  vigenciaChipTextActive: {
    color: '#854D0E',
  },
  saveBtn: {
    backgroundColor: COLORS.pillDark,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
    marginTop: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
});