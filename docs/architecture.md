# HYPERCRUSH コードアーキテクチャ

このドキュメントでは、HYPERCRUSHプロジェクトのソースコード構造と各コンポーネントの役割について解説します。

## ディレクトリ構成

```
src/
├── App.tsx           # アプリケーションのルートコンポーネント
├── main.tsx          # Vite/Reactエントリーポイント
├── components/       # UIおよび3Dコンポーネント
│   ├── AudioEngine.tsx
│   ├── Effects.tsx
│   ├── Explosion.tsx
│   ├── GameOverlay.tsx
│   ├── HUD.tsx
│   ├── MobileControls.tsx
│   ├── Obstacles.tsx
│   ├── PlayerCar.tsx
│   ├── Road.tsx
│   ├── Scene.tsx
│   ├── Scenery.tsx
│   └── Sky.tsx
├── hooks/
│   └── useControls.ts  # キーボード入力フック
└── store/
    └── useGameStore.ts # Zustand状態管理
```

---

## 状態管理: `useGameStore.ts`

Zustandを使用したグローバル状態ストア。ゲームのすべての状態と物理演算ロジックを管理します。

### ゲーム状態 (`GameState`)
| 状態 | 説明 |
|------|------|
| `MENU` | タイトル画面 |
| `RACING` | ゲームプレイ中 |
| `CRASHED` | クラッシュ直後（爆発演出中） |
| `GAME_OVER` | ゲームオーバー画面 |
| `DEMO` | 自動デモプレイ |
| `PAUSED` | ポーズ中 |

### 主要なstate
- `speed`: 現在の速度 (km/h)
- `gear`: 現在のギア (1-4)
- `position`: 車の横位置 (-1.5 ~ 1.5)
- `curve`: 現在の道路カーブ値
- `mobileInput`: モバイル入力状態（アナログステア値含む）

### 主要なaction
- `updatePhysics(delta, input)`: 物理演算の更新。加速、減速、ステアリング、遠心力を処理。
- `togglePause()`: ポーズ状態の切り替え。
- `resetGame()`: ゲーム状態の初期化。

---

## コンポーネント詳細

### `App.tsx`
アプリケーション全体の構成を定義。Three.js `<Canvas>` の外側にUI要素（HUD、GameOverlay、MobileControls、AudioEngine）を配置。

### `Scene.tsx`
ゲームのメインロジックを担当。

- **useFrame**: 毎フレーム実行されるゲームループ。
- **トラックデータ**: `TRACK_DATA` 配列で道路カーブを定義。
- **デモAI**: `DEMO` 状態時に自動運転ロジックを実行。
- **クラッシュ遅延**: `CRASHED` 状態になると1.5秒後に `GAME_OVER` へ遷移。

### `Road.tsx`
擬似3Dロードのレンダリング。視点から奥に向かって複数のセグメントを描画し、カーブに応じて水平にオフセット。

### `PlayerCar.tsx`
プレイヤーの車をベクターラインでレンダリング。ボディ、キャビン、ホイールをワイヤーフレームで表現。

### `Obstacles.tsx`
敵車（NPC）の生成と衝突判定。

- 一定間隔で新しい敵車を生成。
- プレイヤーとの距離で衝突を検出 → `CRASHED` 状態へ。

### `Scenery.tsx`
道路脇の木や山などの背景オブジェクトをランダム配置。

### `Sky.tsx`
星空のパーティクルシステム。ランダムな位置に小さな白い星を描画。

### `Explosion.tsx`
クラッシュ時の爆発エフェクト。ベクターラインの破片が四方に飛び散るアニメーション。

### `Effects.tsx`
Bloom（グロー）ポストプロセスエフェクト。ネオン風の発光を実現。

### `HUD.tsx`
ヘッドアップディスプレイ。スコア、残り時間、速度、ギア、走行距離を表示。

- **レスポンシブ対応**: モバイル（幅 ≤ 768px）ではメーター類を画面上部に配置。

### `GameOverlay.tsx`
ゲーム状態に応じたオーバーレイUI。

- `MENU`: タイトル画面とSTARTボタン。
- `PAUSED`: ポーズメニュー（RESUME / RETURN TO TITLE）。
- `GAME_OVER`: クラッシュ表示とRETRYボタン。
- `DEMO`: "DEMO PLAY" テキスト。
- **ESCキー**: ポーズトグルのイベントリスナー。

### `MobileControls.tsx`
タッチデバイス向けのオンスクリーンコントロール。

- **ステアリングスティック**: `@use-gesture/react` の `useDrag` でアナログ入力を取得。
- **アナログステア**: X軸の移動量を -1 ~ 1 にマッピング。
- **アクセル/ブレーキ**: Y軸の移動で判定。
- **ギアボタン**: ベクタースタイルのボタンUI。
- **PAUSEボタン**: HUD下に固定配置。

### `AudioEngine.tsx`
Web Audio APIを使用したサウンドシステム。

- **エンジン音**: 速度に応じてピッチが変化するオシレーター。
- **クラッシュ音**: ホワイトノイズベースの衝突効果音。

---

## 入力システム

### キーボード (`useControls.ts`)
- 矢印キー / WASD → 方向入力
- 1-4 / Q,E,R,F → ギアチェンジ

### モバイル (`MobileControls.tsx`)
- `useDrag` でタッチジェスチャーを検出。
- `updateMobileInput()` で `mobileInput` ストアを更新。
- `Scene.tsx` が `mobileInput` を読み取り、物理演算に反映。

---

## ゲームループ概要

```
1. useFrame (毎フレーム)
   ├── カメラシェイク (CRASHED状態時)
   ├── トラックカーブ更新
   ├── 入力マージ (キーボード OR モバイル)
   └── updatePhysics()
        ├── 加速/減速
        ├── ステアリング (アナログ/デジタル)
        ├── 遠心力
        └── 位置更新
```

---

## デプロイ

GitHub Actionsによる自動デプロイ。`.github/workflows/deploy.yml` で設定。

1. `main` / `master` ブランチへのプッシュで自動実行。
2. `npm run build` でビルド。
3. `dist/` ディレクトリをGitHub Pagesにデプロイ。
