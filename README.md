# Nós Dois. — Conexão & Afeto

Aplicativo móvel desenvolvido em React Native, TypeScript e Expo como projeto prático da disciplina de **Desenvolvimento para Dispositivos Móveis** (AlfaUNIPAC).

---

## 1. Finalidade do Aplicativo

O **Nós Dois.** é um espaço seguro e intuitivo criado para ajudar casais a comunicarem seu estado emocional, nível de energia, limites diários e acordos de convivência em tempo real, prevenindo desgaste e falhas de comunicação no dia a dia.

---

## 2. Funcionalidades Implementadas

* **Autenticação e Vinculação por Chave Secreta do Casal:** Cadastro e login com e-mail/senha, personalização de perfil (avatar e particularidades de saúde mental) e sincronização exclusiva entre dois aparelhos por meio de uma chave compartilhada.
* **Check-in Emocional Diário (Tela "Eu"):**
  * Seleção múltipla de 24 estados emocionais organizados em 4 categorias.
  * Indicadores percentuais de **Bateria Social** e **Nível de Estresse**.
  * Definição de limites diários (*"O que eu aceito hoje"*) com possibilidade de criar e excluir opções personalizadas.
  * **Modo SOS:** Alerta visual de urgência para momentos de crise.
* **Mural "Regras de Ouro" (CRUD Completo com `FlatList`):**
  * Cadastro de acordos do casal com 3 campos obrigatórios (título do combinado, vigência — *Hoje*, *Esta Semana* ou *Permanente* — e detalhes/como ajudar) e validação de campos.
  * Listagem dinâmica via `FlatList` com filtro de consulta (*Todas* ou *Só Ativas*).
  * Alteração de status (*Ativa* / *Pausada*) e edição completa dos registros.
  * Exclusão de regras com confirmação.
* **Painel em Tempo Real (Tela "Pessoa Querida"):** Visualização instantânea das atualizações do parceiro, foto do momento, localização, alertas de bateria baixa ou estresse crítico e tela de emergência SOS.

---

## 3. Mecanismos de Persistência de Dados

* **Firebase Authentication & Cloud Firestore:** Persistência na nuvem e sincronização em tempo real (`onSnapshot`) dos perfis, sentimentos, fotos, localizações e do mural de Regras de Ouro, mantendo todos os dados salvos mesmo após fechar e reabrir o aplicativo.
* **AsyncStorage (`@react-native-async-storage/async-storage`):** Armazenamento local persistente no dispositivo para salvar as opções personalizadas criadas pelo usuário no bloco *"O que eu aceito hoje"*.

---

## 4. Recursos Nativos Integrados

* **Câmera e Galeria de Imagens (`expo-image-picker`):** Permite capturar uma fotografia na hora ou selecionar uma imagem da galeria do dispositivo para anexar ao registro emocional do momento, com tratamento de permissões negadas pelo usuário.
* **Geolocalização e Geocodificação Reversa (`expo-location`):** Captura as coordenadas GPS atuais do dispositivo e converte em endereço legível (rua/bairro/cidade) para compartilhar onde o usuário está, incluindo tratamento para permissão negada ou GPS indisponível.

---

## 5. Arquitetura e Componentização

O projeto está organizado de forma modular em TypeScript:
* `src/components/`: Componentes reutilizáveis com `props` tipadas (`SelectableChip.tsx` e `GoldenRuleCard.tsx`).
* `src/screens/`: Telas principais (`AuthScreen.tsx`, `ProfileSetupScreen.tsx`, `MyFeelingsScreen.tsx`, `GoldenRulesScreen.tsx` e `PartnerScreen.tsx`).
* `src/contexts/`: Gerenciamento global de sessão (`AuthContext.tsx`).
* `src/services/`: Comunicação e operações CRUD com o Firebase (`firebaseService.ts`).
* `src/constants/`: Paleta de cores, temas e listas tipadas (`theme.ts`).

---

## 6. Bibliotecas Adicionais Utilizadas

* `firebase` (Authentication e Firestore Database)
* `@react-navigation/native` e `@react-navigation/bottom-tabs` (Navegação entre telas)
* `@react-native-async-storage/async-storage` (Persistência local)
* `expo-image-picker` (Acesso nativo à câmera e galeria)
* `expo-location` (Acesso nativo ao GPS e geocodificação)
* `@expo/vector-icons` (Ícones da interface)

---

## 7. Instruções para Instalação e Execução

1. **Clone o repositório:**
   - Acesse: https://github.com/RafaelaBarfer/AVALIACAO-3-ETAPA
   - Ou rode no terminal: `git clone https://github.com/RafaelaBarfer/AVALIACAO-3-ETAPA.git`

2. **Instale as dependências:**
   - Entre na pasta do projeto e rode: `npm install`

3. **Configure o Firebase:**
   - Insira as credenciais do seu projeto Firebase no arquivo `src/firebaseConfig.ts`.

4. **Execute o projeto:**
   - Rode no terminal: `npx expo start`
   - Escaneie o QR Code gerado utilizando o aplicativo **Expo Go** no seu dispositivo Android ou iOS.
   cd AVALIACAO-3-ETAPA