<p align="center">
<a href="../../README.md">English</a> ·
<a href="README.zh-CN.md">简体中文</a> ·
<a href="README.zh-TW.md">繁體中文</a> ·
<a href="README.ja.md">日本語</a> ·
<a href="README.ko.md">한국어</a> ·
<b>Español</b> ·
<a href="README.pt-BR.md">Português (Brasil)</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="../../public/icon.svg" width="72" height="72" alt="PolyEase Charts">

# PolyEase Charts

**Hasta 16 gráficos en vivo en una sola pantalla. Gratis, en tu navegador y sin crear una cuenta.**

Criptomonedas, perpetuos vinculados a acciones, oro y divisas en un mismo espacio de trabajo, con más de 500 indicadores, scripts compatibles con Pine y las operaciones reales de las principales carteras de Hyperliquid sobre tu gráfico.

### [Abrir los gráficos →](https://chats.polyease.app/?app-lang=es)

[Varios gráficos](https://chats.polyease.app/?preset=16-charts&app-lang=es) ·
[Análisis de carteras](https://chats.polyease.app/es/wallet-research/) ·
[Comparar con TradingView](https://chats.polyease.app/compare/tradingview/) ·
[Ayuda](https://chats.polyease.app/es/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts&app-lang=es"><img src="../images/multi-chart.webp" alt="Espacio de trabajo con varios gráficos de criptomonedas en vivo, lista de seguimiento y libro de órdenes"></a>

## Descubre qué operan realmente las mejores carteras

Ordena las carteras públicas de Hyperliquid por beneficio, rentabilidad o riesgo y abre cualquiera para estudiar las posiciones que hay detrás de las cifras. No hace falta conectar una cartera.

<a href="https://chats.polyease.app/es/wallet-research/"><img src="../images/wallet-ranking.webp" alt="Clasificación de carteras públicas por beneficio a 30 días"></a>

Con un clic, las entradas, salidas y posiciones abiertas de una cartera aparecen en gráficos en vivo.

<a href="https://chats.polyease.app/es/wallet-research/"><img src="../images/wallet-trades.webp" alt="Operaciones de una cartera pública marcadas en cuatro gráficos en vivo"></a>

## Más de 500 indicadores, explicados con claridad

Busca por nombre o por lo que quieres saber, como tendencia, impulso o soporte. Previsualiza un indicador y añádelo al gráfico. ¿Tienes un script de Pine? Pégalo en el [laboratorio de Pine](https://chats.polyease.app/pine/) y [comprueba su compatibilidad](https://chats.polyease.app/pine-script/).

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h&app-lang=es"><img src="../images/indicators.webp" alt="Gráfico de HYPE de 4 horas con bandas de Bollinger, medias móviles, volumen, RSI y MACD"></a>

## Criptomonedas, acciones, oro y divisas, lado a lado

Compara NVDA con BTC y el oro, con la tasa de financiación, el interés abierto y la profundidad del libro en vivo. Los perpetuos sobre acciones, metales y divisas son contratos, no la propiedad del activo subyacente.

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h&app-lang=es"><img src="../images/stock-perps.webp" alt="Perpetuo de NVDA en 4 horas con tasa de financiación, interés abierto y libro de órdenes"></a>

## Todo lo que incluye

| | |
|---|---|
| **Diseños** | De 1 a 16 gráficos, cada uno con su mercado e intervalo, con sincronización opcional |
| **Análisis** | Herramientas de dibujo, repetición histórica, backtesting de estrategias y escáner de mercados |
| **Flujo de órdenes** | [Footprint, CVD, perfil de volumen y TPO](https://chats.polyease.app/pro/) de las operaciones recibidas durante tu sesión |
| **Alertas** | Condiciones de precio e indicadores enviadas a Telegram (requiere iniciar sesión) |
| **Trading** | Órdenes de Hyperliquid, take-profit y stop-loss desde el gráfico, confirmadas en tu cartera |
| **Migración** | [Importa listas, indicadores y datos de espacio de trabajo compatibles de TradingView](https://chats.polyease.app/tradingview-migration/) |
| **Idiomas** | 17 idiomas de interfaz: los diez de arriba y también [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **Móvil** | Funciona en el navegador y se instala en la pantalla de inicio |

Los gráficos son gratuitos. Si operas, se aplican las comisiones del exchange, y las órdenes que cumplan los requisitos pueden incluir una comisión de builder del 0,01 %. Consulta [funciones, acceso y límites](https://chats.polyease.app/features/).

## Conecta tu agente de IA

Un servidor MCP gratuito y de solo lectura ofrece a los agentes de IA búsqueda de mercados, 503 algoritmos de indicadores, filtrado de varios mercados y enlaces a gráficos. No requiere clave ni cuenta. No puede operar ni leer carteras.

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

Tu agente obtiene los precios directamente del proveedor. La [guía de MCP](https://chats.polyease.app/mcp-guide/) incluye todas las herramientas.

## Ejecútalo en tu equipo

Requiere Node.js 24 o posterior.

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

Después abre <http://127.0.0.1:8789/>. Ejecuta las pruebas con `npm test`. Las [notas de implementación](../implementation-notes.md) (en inglés) explican los servicios, la configuración, el despliegue y las limitaciones conocidas.

## Licencia

Código fuente disponible bajo [MITNC-1.0](../../LICENSE), salvo los archivos del ejecutor de Pine, que usan AGPL-3.0. Consulta [LICENSING.md](../../LICENSING.md).

Si PolyEase Charts te resulta útil, una ⭐ ayuda a que otros traders lo encuentren. Sigue a [@polyease](https://x.com/polyease) para conocer las novedades.

<sub>Las capturas muestran el producto real el 24 de diciembre de 2026 (UTC). Solo para investigación; no es asesoramiento de inversión. Los resultados pasados no predicen rendimientos futuros.</sub>
