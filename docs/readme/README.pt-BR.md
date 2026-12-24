<p align="center">
<a href="../../README.md">English</a> ·
<a href="README.zh-CN.md">简体中文</a> ·
<a href="README.zh-TW.md">繁體中文</a> ·
<a href="README.ja.md">日本語</a> ·
<a href="README.ko.md">한국어</a> ·
<a href="README.es.md">Español</a> ·
<b>Português (Brasil)</b> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="../../public/icon.svg" width="72" height="72" alt="PolyEase Charts">

# PolyEase Charts

**Até 16 gráficos ao vivo em uma única tela. Grátis, no navegador e sem criar conta.**

Criptomoedas, perpétuos ligados a ações, ouro e câmbio em um só espaço de trabalho, com mais de 500 indicadores, scripts compatíveis com Pine e as operações reais das principais carteiras da Hyperliquid no seu gráfico.

### [Abrir os gráficos →](https://chats.polyease.app/?app-lang=pt-BR)

[Vários gráficos](https://chats.polyease.app/?preset=16-charts&app-lang=pt-BR) ·
[Análise de carteiras](https://chats.polyease.app/pt-BR/wallet-research/) ·
[Comparar com o TradingView](https://chats.polyease.app/compare/tradingview/) ·
[Ajuda](https://chats.polyease.app/pt-BR/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts&app-lang=pt-BR"><img src="../images/multi-chart.webp" alt="Espaço de trabalho com vários gráficos de criptomoedas ao vivo, lista de observação e livro de ofertas"></a>

## Veja o que as principais carteiras realmente operam

Classifique carteiras públicas da Hyperliquid por lucro, retorno ou risco e abra qualquer uma para estudar as posições por trás dos números. Não é preciso conectar uma carteira.

<a href="https://chats.polyease.app/pt-BR/wallet-research/"><img src="../images/wallet-ranking.webp" alt="Ranking de carteiras públicas por lucro em 30 dias"></a>

Com um clique, as entradas, saídas e posições abertas de uma carteira aparecem em gráficos ao vivo.

<a href="https://chats.polyease.app/pt-BR/wallet-research/"><img src="../images/wallet-trades.webp" alt="Operações de uma carteira pública marcadas em quatro gráficos ao vivo"></a>

## Mais de 500 indicadores, explicados de forma simples

Pesquise pelo nome ou pelo que você quer saber, como tendência, momentum ou suporte. Veja uma prévia e adicione o indicador ao gráfico. Tem um script Pine? Cole no [laboratório Pine](https://chats.polyease.app/pine/) e [confira a compatibilidade](https://chats.polyease.app/pine-script/).

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h&app-lang=pt-BR"><img src="../images/indicators.webp" alt="Gráfico de 4 horas da HYPE com Bandas de Bollinger, médias móveis, volume, RSI e MACD"></a>

## Cripto, ações, ouro e câmbio lado a lado

Compare NVDA com BTC e ouro, com taxa de financiamento, contratos em aberto e profundidade do livro ao vivo. Perpétuos de ações, metais e câmbio são contratos, não a propriedade do ativo subjacente.

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h&app-lang=pt-BR"><img src="../images/stock-perps.webp" alt="Perpétuo de NVDA em 4 horas com taxa de financiamento, contratos em aberto e livro de ofertas"></a>

## Tudo o que está incluído

| | |
|---|---|
| **Layouts** | De 1 a 16 gráficos, cada um com seu mercado e intervalo, com sincronização opcional |
| **Análise** | Ferramentas de desenho, replay histórico, backtest de estratégias e scanner de mercado |
| **Fluxo de ordens** | [Footprint, CVD, perfil de volume e TPO](https://chats.polyease.app/pro/) dos negócios recebidos durante a sua sessão |
| **Alertas** | Condições de preço e indicadores enviadas ao Telegram (requer login) |
| **Negociação** | Ordens na Hyperliquid, take-profit e stop-loss pelo gráfico, confirmados na sua carteira |
| **Migração** | [Importe listas, indicadores e dados de espaço de trabalho compatíveis do TradingView](https://chats.polyease.app/tradingview-migration/) |
| **Idiomas** | 17 idiomas de interface: os dez acima e também [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **Celular** | Funciona no navegador e pode ser instalado na tela inicial |

Os gráficos são gratuitos. Ao operar, há taxas da corretora, e ordens elegíveis podem incluir uma taxa de builder de 0,01%. Veja [recursos, acesso e limites](https://chats.polyease.app/features/).

## Conecte seu agente de IA

Um servidor MCP gratuito e somente leitura oferece aos agentes de IA busca de mercados, 503 algoritmos de indicadores, triagem de vários mercados e links para gráficos. Não exige chave nem conta. Ele não pode operar nem ler carteiras.

```json
{
  "mcpServers": {
    "polyease-charts": {
      "type": "http",
      "url": "https://chats.polyease.app/mcp"
    }
  }
}
```

Seu agente obtém os preços diretamente do provedor. O [guia do MCP](https://chats.polyease.app/mcp-guide/) lista todas as ferramentas.

## Execute você mesmo

Requer Node.js 24 ou mais recente.

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

Depois, abra <http://127.0.0.1:8789/>. Execute os testes com `npm test`. As [notas de implementação](../implementation-notes.md) (em inglês) explicam os serviços, a configuração, a implantação e as limitações conhecidas.

## Licença

Código-fonte disponível sob [MITNC-1.0](../../LICENSE), exceto os arquivos do executor Pine, que usam AGPL-3.0. Veja [LICENSING.md](../../LICENSING.md).

Se o PolyEase Charts for útil para você, uma ⭐ ajuda outros traders a encontrá-lo. Siga [@polyease](https://x.com/polyease) para acompanhar as novidades.

<sub>As capturas mostram o produto real em 24 de dezembro de 2026 (UTC). Apenas para pesquisa; não é recomendação de investimento. Resultados passados não preveem retornos futuros.</sub>
