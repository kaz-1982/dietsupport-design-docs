# WORKFLOW.md への差分パッチ

マスターの `WORKFLOW.md` に対する追記を、節ごとに示します。

対象バージョン: v0.5 → **v0.6**

---

## 変更① 冒頭の説明文 — Phase 5 を追加

### before

```markdown
このハーネスは **(任意)事前検討 → 要件定義 → 画面設計 → 詳細設計 →(TDD採用時)テスト具体化 → 実装** のフェーズを **3ツール (ClaudeCode / ClaudeDesign / ClaudeCode)** で分担して進めます。**Phase 0(事前検討の取り込み)は `input/事前検討資料/` に資料が投入された案件でのみ発動**し、**Phase 3.5(テスト具体化 + レビューゲート)はプロファイルで「テスト戦略 = TDD」を選んだ案件でのみ発動**します。
```

### after

```markdown
このハーネスは **(任意)事前検討 → 要件定義 → 画面設計 → 詳細設計 →(TDD採用時)テスト具体化 → 実装 →(追加仕様時)追補+マージ** のフェーズを **3ツール (ClaudeCode / ClaudeDesign / ClaudeCode)** で分担して進めます。**Phase 0(事前検討の取り込み)は `input/事前検討資料/` に資料が投入された案件でのみ発動**し、**Phase 3.5(テスト具体化 + レビューゲート)はプロファイルで「テスト戦略 = TDD」を選んだ案件でのみ発動**し、**Phase 5(追加仕様の追補+マージ)は v1.0 リリース後に追加仕様が起票された案件でのみ発動**します。
```

---

## 変更② §1 全体フロー Mermaid 図 — Phase 5 サブグラフを追加

既存 Mermaid 図(`flowchart TB` ブロック)の末尾 `P3 -->|TDD不採用| P4` の**次の行以降**に、Phase 5 のサブグラフ + フローを追加します。

### 追加するブロック(既存 mermaid ブロック内、Phase 4 定義の後、`Start -->` 等の遷移定義の直後に挿入)

```mermaid
  subgraph P5["Phase 5 — 追加仕様(追補+マージ / 任意 / v1.0 リリース後)"]
    direction TB
    P5A[明示トリガー<br/>「この案件に 〇〇 を追加したい」<br/>または状態ベース検知]
    P5B[CR 起票<br/>output/_change_requests/CR-N_*.md]
    P5C[追補フォルダ作成<br/>output/addendum/&lt;name&gt;/]
    P5D[追補内で設計文書作成<br/>overview + 各追補 md]
    P5E[Phase 4 実装<br/>追補を正として実装 → 受入緑]
    P5F{{マージトリガー<br/>実装完了・受入緑}}
    P5G[本体ドキュメントへ吸収<br/>版アップ / _id_registry 更新]
    P5H[追補アーカイブ<br/>output/addendum/_merged/&lt;name&gt;_vX.Y/]
    P5A --> P5B --> P5C --> P5D --> P5E --> P5F --> P5G --> P5H
  end
  class P5,P5A,P5B,P5C,P5D,P5G,P5H cc1
  class P5E cc2
  class P5F gate
```

### 追加する遷移(既存の `Start --> ... P4` 遷移の次の行に追加)

```mermaid
  P4 -.->|v1.0 リリース後・追加仕様あり| P5
```

`.->`(点線)を使うのは、Phase 4 の直接の後続ではなく「必要なら発動する任意フェーズ」であることを示すためです。

---

## 変更③ §2 役割分担表 — Phase 5 の行を追加

### before(該当箇所の表末尾)

```markdown
| 4 | **ClaudeCode (実装)** | アプリケーションコード(テストを Green 化) | 別の実装リポジトリ |
```

### after

```markdown
| 4 | **ClaudeCode (実装)** | アプリケーションコード(テストを Green 化) | 別の実装リポジトリ |
| 5(任意) | **ClaudeCode (このハーネス)** | CR-*、追補フォルダ内の設計文書、マージ後の本体版アップ | このリポジトリ `output/_change_requests/`、`output/addendum/` |
```

### 表直下の説明文の更新

#### before

```markdown
このハーネスが直接担当するのは **(任意)Phase 0・Phase 1・Phase 3・(TDD採用時)Phase 3.5** です。Phase 2 / 4 への引き渡しと取り込みのみハーネスが管理します。**Phase 0 は `input/事前検討資料/` に資料が投入された案件でのみ、Phase 3.5 は「テスト戦略 = TDD」の案件でのみ発動**します。
```

#### after

