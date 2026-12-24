<p align="center">
<a href="../../README.md">English</a> ·
<a href="README.zh-CN.md">简体中文</a> ·
<a href="README.zh-TW.md">繁體中文</a> ·
<a href="README.ja.md">日本語</a> ·
<a href="README.ko.md">한국어</a> ·
<a href="README.es.md">Español</a> ·
<a href="README.pt-BR.md">Português (Brasil)</a> ·
<b>Русский</b> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="../../public/icon.svg" width="72" height="72" alt="PolyEase Charts">

# PolyEase Charts

**До 16 графиков в реальном времени на одном экране. Бесплатно, в браузере и без регистрации.**

Криптовалюты, бессрочные контракты на акции, золото и валюты в одном рабочем пространстве. Более 500 индикаторов, скрипты, совместимые с Pine, и реальные сделки ведущих кошельков Hyperliquid прямо на вашем графике.

### [Открыть графики →](https://chats.polyease.app/?app-lang=ru)

[Несколько графиков](https://chats.polyease.app/?preset=16-charts&app-lang=ru) ·
[Анализ кошельков](https://chats.polyease.app/ru/wallet-research/) ·
[Сравнение с TradingView](https://chats.polyease.app/compare/tradingview/) ·
[Справка](https://chats.polyease.app/ru/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts&app-lang=ru"><img src="../images/multi-chart.webp" alt="Рабочее пространство с несколькими графиками криптовалют, списком наблюдения и стаканом"></a>

## Узнайте, чем на самом деле торгуют ведущие кошельки

Сортируйте публичные кошельки Hyperliquid по прибыли, доходности или риску и открывайте любой, чтобы изучить позиции, стоящие за цифрами. Подключать кошелёк не нужно.

<a href="https://chats.polyease.app/ru/wallet-research/"><img src="../images/wallet-ranking.webp" alt="Рейтинг публичных кошельков по прибыли за 30 дней"></a>

Один клик — и входы, выходы и открытые позиции кошелька появятся на графиках в реальном времени.

<a href="https://chats.polyease.app/ru/wallet-research/"><img src="../images/wallet-trades.webp" alt="Сделки публичного кошелька на четырёх графиках"></a>

## Более 500 индикаторов с понятными объяснениями

Ищите по названию или по тому, что хотите узнать: тренд, импульс, поддержка. Посмотрите индикатор в предпросмотре и добавьте его на график. Есть скрипт Pine? Вставьте его в [лабораторию Pine](https://chats.polyease.app/pine/) и [проверьте совместимость](https://chats.polyease.app/pine-script/).

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h&app-lang=ru"><img src="../images/indicators.webp" alt="4-часовой график HYPE с полосами Боллинджера, скользящими средними, объёмом, RSI и MACD"></a>

## Криптовалюты, акции, золото и валюты рядом

Сравнивайте NVDA с BTC и золотом, следя за ставкой финансирования, открытым интересом и глубиной стакана в реальном времени. Бессрочные контракты на акции, металлы и валюты не дают права собственности на базовый актив.

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h&app-lang=ru"><img src="../images/stock-perps.webp" alt="4-часовой график бессрочного контракта NVDA со ставкой финансирования, открытым интересом и стаканом"></a>

## Возможности рабочего пространства

| | |
|---|---|
| **Раскладки** | От 1 до 16 графиков, у каждого свой рынок и интервал, синхронизация по желанию |
| **Анализ** | Инструменты рисования, воспроизведение истории, тестирование стратегий и сканер рынка |
| **Поток ордеров** | [Футпринт, CVD, профиль объёма и TPO](https://chats.polyease.app/pro/) по сделкам, полученным за время сеанса |
| **Оповещения** | Условия по цене и индикаторам с отправкой в Telegram (нужен вход) |
| **Торговля** | Ордера Hyperliquid, тейк-профит и стоп-лосс с графика, подтверждение в вашем кошельке |
| **Перенос** | [Импорт поддерживаемых списков, индикаторов и данных рабочего пространства TradingView](https://chats.polyease.app/tradingview-migration/) |
| **Языки** | 17 языков интерфейса: десять указанных выше, а также [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **Телефон** | Работает в браузере, можно установить на главный экран |

Графики бесплатны. При торговле взимаются комиссии биржи, а подходящие ордера могут включать комиссию билдера 0,01 %. См. [возможности, условия и ограничения](https://chats.polyease.app/features/).

## Подключите своего ИИ-агента

Бесплатный MCP-сервер только для чтения даёт ИИ-агентам поиск рынков, 503 алгоритма индикаторов, отбор по нескольким рынкам и ссылки на графики. Ключ и учётная запись не нужны. Он не может торговать или читать данные кошельков.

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

Биржевые цены агент получает напрямую от поставщика. Все инструменты перечислены в [руководстве по MCP](https://chats.polyease.app/mcp-guide/).

## Запуск у себя

Требуется Node.js 24 или новее.

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

Затем откройте <http://127.0.0.1:8789/>. Тесты запускаются командой `npm test`. Сервисы, настройка, развёртывание и известные ограничения описаны в [заметках о реализации](../implementation-notes.md) (на английском).

## Лицензия

Исходный код доступен по лицензии [MITNC-1.0](../../LICENSE), кроме файлов для запуска Pine, на которые действует AGPL-3.0. См. [LICENSING.md](../../LICENSING.md).

Если PolyEase Charts вам полезен, поставьте ⭐: так его найдут другие трейдеры. Новости — в [@polyease](https://x.com/polyease).

<sub>На снимках показан реальный продукт 24 декабря 2026 года (UTC). Только для исследований, не является инвестиционной рекомендацией. Прошлые результаты не гарантируют будущей доходности.</sub>
