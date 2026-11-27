import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

import { SelectableChip } from '../components/SelectableChip';
import { COLORS, HUMORES_CATEGORIZADOS, ACEITACOES_HOJE } from '../constants/theme';
import { atualizarMeusSentimentos } from '../services/firebaseService';
import { auth } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';

export const MyFeelingsScreen = () => {
  const { userData, logout } = useAuth();
  const scrollViewRef = useRef<any>(null);

  const [humores, setHumores] = useState<string[]>(['Calma']);
  const [limites, setLimites] = useState<string[]>([]);
  const [bateria, setBateria] = useState<number>(75);
  const [estresse, setEstresse] = useState<number>(20);
  const [recado, setRecado] = useState<string>('');
  const [modoAjuda, setModoAjuda] = useState<boolean>(false);
  const [salvando, setSalvando] = useState<boolean>(false);

  // Estados dos Recursos Nativos (Foto e Geolocalização)
  const [fotoBase64, setFotoBase64] = useState<string>('');
  const [localizacao, setLocalizacao] = useState<string>('');
  const [buscandoLocal, setBuscandoLocal] = useState<boolean>(false);

  // Estados para as opções personalizadas de "O que eu aceito hoje"
  const [opcoesCustom, setOpcoesCustom] = useState<string[]>([]);
  const [criandoOpcao, setCriandoOpcao] = useState<boolean>(false);
  const [novaOpcaoTexto, setNovaOpcaoTexto] = useState<string>('');

  useEffect(() => {
    const carregarOpcoesSalvas = async () => {
      try {
        const salvas = await AsyncStorage.getItem('@opcoes_aceitacao_custom');
        if (salvas) {
          setOpcoesCustom(JSON.parse(salvas));
        }
      } catch (e) {
        console.log('Erro ao carregar opções personalizadas:', e);
      }
    };
    carregarOpcoesSalvas();
  }, []);

  // RECURSO NATIVO 1A: Tirar foto com a Câmera
  const handleAbrirCamera = async () => {
    try {
      const permissao = await ImagePicker.requestCameraPermissionsAsync();
      if (permissao.status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Você precisa permitir o acesso à câmera nas configurações para tirar uma foto do momento.'
        );
        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.3, // Compressão leve para caber tranquilo no banco de dados
        base64: true,
      });

      if (!resultado.canceled && resultado.assets[0]?.base64) {
        setFotoBase64(`data:image/jpeg;base64,${resultado.assets[0].base64}`);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível abrir a câmera neste dispositivo.');
    }
  };

  // RECURSO NATIVO 1B: Escolher foto da Galeria
  const handleAbrirGaleria = async () => {
    try {
      const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissao.status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Você precisa permitir o acesso à galeria para escolher uma imagem.'
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.3,
        base64: true,
      });

      if (!resultado.canceled && resultado.assets[0]?.base64) {
        setFotoBase64(`data:image/jpeg;base64,${resultado.assets[0].base64}`);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível acessar a galeria.');
    }
  };

  // RECURSO NATIVO 2: Obter Geolocalização atual
  const handleObterLocalizacao = async () => {
    setBuscandoLocal(true);
    try {
      const permissao = await Location.requestForegroundPermissionsAsync();
      if (permissao.status !== 'granted') {
        Alert.alert(
          'Localização negada',
          'Sem permissão de GPS não conseguimos marcar onde você está. Você pode liberar isso nas configurações do celular.'
        );
        setBuscandoLocal(false);
        return;
      }

      const posicao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Traduz latitude/longitude para endereço legível
      const enderecos = await Location.reverseGeocodeAsync({
        latitude: posicao.coords.latitude,
        longitude: posicao.coords.longitude,
      });

      if (enderecos.length > 0) {
        const lugar = enderecos[0];
        const rua = lugar.street || lugar.district || '';
        const cidade = lugar.subregion || lugar.city || '';
        const textoFormatado = [rua, cidade].filter(Boolean).join(', ');
        setLocalizacao(textoFormatado || 'Localização registrada via GPS');
      } else {
        setLocalizacao(
          `Lat: ${posicao.coords.latitude.toFixed(3)}, Lon: ${posicao.coords.longitude.toFixed(3)}`
        );
      }
    } catch (error) {
      Alert.alert(
        'GPS indisponível',
        'Não foi possível obter sua localização agora. Verifique se o GPS do aparelho está ativado.'
      );
    } finally {
      setBuscandoLocal(false);
    }
  };

  const handleAbrirCriacao = () => {
    setCriandoOpcao(true);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const handleAdicionarOpcao = async () => {
    const textoLimpo = novaOpcaoTexto.trim();
    if (!textoLimpo) {
      setCriandoOpcao(false);
      return;
    }

    const todasExistentes = [...ACEITACOES_HOJE, ...opcoesCustom];
    if (todasExistentes.some((item) => item.toLowerCase() === textoLimpo.toLowerCase())) {
      Alert.alert('Ops', 'Essa opção já existe na lista.');
      return;
    }

    const atualizadas = [...opcoesCustom, textoLimpo];
    setOpcoesCustom(atualizadas);
    setLimites([...limites, textoLimpo]);
    setNovaOpcaoTexto('');
    setCriandoOpcao(false);

    try {
      await AsyncStorage.setItem('@opcoes_aceitacao_custom', JSON.stringify(atualizadas));
    } catch (e) {
      console.log('Erro ao salvar opção personalizada:', e);
    }
  };

  const handleRemoverOpcaoCustom = (opcao: string) => {
    Alert.alert(
      'Remover opção',
      `Deseja excluir "${opcao}" das suas opções personalizadas?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const filtradas = opcoesCustom.filter((item) => item !== opcao);
            setOpcoesCustom(filtradas);
            setLimites(limites.filter((item) => item !== opcao));
            await AsyncStorage.setItem('@opcoes_aceitacao_custom', JSON.stringify(filtradas));
          },
        },
      ]
    );
  };

  const toggle = (item: string, lista: string[], setLista: (v: string[]) => void) => {
    if (lista.includes(item)) {
      setLista(lista.filter((i) => i !== item));
    } else {
      setLista([...lista, item]);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair da conta',
      'Tem certeza que deseja encerrar a sessão neste aparelho?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível sair da conta.');
            }
          },
        },
      ]
    );
  };

  const handleConfirmar = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Sessão', 'Inicie sessão para sincronizar os sentimentos.');
      return;
    }

    if (!userData?.chaveCasal) {
      Alert.alert('Atenção', 'Chave do casal não encontrada.');
      return;
    }

    setSalvando(true);
    try {
      await atualizarMeusSentimentos(userData.chaveCasal, user.uid, {
        humores,
        bateriaSocial: bateria,
        estresse,
        limites,
        recado,
        emCriseExtrema: modoAjuda,
        fotoBase64,
        localizacao,
      });

      Alert.alert('Pronto! ✨', 'Os seus sentimentos, foto e local foram sincronizados.');
    } catch (err: any) {
      Alert.alert('Erro ao sincronizar', err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.dateText}>
              Olá, {userData?.nome || 'sua rotina hoje'}
            </Text>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={16} color={COLORS.textMain} />
              <Text style={styles.logoutText}>Sair</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Como você está?</Text>

          {userData?.chaveCasal && (
            <View style={styles.keyTag}>
              <Ionicons name="key-outline" size={12} color="#854D0E" />
              <Text style={styles.keyTagText}>
                Chave do casal: {userData.chaveCasal}
              </Text>
            </View>
          )}
        </View>

        {/* Botão de Emergência SOS */}
        <TouchableOpacity
          style={[styles.sosCard, modoAjuda && styles.sosCardActive]}
          onPress={() => setModoAjuda(!modoAjuda)}
        >
          <Text style={[styles.sosTitle, modoAjuda && styles.sosTitleActive]}>
            {modoAjuda
              ? '⚠️ MODO SOS ATIVADO (Ele verá isso com urgência)'
              : 'Precisa de ajuda agora? Toque aqui'}
          </Text>
        </TouchableOpacity>

        {/* Bloco de Humor Expandido */}
        <View style={[styles.blockCard, { backgroundColor: COLORS.yellowCard }]}>
          <Text style={styles.blockTitle}>Meu Humor Atual</Text>
          <Text style={styles.blockSubtitle}>Selecione quantos sentir agora:</Text>

          {HUMORES_CATEGORIZADOS.map((grupo) => (
            <View key={grupo.categoria} style={styles.categorySection}>
              <Text style={styles.categoryLabel}>{grupo.categoria}</Text>
              <View style={styles.chipsRow}>
                {grupo.itens.map((h) => (
                  <SelectableChip
                    key={h}
                    label={h}
                    selected={humores.includes(h)}
                    onPress={() => toggle(h, humores, setHumores)}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* NOVO BLOCO: Recursos Nativos (Foto do Momento & Localização) */}
        <View style={styles.whiteCard}>
          <Text style={styles.blockTitle}>Momento & Localização</Text>
          <Text style={styles.blockSubtitle}>
            Envie uma foto de como está agora ou marque onde você está (opcional):
          </Text>

          {/* Botões de Câmera, Galeria e GPS */}
          <View style={styles.nativeActionsRow}>
            <TouchableOpacity style={styles.nativeBtn} onPress={handleAbrirCamera}>
              <Ionicons name="camera-outline" size={18} color={COLORS.textMain} />
              <Text style={styles.nativeBtnText}>Câmera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.nativeBtn} onPress={handleAbrirGaleria}>
              <Ionicons name="images-outline" size={18} color={COLORS.textMain} />
              <Text style={styles.nativeBtnText}>Galeria</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nativeBtn}
              onPress={handleObterLocalizacao}
              disabled={buscandoLocal}
            >
              {buscandoLocal ? (
                <ActivityIndicator size="small" color={COLORS.textMain} />
              ) : (
                <>
                  <Ionicons name="location-outline" size={18} color={COLORS.textMain} />
                  <Text style={styles.nativeBtnText}>Onde estou</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Preview da Foto capturada */}
          {fotoBase64 ? (
            <View style={styles.photoPreviewContainer}>
              <Image source={{ uri: fotoBase64 }} style={styles.photoPreview} />
              <TouchableOpacity
                style={styles.removePhotoBtn}
                onPress={() => setFotoBase64('')}
              >
                <Ionicons name="close" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : null}

          {/* Tag da Localização obtida */}
          {localizacao ? (
            <View style={styles.locationBadge}>
              <Ionicons name="navigate" size={14} color="#166534" />
              <Text style={styles.locationBadgeText} numberOfLines={1}>
                {localizacao}
              </Text>
              <TouchableOpacity onPress={() => setLocalizacao('')}>
                <Ionicons name="close-circle" size={18} color="#166534" />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Bateria Social & Estresse */}
        <View style={[styles.blockCard, { backgroundColor: COLORS.blueCard }]}>
          <View style={styles.rowBetween}>
            <Text style={styles.blockTitle}>Bateria Social</Text>
            <View style={styles.blackBadge}>
              <Text style={styles.blackBadgeText}>{bateria}%</Text>
            </View>
          </View>

          <View style={styles.pillSelectorRow}>
            {[10, 25, 50, 75, 100].map((val) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.smallPill,
                  bateria === val && styles.smallPillActive,
                ]}
                onPress={() => setBateria(val)}
              >
                <Text
                  style={[
                    styles.smallPillText,
                    bateria === val && styles.smallPillTextActive,
                  ]}
                >
                  {val}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.rowBetween, { marginTop: 20 }]}>
            <Text style={styles.blockTitle}>Nível de Estresse</Text>
            <View style={styles.blackBadge}>
              <Text style={styles.blackBadgeText}>{estresse}%</Text>
            </View>
          </View>

          <View style={styles.pillSelectorRow}>
            {[10, 30, 50, 80, 100].map((val) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.smallPill,
                  estresse === val && styles.smallPillActive,
                ]}
                onPress={() => setEstresse(val)}
              >
                <Text
                  style={[
                    styles.smallPillText,
                    estresse === val && styles.smallPillTextActive,
                  ]}
                >
                  {val}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* O que aceito hoje + Opções Personalizadas */}
        <View style={styles.whiteCard}>
          <Text style={styles.blockTitle}>O que eu aceito hoje</Text>
          <Text style={styles.blockSubtitle}>
            Diga como a outra pessoa deve agir (segure nas suas opções para excluir):
          </Text>

          <View style={styles.chipsRow}>
            {ACEITACOES_HOJE.map((a) => (
              <SelectableChip
                key={a}
                label={a}
                selected={limites.includes(a)}
                onPress={() => toggle(a, limites, setLimites)}
              />
            ))}

            {opcoesCustom.map((custom) => (
              <TouchableOpacity
                key={custom}
                onLongPress={() => handleRemoverOpcaoCustom(custom)}
                activeOpacity={0.8}
              >
                <SelectableChip
                  label={`★ ${custom}`}
                  selected={limites.includes(custom)}
                  onPress={() => toggle(custom, limites, setLimites)}
                />
              </TouchableOpacity>
            ))}

            {!criandoOpcao && (
              <TouchableOpacity
                style={styles.addOptionPill}
                onPress={handleAbrirCriacao}
              >
                <Ionicons name="add" size={16} color={COLORS.textMain} />
                <Text style={styles.addOptionText}>Criar opção</Text>
              </TouchableOpacity>
            )}
          </View>

          {criandoOpcao && (
            <View style={styles.newOptionBox}>
              <TextInput
                style={styles.newOptionInput}
                placeholder="Ex: Traz um docinho, Só ficar junto..."
                placeholderTextColor={COLORS.textMuted}
                value={novaOpcaoTexto}
                onChangeText={setNovaOpcaoTexto}
                autoFocus
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 150);
                }}
              />
              <TouchableOpacity
                style={styles.saveOptionBtn}
                onPress={handleAdicionarOpcao}
              >
                <Ionicons name="checkmark" size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelOptionBtn}
                onPress={() => {
                  setCriandoOpcao(false);
                  setNovaOpcaoTexto('');
                }}
              >
                <Ionicons name="close" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
          )}

          <TextInput
            style={styles.textInput}
            placeholder="Algum recado pessoal opcional..."
            placeholderTextColor={COLORS.textMuted}
            value={recado}
            onChangeText={setRecado}
            multiline
            onFocus={() => {
              setTimeout(() => {
                scrollViewRef.current?.scrollToEnd({ animated: true });
              }, 150);
            }}
          />
        </View>

        {/* Botão de Envio */}
        <TouchableOpacity
          style={styles.actionPill}
          onPress={handleConfirmar}
          disabled={salvando}
        >
          <Text style={styles.actionPillText}>
            {salvando ? 'Sincronizando...' : 'Confirmar & Notificar'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 60, paddingBottom: 120 },
  header: { marginBottom: 20 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { fontSize: 14, color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase' },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
    gap: 4,
  },
  logoutText: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textMain, marginTop: 4 },
  keyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.yellowCard,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 8,
    gap: 5,
  },
  keyTagText: { fontSize: 11, fontWeight: '700', color: '#854D0E' },
  sosCard: { backgroundColor: COLORS.dangerBg, borderRadius: 20, padding: 14, alignItems: 'center', marginBottom: 16 },
  sosCardActive: { backgroundColor: '#DC2626' },
  sosTitle: { color: COLORS.dangerText, fontWeight: '700', fontSize: 14 },
  sosTitleActive: { color: '#FFFFFF' },
  blockCard: { borderRadius: 28, padding: 20, marginBottom: 16 },
  whiteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
  },
  blockTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textMain },
  blockSubtitle: { fontSize: 13, color: '#4B5563', marginTop: 4, marginBottom: 12 },
  nativeActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  nativeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderSoft,
    gap: 6,
  },
  nativeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  photoPreviewContainer: {
    marginTop: 14,
    position: 'relative',
    borderRadius: 20,
    overflow: 'hidden',
  },
  photoPreview: {
    width: '100%',
    height: 190,
    borderRadius: 20,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(9, 9, 11, 0.75)',
    width: 30,
    height: 30,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginTop: 12,
    gap: 8,
  },
  locationBadgeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
  },
  categorySection: { marginTop: 12, marginBottom: 6 },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#78350F',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  addOptionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#A1A1AA',
    marginRight: 8,
    marginBottom: 8,
    gap: 4,
  },
  addOptionText: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  newOptionBox: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 8, gap: 8 },
  newOptionInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textMain,
    borderWidth: 1.5,
    borderColor: COLORS.pillDark,
  },
  saveOptionBtn: {
    backgroundColor: COLORS.pillDark,
    width: 38,
    height: 38,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelOptionBtn: {
    backgroundColor: '#F4F4F5',
    width: 38,
    height: 38,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  blackBadge: { backgroundColor: '#09090B', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  blackBadgeText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  pillSelectorRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  smallPill: { backgroundColor: 'rgba(255,255,255,0.7)', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999 },
  smallPillActive: { backgroundColor: '#09090B' },
  smallPillText: { color: '#09090B', fontSize: 13, fontWeight: '700' },
  smallPillTextActive: { color: '#FFFFFF' },
  textInput: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    color: COLORS.textMain,
    minHeight: 50,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  actionPill: { backgroundColor: COLORS.pillDark, borderRadius: 999, paddingVertical: 18, alignItems: 'center', marginTop: 10 },
  actionPillText: { color: COLORS.pillText, fontSize: 16, fontWeight: '700' },
});