```markdown
このハーネスが直接担当するのは **(任意)Phase 0・Phase 1・Phase 3・(TDD採用時)Phase 3.5・(追加仕様時)Phase 5** です。Phase 2 / 4 への引き渡しと取り込みのみハーネスが管理します。**Phase 0 は `input/事前検討資料/` に資料が投入された案件でのみ、Phase 3.5 は「テスト戦略 = TDD」の案件でのみ、Phase 5 は v1.0 リリース後に追加仕様が起票された案件でのみ発動**します。
```

---

## 変更④ §3 ディレクトリと成果物の対応 — Phase 5 ディレクトリを追加

### before(該当箇所)

```markdown
output/
├── project_profile.md                  ← Phase 1 開始時(インテーク)
├── _doc_plan.md                        ← Phase 1 開始時(選定)
├── _id_registry.md                     ← 全 Phase で随時
├── _review_log.md                      ← 全 Phase で随時
├── 00_事前検討/                        ← Phase 0 (PR-1) / 資料投入時のみ
├── 01_企画/                            ← Phase 1 (P-*)
├── 02_要件定義/                        ← Phase 1 (R-*)
├── 03_基本設計/                        ← Phase 1 + Phase 3 (B-* 画面以外)
├── _handoff_to_claude_design/          ← Phase 1 → Phase 2 引き渡し
├── 04_画面設計_from_ClaudeDesign/      ← Phase 2 成果物 (B-7, B-8)
├── 05_詳細設計/                        ← Phase 3 (D-*) + Phase 3.5 (D-15 最終化, TS-1)
├── _handoff_to_implementation/         ← Phase 3.5 → Phase 4 引き渡し(Red テスト / TDD採用時)
└── 横断/                               ← R-13 用語集, R-14 RTM(テストID列) 等
```

### after

```markdown
output/
├── project_profile.md                  ← Phase 1 開始時(インテーク)
├── _doc_plan.md                        ← Phase 1 開始時(選定)/ Phase 5 で追加仕様一覧を追記
├── _id_registry.md                     ← 全 Phase で随時
├── _review_log.md                      ← 全 Phase で随時
├── _change_requests/                   ← Phase 5: 変更要求書 (CR-*) 保管(追加仕様の起票時)
├── addendum/                           ← Phase 5: 追補フォルダ(追加仕様の設計文書を隔離)
│   ├── README.md                       ← 追補運用ルール、在庫一覧
│   ├── <name>/                         ← 追加仕様1件 = 1フォルダ(検討中 / 実装中 / マージ待ち)
│   └── _merged/                        ← マージ済み追補のアーカイブ
├── 00_事前検討/                        ← Phase 0 (PR-1) / 資料投入時のみ
├── 01_企画/                            ← Phase 1 (P-*)
├── 02_要件定義/                        ← Phase 1 (R-*)
├── 03_基本設計/                        ← Phase 1 + Phase 3 (B-* 画面以外)
├── _handoff_to_claude_design/          ← Phase 1 → Phase 2 引き渡し
├── 04_画面設計_from_ClaudeDesign/      ← Phase 2 成果物 (B-7, B-8)
├── 05_詳細設計/                        ← Phase 3 (D-*) + Phase 3.5 (D-15 最終化, TS-1)
├── _handoff_to_implementation/         ← Phase 3.5 → Phase 4 引き渡し(Red テスト / TDD採用時)
└── 横断/                               ← R-13 用語集, R-14 RTM(テストID列) 等
```

---

## 変更⑤ 新設 §9「Phase 5 — 追加仕様(追補+マージ)」

`WORKFLOW.md` の末尾(§8 の後)に、以下の節をまるごと追加します。

```markdown
---

## 9. Phase 5 — 追加仕様(追補+マージ)

v1.0 リリース済みの案件に、後から追加仕様(新機能・変更要求)を組み込むためのオプションフェーズ。追加仕様が無い案件では発動しない。詳細は [harness/05_addendum_workflow.md](harness/05_addendum_workflow.md)、品質観点は [harness/06_addendum_quality.md](harness/06_addendum_quality.md) を参照。

### 発動条件

以下のいずれかで発動:

1. **明示発話**(カノニカル): 「**この案件に 〇〇 を追加したい**」および変種(「〇〇 を追加したい」/「追加開発」/「v1.1 で足したい」等)
2. **状態ベース自動検知**: `output/_change_requests/CR-*.md` にオープン状態のCRが存在、または `output/addendum/<name>/`(非 `_merged/` 配下)フォルダが存在

### フロー

```mermaid
flowchart TB
  classDef cc  fill:#E0F2FE,stroke:#0369A1,color:#0C4A6E
  classDef cc2 fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef gate fill:#FEE2E2,stroke:#B91C1C,color:#7F1D1D
  classDef io fill:#FEF9C3,stroke:#A16207,color:#713F12

  A[起票<br/>CR-N_*.md 作成]:::cc
  B[追補フォルダ作成<br/>output/addendum/&lt;name&gt;/]:::cc
  C[追補内で設計<br/>overview + 追補 md 群]:::cc
  D[Phase 4 実装<br/>追補を正として実装]:::cc2
  E{{受入テスト緑}}:::gate
  F[マージ<br/>本体ドキュメントへ吸収]:::cc
  G[追補アーカイブ<br/>output/addendum/_merged/]:::io
  H[CR クローズ]:::cc

  A --> B --> C --> D --> E
  E -->|緑| F --> G --> H
  E -->|赤| D
