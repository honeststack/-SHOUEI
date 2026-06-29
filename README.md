# 株式会社SHOUEI — トップページ（PWA）

「人生の大切な決断に、信頼できるパートナーを。」
広島本社・神戸支店の二拠点体制を表現する、高級感・信頼感・安心感を重視した
不動産／建築企業向けのトップページです。**PWA（Progressive Web App）** として制作しています。
会社情報・ロゴ・拠点情報は、実在の[株式会社SHOUEI（shouei.ne.jp）](https://shouei.ne.jp/)の公開情報を正確に反映しています。

---

## 1. コンセプト / デザイン方針

| 項目 | 内容 |
| --- | --- |
| 世界観 | 高級ホテル・高級マンション・ディベロッパー系（Apple / Mercedes-Benz / 積水ハウス / 住友不動産） |
| キーワード | 高級感・シンプル・重厚感 |
| カラー | ネイビー / ホワイト / シルバー＋ゴールドアクセント |
| フォント | 明朝系（Noto Serif JP）＋ Cormorant Garamond（欧文） |
| 演出 | フェード・ズーム（Ken Burns）・パララックス・光のライン・粒子・ゆっくりした動き |

## 2. 実装した要件

- **フルスクリーン・シネマティックヒーロー**（約22秒の6シーン構成・ループ再生）
  1. 神戸の確立ショット（ゆっくりズーム＋光の粒子）
  2. **日本地図ネットワーク**（神戸⇄広島を光のラインで結び、全国へ広がる）
  3. 広島エリア（原爆ドーム）
  4. 神戸エリア（ポートタワー）
  5. サービス・モンタージュ（建築・不動産・街並み）
  6. SHOUEIロゴ・ロックアップ
- **固定ヘッダーナビゲーション**（ホーム / 会社情報 / 事業案内 / 不動産情報 / 採用情報 / お問い合わせ）
  スクロールで縮小・すりガラス化。スクロール位置に応じて現在地をハイライト。
- **二拠点ネットワーク演出**：日本地図上で神戸・広島を結ぶグロー＆パルス（必須要件）。ヒーローと専用セクションの2箇所で展開。
- **スクロールエフェクト**：IntersectionObserver によるリビール、数値カウントアップ、パララックス。
- **レスポンシブ対応**（PC / タブレット / スマートフォン）、モバイルはフルスクリーンドロワー。
- **SEO**：title / description / OGP / Twitter Card / canonical / JSON-LD（RealEstateAgent 構造化データ）。
- **Googleマップ埋め込み**（広島本社・神戸支店の実住所）。
- **SNS連携**枠、**お問い合わせフォーム**（フロント検証付きデモ）。
- **PWA**：`manifest.webmanifest` ＋ `sw.js`（オフライン対応・インストール可能）。
- **アクセシビリティ**：スキップリンク、`prefers-reduced-motion` 尊重、ARIA属性。

## 3. ファイル構成

```
.
├─ index.html                 # トップページ本体
├─ manifest.webmanifest       # PWA マニフェスト
├─ sw.js                      # Service Worker（キャッシュ戦略）
├─ assets/
│  ├─ css/style.css           # デザインシステム一式
│  ├─ js/
│  │  ├─ japan-map.js         # 日本地図ネットワーク描画（Canvas）
│  │  ├─ hero.js              # ヒーロー・シーケンサー＋粒子
│  │  └─ app.js               # ヘッダー/ナビ/リビール/フォーム等
│  ├─ js/japan-geo.js         # 実測値ベースの日本地図ジオメトリ（正規化座標）
│  └─ img/
│     ├─ logo-sphere.png      # 実ロゴ（ブルー球体エンブレム / 公式サイトより）
│     └─ icon.svg             # PWA アイコン（SVG・maskable）
└─ README.md
```

## 4. ローカル確認

PWA（Service Worker）は `http(s)` 経由でのみ動作します。ローカルでは簡易サーバーを利用してください。

```bash
# Python
py -m http.server 8123
# → http://localhost:8123/
```

> URLに `?nointro` を付けるとオープニングのカーテン演出をスキップできます（確認用）。

## 5. 既存WordPressへの組み込み

トップページのみの差し替えを想定しています。代表的な方法は次のいずれかです。

1. **固定ページテンプレート化（推奨）**
   - `index.html` の `<main>` 〜 各セクションを `page-top.php`（カスタムテンプレート）に移植。
   - `<head>` 内のフォント・OGP・JSON-LD は `header.php` もしくは `wp_head` フックへ。
   - `assets/` をテーマ配下（例：`/wp-content/themes/shouei/assets/`）に配置し、
     `functions.php` で `wp_enqueue_style` / `wp_enqueue_script` により読み込み。
   - 固定ページ「トップ」にテンプレートを割り当て、「設定 → 表示設定」でフロントページに指定。
2. **静的トップを直接配信**：`index.html` をテーマに取り込み、トップだけ静的出力する構成。

### 注意点
- `sw.js` と `manifest.webmanifest` は**サイトのルート直下**（スコープ配下）に置いてください。
- 画像パス・マップのリンク先・SNSのURL・会社情報（住所/受付時間）を実データに差し替えてください。
- お問い合わせフォームは現状フロントエンドのデモ実装です。WordPress側（Contact Form 7 等）または
  サーバーサイドの送信処理に接続してください。

## 6. 画像素材について

ご依頼内容のとおり素材支給がないため、デザインイメージに近い**フリー素材（Unsplash）**を
プレースホルダーとして読み込んでいます（神戸ポートタワー / 原爆ドーム / 建築・施工 など）。
本番公開時は、貴社撮影素材・商用ライセンス素材への差し替えを推奨します。差し替え箇所：

- ヒーロー各シーン：`index.html` の `.scene[style="background-image:..."]`
- 事業案内カード：`.card__media`
- 不動産／採用の背景：`assets/css/style.css` の `.estate__visual` / `.recruit__bg`

## 7. パフォーマンス / 高速表示の配慮
- 重要画像の `preload`、フォントの `preconnect`、画像の遅延読み込み（iframe `loading="lazy"`）。
- Service Worker による静的アセットのキャッシュ（再訪問の高速化・オフライン表示）。
- アニメーションは `requestAnimationFrame` と Canvas を使用し、非表示タブでは停止。

---

© SHOUEI Co., Ltd. — Template by creator.
