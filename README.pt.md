<div align="center">

# 🛒 Facebook Marketplace MCP

Busque no **Facebook Marketplace** diretamente do Claude (Claude Code ou Claude Desktop).
Sem navegador: reutiliza sua sessão do Facebook já iniciada no Chrome.

[English](README.en.md) · [Español](README.md) · **Português**

<br/>

[![Instalar no Claude Desktop](https://img.shields.io/badge/⬇%20Instalar%20no-Claude%20Desktop-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://github.com/fjvalencian/marketplace-mcp/releases/latest/download/facebook-marketplace-mcp.mcpb)
[![Adicionar ao Claude Code](https://img.shields.io/badge/+%20Adicionar%20ao-Claude%20Code-2D2A26?style=for-the-badge&logo=anthropic&logoColor=white)](#-instalar-no-claude-code)

</div>

---

## ⚠️ Leia antes de instalar (transparência e segurança)

Este projeto é de código aberto e queremos ser **100% transparentes** sobre o que ele faz:

- 🍪 **Lê os cookies da sua sessão do Facebook a partir do Chrome.** Para se passar por você perante o Facebook, o servidor copia o banco de dados de cookies do Chrome e o **descriptografa usando a chave guardada no Keychain (Chaveiro) do macOS**. Na primeira vez, o macOS pedirá sua senha para autorizar esse acesso. Os cookies são usados apenas no seu equipamento, para se comunicar com o `facebook.com`; **não são enviados a nenhum terceiro**.
- 📜 **Automatizar o Facebook viola os Termos de Serviço.** O Facebook pode pedir CAPTCHAs, limitar ou **bloquear a conta** que você usar.
- 🧑‍🔧 **Recomendação forte: use uma conta secundária do Facebook, NÃO a sua conta principal.** Crie uma conta à parte (idealmente em um **perfil do Chrome diferente**) e faça login nela apenas para isto. Assim, se o Facebook sinalizar ou bloquear a conta, você não perde sua conta pessoal. Configure esse perfil com a variável `CHROME_PROFILE` (veja mais abaixo).
- 🐢 **Uso responsável.** O servidor se auto-limita a poucas solicitações por minuto para não chamar a atenção. Não aumente esse limite de forma agressiva.
- 🔍 **Somente leitura.** Busca e lê publicações; não publica, não envia mensagens, não modifica nada na sua conta.

Ao usar este software você aceita esses riscos por sua própria conta e risco.

---

## 🧠 Como funciona? (de forma simples)

1. **Pega sua sessão:** copia os cookies do Facebook a partir do Chrome e os descriptografa com a chave do Keychain do macOS.
2. **Obtém os tokens:** abre `facebook.com/marketplace/` (como uma página normal) e extrai os tokens de segurança (`fb_dtsg`, `lsd`, etc.) que o Facebook exige.
3. **Fala o protocolo do Facebook:** faz as mesmas chamadas `POST /api/graphql/` que o site do Facebook faz, usando identificadores de consulta (`doc_id`) e sua sessão.
4. **Devolve resultados limpos:** título, preço, localização, vendedor, data, foto e link de cada publicação.

É a mesma ideia do [pypush](https://github.com/JJTech0130/pypush) para o iMessage: protocolo direto, sem navegador em tempo de execução.

---

## ✅ Requisitos

- **macOS** (a extração de cookies usa o Keychain da Apple).
- **Google Chrome** com uma sessão do Facebook **iniciada** (idealmente uma conta secundária).
- Para o método manual: **Node.js 20 ou superior** (`node --version`). Instale em [nodejs.org](https://nodejs.org/) ou com `brew install node`. _(A extensão `.mcpb` do Claude Desktop não precisa que você instale o Node.)_

---

## ⚡ Instalação rápida

### 🖥️ Claude Desktop — um clique

1. **[⬇ Baixe a extensão `.mcpb`](https://github.com/fjvalencian/marketplace-mcp/releases/latest/download/facebook-marketplace-mcp.mcpb)** (botão acima).
2. **Dê dois cliques** no arquivo baixado (ou arraste-o para o Claude Desktop → menu ☰ → **Settings → Extensions**).
3. Revise os detalhes e clique em **Install**. Ajuste, se quiser, o perfil do Chrome e o limite de solicitações.
4. Pronto! Peça ao Claude para buscar algo no Marketplace.

> A extensão pré-compilada é para **macOS com chip Apple Silicon (M1/M2/M3…)**. Se você tem um Mac Intel, use o [método manual](#-instalar-no-claude-code) (`npm run build` recompila o binário para o seu equipamento).

### 💻 Claude Code — um comando

```bash
git clone https://github.com/fjvalencian/marketplace-mcp.git && cd marketplace-mcp && npm install && npm run build
claude mcp add facebook-marketplace --scope user -- node "$(pwd)/dist/index.js"
```

Passo a passo detalhado mais abaixo. 👇

---

## 🐣 Guia passo a passo "para leigos"

> Siga isto exatamente, linha por linha. Você não precisa saber programar.

### 1) Abra o Terminal
No Spotlight (⌘ + Espaço) digite **"Terminal"** e abra-o.

### 2) Baixe o projeto
Copie e cole estes comandos, um a um, e pressione Enter depois de cada um:

```bash
git clone https://github.com/fjvalencian/marketplace-mcp.git
cd marketplace-mcp
npm install
npm run build
```

Se tudo deu certo, foi criada uma pasta `dist/` com o servidor compilado.

### 3) Descubra o caminho completo do projeto
Execute `pwd` e copie o que aparecer (por exemplo `/Users/seunome/marketplace-mcp`). O caminho até o servidor será isso **+ `/dist/index.js`**.

### 4) Faça login no Facebook (conta secundária) no Chrome
Abra o **Google Chrome** e faça login na conta do Facebook que você vai usar. Deixe-a com a sessão aberta.

### 5) Conecte-o ao Claude
Siga **[Instalar no Claude Code](#-instalar-no-claude-code)** ou **[Instalar no Claude Desktop](#-instalar-no-claude-desktop)**. Reinicie o app depois.

### 6) Teste
Escreva ao Claude: *"Busque um BMW E30 em Santiago do Chile, entre 2 e 8 milhões, ordenado por preço."*

Na **primeira vez**, o macOS mostrará uma janela pedindo sua senha para acessar o Keychain ("Chrome Safe Storage"). Digite-a e clique em **Sempre Permitir**. Pronto!

---

## 💻 Instalar no Claude Code

Execute isto substituindo o caminho pelo seu (passo 3):

```bash
claude mcp add facebook-marketplace --scope user -- node /CAMINHO/COMPLETO/marketplace-mcp/dist/index.js
```

Verifique se ficou conectado:

```bash
claude mcp list
```

Deve aparecer `facebook-marketplace ... ✔ Connected`. Reinicie o Claude Code para que as ferramentas fiquem disponíveis.

---

## 🖥️ Instalar no Claude Desktop

### Opção A — Extensão `.mcpb` (recomendada, um clique)
Veja [Instalação rápida](#️-claude-desktop--um-clique) acima.

### Opção B — Configuração manual
1. Abra (ou crie) o arquivo de configuração do Claude Desktop no macOS:

   ```bash
   open -e ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

2. Adicione o bloco `"facebook-marketplace"` (substitua o **caminho** pelo seu do passo 3):

   ```json
   {
     "mcpServers": {
       "facebook-marketplace": {
         "command": "node",
         "args": ["/CAMINHO/COMPLETO/marketplace-mcp/dist/index.js"],
         "env": { "CHROME_PROFILE": "Default" }
       }
     }
   }
   ```

3. Salve e **feche e reabra o Claude Desktop** por completo.

---

## 🔁 Rotinas e buscas rápidas

Quer um "botão" que abra o Claude Desktop e dispare uma busca na hora? Use os links `claude://`. Ao clicar, o Claude Desktop abre com a mensagem já escrita (você precisa ter a extensão instalada).

> 📌 Substitua o prompt pelo que você buscar. Exemplos prontos (clique):

- 🚗 [Buscar BMW E30 em Santiago (2–8M, por preço)](claude://claude.ai/new?q=Busque%20um%20BMW%20E30%20em%20Santiago%20do%20Chile%20entre%202.000.000%20e%208.000.000%20CLP%2C%20ordenado%20por%20pre%C3%A7o%2C%20usando%20facebook-marketplace)
- 🚙 [Buscar Golf GTI em Providencia (últimos 7 dias)](claude://claude.ai/new?q=Busque%20um%20Volkswagen%20Golf%20GTI%20em%20Providencia%2C%20Chile%2C%20publicados%20nos%20%C3%BAltimos%207%20dias%2C%20usando%20facebook-marketplace)

Para criar seu próprio botão, monte um link assim (codifique o texto para URL):

```
claude://claude.ai/new?q=SUA_BUSCA_AQUI
```

### Transformá-lo em uma rotina recorrente (que rode sozinha)

Não existe um link que **crie** a rotina automaticamente, mas configurá-la leva 30 segundos:

1. No **Claude Desktop** abra a barra lateral → **Routines** → **New routine**.
2. Cole um prompt como: *"Verifique o facebook-marketplace por BMW E30 novos em Santiago abaixo de 8 milhões e resuma-os."*
3. Escolha a frequência (diária, semanal…) e salve.

> 💡 Alternativa dentro do próprio MCP: use `monitor_search` para salvar uma busca e `check_monitors` para ver só o que é novo desde a última vez. Perfeito para combinar com uma rotina.

---

## 🛠️ Ferramentas disponíveis

### `search_listings`
Busca publicações por texto, localização e filtros.

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `query` | string | sim | Texto a buscar (ex: `"BMW E30"`) |
| `latitude` | number | sim | Latitude do centro da busca |
| `longitude` | number | sim | Longitude do centro da busca |
| `radius_km` | number | não | Raio em km (padrão: 50) |
| `min_price` | number | não | Preço mínimo, na unidade da moeda (pesos/dólares) |
| `max_price` | number | não | Preço máximo, na unidade da moeda (pesos/dólares) |
| `condition` | string[] | não | Estado: `new`, `used_like_new`, `used_good`, `used_fair` |
| `days_since_listed` | number | não | Somente publicações dos últimos N dias |
| `sort_by` | string | não | `best_match` (padrão), `price_asc`, `price_desc`, `date_desc` |
| `category` | string | não | ID da categoria |
| `cursor` | string | não | Cursor para trazer a página seguinte (paginação) |
| `limit` | number | não | Máximo de resultados (padrão: 20) |

> 💰 **Sobre os preços:** escreva `min_price`/`max_price` na unidade normal da moeda (ex. `2000000` para 2 milhões de pesos). O servidor faz a conversão que o Facebook espera internamente. Muitos vendedores colocam preços falsos ($0, $123, $12.345.678); esses aparecem marcados com **⚠️ preço duvidoso**.

### `get_listing`
Retorna dados de uma publicação pelo `listing_id`. Nota: o Facebook não expõe a descrição completa de um anúncio via API sem navegador, então esta ferramenta pode retornar apenas o link direto para abri-lo. A busca já entrega título, preço, localização, vendedor e foto.

### `search_location`
Converte o nome de uma cidade/bairro em coordenadas para usar em `search_listings`. Parâmetro: `query` (ex: `"Santiago, Chile"`, `"Providencia"`).

### Monitores (acompanhamento de buscas)
- `monitor_search` — salva uma busca como monitor.
- `check_monitors` — verifica se há publicações novas desde a última vez.
- `list_monitors` — lista os monitores salvos.
- `delete_monitor` — exclui um monitor.

---

## 💬 Exemplos de uso (linguagem natural no Claude)

- *"Busque um BMW E30 em Santiago do Chile, entre 2 e 8 milhões, ordenado por preço."*
- *"Mostre-me Golf GTI em Providencia publicados nos últimos 7 dias."*
- *"Crie um monitor chamado 'e30' para BMW E30 em Santiago e me avise das novidades."*
- *"Dê-me o detalhe da publicação com id 1726115965212924."*

---

## ⚙️ Variáveis de ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `CHROME_PROFILE` | `Default` | Nome da pasta do perfil do Chrome de onde os cookies são lidos |
| `FB_MAX_RPM` | `3` | Máximo de solicitações por minuto (aumente com cuidado; mais = mais risco) |

### Perfis do Chrome
Se sua conta secundária estiver em outro perfil do Chrome, indique sua pasta em `CHROME_PROFILE`. Os perfis ficam em `~/Library/Application Support/Google/Chrome/`. O primeiro é `Default`; os seguintes são `Profile 1`, `Profile 2`, etc.

---

## 📦 Gerar sua própria extensão `.mcpb`

Se você modificar o código ou usar um Mac Intel, regenere o bundle:

```bash
npm install
npm run build
npm prune --omit=dev          # deixa só dependências de produção (bundle leve)
npx @anthropic-ai/mcpb pack   # gera facebook-marketplace-mcp.mcpb
npm install                   # restaura dependências para builds futuros
```

Depois instale o `.mcpb` no Claude Desktop com dois cliques.

---

## 🔄 Quando o Facebook muda seus `doc_id`

O Facebook rotaciona seus identificadores de consulta (`doc_id`) a cada deploy. Se as buscas pararem de funcionar de repente, recapture-os:

```bash
npm install -D playwright
npx playwright install chromium
npm run capture-queries
```

Isso abre um navegador, navega pelo Marketplace e captura os IDs atuais. Atualize os valores em `src/facebook/queries.ts` e recompile com `npm run build`.

---

## 🚫 Limitações

- Somente **macOS** (pela descriptografia com o Keychain).
- Requer **Chrome com sessão do Facebook** ativa.
- **Frágil:** os `doc_id` mudam quando o Facebook atualiza o site.
- **Com limite de taxa:** uso agressivo pode disparar CAPTCHAs ou bloqueios.
- **Somente leitura:** não envia mensagens nem publica.

---

## ✨ Recursos

Funcionalidades do servidor, todas verificadas com buscas reais:

- **🔄 Reconexão automática de sessão.** Se a sessão expirar (401/403 ou token rotacionado), o servidor reinicializa e tenta a busca novamente de forma transparente.
- **💰 Filtro de preço configurável.** O fator de conversão de preços é explícito e está verificado para pesos chilenos (`price_scale`, padrão 100).
- **📄 Paginação.** `search_listings` aceita um `cursor` e devolve o cursor da página seguinte.
- **🔎 Filtros e ordenação.** `condition`, `days_since_listed` e `sort_by` (por preço ou data).
- **🧾 Resultados ricos.** Inclui data de publicação, foto, `id` para usar em `get_listing`, e marca os preços claramente falsos com ⚠️.
- **🚦 Rate limit configurável** por `FB_MAX_RPM`.
- **🛡️ Tratamento de erros claro.** Distingue "sessão expirada" de outros erros em vez de falhar em silêncio.

---

## 📄 Licença

Uso educativo e pessoal. Respeite os Termos de Serviço do Facebook e as leis aplicáveis. Os autores e contribuidores não se responsabilizam pelo uso indevido nem por bloqueios de conta.
