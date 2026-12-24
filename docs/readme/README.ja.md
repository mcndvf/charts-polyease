<p align="center">
<a href="../../README.md">English</a> ·
<a href="README.zh-CN.md">简体中文</a> ·
<a href="README.zh-TW.md">繁體中文</a> ·
<b>日本語</b> ·
<a href="README.ko.md">한국어</a> ·
<a href="README.es.md">Español</a> ·
<a href="README.pt-BR.md">Português (Brasil)</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="../../public/icon.svg" width="72" height="72" alt="PolyEase Charts">

# PolyEase Charts

**1 画面で最大 16 枚のライブチャート。無料、ブラウザですぐ使えて、登録不要。**

暗号資産、株式連動の無期限先物、ゴールド、為替を 1 つのワークスペースに。500 種類以上のインジケーターと Pine 互換スクリプトに加え、Hyperliquid 上位ウォレットの実際の売買をチャートに表示できます。

### [チャートを開く →](https://chats.polyease.app/?app-lang=ja)

[マルチチャート](https://chats.polyease.app/?preset=16-charts&app-lang=ja) ·
[ウォレット分析](https://chats.polyease.app/ja/wallet-research/) ·
[TradingView と比較](https://chats.polyease.app/compare/tradingview/) ·
[ヘルプ](https://chats.polyease.app/ja/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts&app-lang=ja"><img src="../images/multi-chart.webp" alt="ライブの暗号資産チャート、ウォッチリスト、板情報を表示したマルチチャート画面"></a>

## 上位ウォレットの実際の取引を見る

Hyperliquid の公開ウォレットを利益、リターン、リスクで並べ替え、気になるウォレットを開いて数字の裏にあるポジションを調べられます。ウォレット接続は不要です。

<a href="https://chats.polyease.app/ja/wallet-research/"><img src="../images/wallet-ranking.webp" alt="30 日間の利益による公開ウォレットのランキング"></a>

ワンクリックで、そのウォレットの新規建て、決済、保有ポジションをライブチャートに表示します。

<a href="https://chats.polyease.app/ja/wallet-research/"><img src="../images/wallet-trades.webp" alt="公開ウォレットの売買を示した 4 つのライブチャート"></a>

## 500 種類以上のインジケーターをわかりやすく解説

名前だけでなく、トレンド、モメンタム、サポートなど知りたいことからも検索できます。プレビューしてからチャートに追加しましょう。Pine スクリプトは [Pine ラボ](https://chats.polyease.app/pine/)に貼り付けて実行でき、[対応範囲](https://chats.polyease.app/pine-script/)も確認できます。

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h&app-lang=ja"><img src="../images/indicators.webp" alt="ボリンジャーバンド、移動平均、出来高、RSI、MACD を表示した HYPE の 4 時間足"></a>

## 暗号資産、株式、ゴールド、為替を並べて比較

NVDA を BTC やゴールドと並べ、資金調達率、建玉、板の厚みをリアルタイムで確認できます。株式、金属、為替の無期限先物は契約であり、原資産の保有を意味しません。

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h&app-lang=ja"><img src="../images/stock-perps.webp" alt="資金調達率、建玉、板情報を表示した NVDA 無期限先物の 4 時間足"></a>

## ワークスペースの機能

| | |
|---|---|
| **レイアウト** | 1～16 枚。銘柄と時間足は個別に設定でき、同期も可能 |
| **分析** | 描画ツール、過去チャートのリプレイ、戦略バックテスト、市場スキャナー |
| **オーダーフロー** | セッション中に受信した約定に基づく[フットプリント、CVD、価格帯別出来高、TPO](https://chats.polyease.app/pro/) |
| **アラート** | 価格やインジケーターの条件を Telegram に通知（サインインが必要） |
| **取引** | チャートから Hyperliquid の注文、利確、損切り。ウォレットで承認 |
| **移行** | [対応する TradingView のウォッチリスト、インジケーター、ワークスペースデータを取り込み](https://chats.polyease.app/tradingview-migration/) |
| **言語** | 17 言語の画面表示。上記 10 言語に加えて [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **モバイル** | ブラウザで利用でき、ホーム画面にも追加可能 |

チャートは無料です。取引時には取引所の手数料がかかり、対象の注文には 0.01% のビルダー手数料が含まれる場合があります。[機能、利用条件、制限](https://chats.polyease.app/features/)をご覧ください。

## AI エージェントと接続

無料の読み取り専用 MCP サーバーで、市場検索、503 種類のインジケーター計算、複数市場のスクリーニング、チャートリンクを AI エージェントに提供します。キーもアカウントも不要です。取引やウォレットの読み取りはできません。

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

取引所の価格は、エージェントが提供元から直接取得します。全ツールは [MCP ガイド](https://chats.polyease.app/mcp-guide/)をご覧ください。

## 自分の環境で動かす

Node.js 24 以降が必要です。

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

起動後、<http://127.0.0.1:8789/> を開きます。テストは `npm test` で実行できます。サービス、設定、デプロイ、既知の制限は[実装ノート](../implementation-notes.md)（英語）にあります。

## ライセンス

ソースコードは [MITNC-1.0](../../LICENSE) で公開しています。Pine 実行用のファイルのみ AGPL-3.0 です。詳細は [LICENSING.md](../../LICENSING.md) をご覧ください。

お役に立ったら ⭐ をお願いします。ほかのトレーダーに見つけてもらいやすくなります。最新情報は [@polyease](https://x.com/polyease) で発信しています。

<sub>スクリーンショットは 2026 年 12 月 24 日（UTC）時点の実際の製品画面です。調査目的であり、投資助言ではありません。過去の実績は将来の成果を保証しません。</sub>