```

### サブフェーズ(状態遷移)

追補フォルダの `overview.md` の「状態」フィールドで管理:

| 状態 | 内容 | 次の遷移 |
|---|---|---|
| **検討中** | 追加仕様の設計文書を作成中 | 実装中(追補内の設計が承認) |
| **実装中** | 別リポジトリで追補を正として実装中 | マージ待ち(実装完了 + 受入緑) |
| **マージ待ち** | マージトリガー到達済、マージ作業へ | マージ済 |
| **マージ済** | 本体ドキュメントへ吸収完了、`_merged/` にアーカイブ | (Phase 5 完了。CR クローズ) |

### マージトリガー

原則: **「追加仕様の実装完了 + 受入テスト緑」または「次バージョン(v1.1)起票時」**。日付ではなくイベントで縛ることで、未マージ在庫の積み上げを防ぐ。

例外: 追加仕様の**破棄**(実装せず取り下げ)の場合は、追補フォルダに「破棄」状態を記録し、`_merged/` ではなく `_rejected/` に移動して証跡を残す。

### マージ時チェック(要点)

詳細は [harness/06_addendum_quality.md](harness/06_addendum_quality.md) と [harness/templates/merge_checklist.md](harness/templates/merge_checklist.md) を参照。

- **用語整合**: 追補で使った用語が R-13 用語集に登録済
- **ID整合**: 追補で採番したインスタンスID(F-*, S-* 等)が `_id_registry.md` に衝突なく登録済
- **図の反映**: ER図・アーキ図・シーケンス図等の該当図が本体側で最新化されている
- **本体版アップ**: 影響ドキュメントの改訂履歴に「CR-N 対応」と版番を記録
- **`_doc_plan.md` 更新**: 影響ドキュメントの状態を「更新済」に反映
- **`_review_log.md` 追記**: マージ実施・チェック結果を記録
- **`check.py` 緑**: 機械チェックが緑であることを確認(追補期間中の緑保証は保留、マージ後にまとめて緑化)
- **追補アーカイブ**: `output/addendum/<name>/` を `output/addendum/_merged/<name>_vX.Y/` に移動(削除しない)

### 運用上の制約(形骸化防止)

- **未マージ在庫の上限**: 同時 3件まで
- **90日ルール**: 追補開始から90日を超えたら強制マージ判定に入る(継続 / 破棄 / スコープ縮小のいずれか)
- **参照先の切り替え境界**: マージ完了までは追補が正、マージ後は本体が正。実装セッションで参照先が変わる境界を CR-*.md に明記
- **本体の直接編集禁止期間**: 追補起票からマージ完了までは、影響ドキュメントを直接編集しない(二重真実を避けるため)

### 横断的関心事(CI/CD 等)の扱い

CI/CD のような**元文書に該当節が無い横断的追加**は、追補フォルダ内では**1機能の設計一式として集約**(例: `addendum/CI-CD/` 直下に運用設計追補・セキュリティ追補・非機能追補などを配置)し、マージ時に本体側の該当節(B-17 §4.x、B-19 §4.y、R-9 R-NF-* 等)に**バラして吸収**する。**追補期間中の1文書集約**が実装漏れ防止に寄与し、マージ後の**原典遵守**(既存 ID 体系に沿った配置)と両立する。
```

---

## 適用時の注意

- Mermaid 図の追加は、既存のクラス定義(`classDef cc1` 等)を再利用する形で書いています。マスター側の既存クラス定義がバージョンによって変わっている場合は合わせて調整してください
- 変更⑤の §9 は末尾に追加する新設節です。既存の §8 と番号が衝突しないよう、マスターの現在の最大節番号を確認してから配置してください
