# マスターハーネス適用パッチ — Phase 5「追加仕様(追補+マージ)」

このディレクトリは、**この案件のハーネスに追加した「Phase 5(追加仕様: 追補+マージ運用)」の変更内容をマスターハーネスへ移植するためのパッチセット**です。

案件コピー(このリポジトリ)側で先行して運用ルールを追加し、動作を確認した内容をマスターへ還元する構成になっています。

---

## 目的

原典(`input/システム開発設計ドキュメント一覧.md`)は 0→1 の新規開発ドキュメントを想定しており、**完成後の追加仕様(1→1.1)を隔離管理・定期マージで安全に取り込む運用**を持っていません。本パッチはその欠落を Phase 5 として補います。

### Phase 5 の骨子

- **追加仕様は元文書を直接編集せず、まず `output/addendum/<name>/` に隔離**して書く
- 該当追加仕様は **軽量 CR(変更要求書)** で意思決定・承認を残す(`output/_change_requests/CR-*.md`)
- 実装は追補フォルダを正として進める
- 実装完了・受入緑を確認したら **マージトリガー**で本体ドキュメントへ吸収
- マージ済み追補は `output/addendum/_merged/` にアーカイブし、証跡を残す

### 発動トリガー

1. **明示発話**(カノニカル): 「この案件に 〇〇 を追加したい」および変種
2. **状態ベース自動検知**: `output/_change_requests/CR-*.md` にオープン状態のCR、または `output/addendum/<name>/`(非 `_merged/` 配下)が存在

Phase 3.5(TDD)と同じ「条件発動する追加フェーズ」パターンで組み込みます。追加仕様が無い案件では発動せず、従来運用に影響しません。

---

## 配置構造

このディレクトリはマスターの構造を**そのままミラー**しています。ファイルを対応する相対パスに配置するだけで移植できます。

```
docs/master-patch/
├── README.md                                   ← このファイル(適用手順)
├── CHANGELOG_entry.md                          ← マスターの ChangeLog.md に追記する 0.6.0 エントリ
├── diff/
│   ├── CLAUDE.md.patch.md                     ← CLAUDE.md への追記・変更(節ごとに before/after)
│   └── WORKFLOW.md.patch.md                   ← WORKFLOW.md への追記(Phase 5 図)
└── new-files/                                  ← マスターに新規追加するファイル(パスそのまま)
    └── harness/
        ├── 05_addendum_workflow.md            ← 新規: 追補+マージの手順書
        ├── 06_addendum_quality.md             ← 新規: 追補・マージ時の品質観点
        └── templates/
            ├── CR-N_変更要求書.md              ← 新規: 軽量CRテンプレ
            ├── addendum_overview.md            ← 新規: 追補フォルダ overview テンプレ
            └── merge_checklist.md              ← 新規: マージ時チェックリストテンプレ
```

---

## 適用手順(マスターハーネスに対して)

### Step 1. 新規ファイルを配置

`new-files/harness/` 配下のファイルをマスターの `harness/` 配下に同じ相対パスで配置します。

```bash
cp docs/master-patch/new-files/harness/05_addendum_workflow.md      <master>/harness/
cp docs/master-patch/new-files/harness/06_addendum_quality.md       <master>/harness/
cp docs/master-patch/new-files/harness/templates/CR-N_変更要求書.md   <master>/harness/templates/
cp docs/master-patch/new-files/harness/templates/addendum_overview.md <master>/harness/templates/
cp docs/master-patch/new-files/harness/templates/merge_checklist.md   <master>/harness/templates/
```

### Step 2. `CLAUDE.md` を編集

`diff/CLAUDE.md.patch.md` に従い、以下を追記・変更:

- 「3ツール協調フロー」表に **Phase 5** を追加
- 「起動時の挙動」に **Phase 5 進行中 / Phase 5 完了** の判定を追加、および**明示トリガー句のリスト**を追加
- 「主要ファイル」表に新規ファイル(`05_addendum_workflow.md` 等)を追記
- 「守るべき7つのルール」を **8つに拡張**(ルール8: 追加仕様は Phase 5 の手順に従う)
- 「バージョン」を v0.5 → **v0.6** に更新

### Step 3. `WORKFLOW.md` を編集

`diff/WORKFLOW.md.patch.md` に従い、以下を追記:

- 全体フロー(§1)Mermaid 図に **Phase 5** サブグラフを追加
- 役割分担表(§2)に Phase 5 の行を追加
- ディレクトリ図(§3)に `_change_requests/` と `addendum/` を追加
- 新設 §9「Phase 5 — 追加仕様(追補+マージ)」を末尾に追加

### Step 4. `ChangeLog.md` に追記

`CHANGELOG_entry.md` の内容をマスターの `ChangeLog.md` の先頭(最新エントリ位置)に追加します。

### Step 5. `harness/tools/check.py` の拡張(別途)

追補フォルダ配下の整合検証には `check.py` の対応拡張が必要です。**本パッチはドキュメントのみ**を提供し、コード拡張は次のイテレーションで別途対応します。暫定運用として、追補期間中は追補フォルダを検証対象外にする(既存の `_` 始まりディレクトリ除外ルールが自然に適用されるよう、`output/addendum/` は先頭 `_` ではなく通常名の配下に `_merged/`(先頭 `_`)を置く構造にしています)。

- **暫定**: `output/addendum/<name>/` はマージまで `check.py` の検証対象外にしたい場合、フォルダ名を `_addendum/` に変えるか、`.check_ignore` 等のオプションを追加する
- **推奨**: `check.py --addendum` オプションで追補フォルダを明示指定し、追補内 doc の frontmatter・ID 参照を検証できるようにする(次回改修候補)

### Step 6. 動作確認

マスターハーネスをクローンした新規案件で、以下を試します:

1. 通常フロー(Phase 0〜4)が影響を受けずに動くこと
2. 「この案件に 〇〇 を追加したい」と発話して Phase 5 が起動すること
3. CR 起票 → 追補フォルダ作成 → マージ → アーカイブが手順どおり進むこと

---

## 変更サマリ(差分の全体像)

| 対象 | 変更種別 | 概要 |
|---|---|---|
| `CLAUDE.md` | 変更 | Phase 5 追加、起動時判定追加、8つ目のルール追加、主要ファイル追記、バージョン更新 |
| `WORKFLOW.md` | 変更 | Phase 5 図・役割・ディレクトリ追記、新設 §9 |
| `harness/05_addendum_workflow.md` | 新規 | 追補+マージの手順書 |
| `harness/06_addendum_quality.md` | 新規 | 追補・マージ時の品質観点 |
| `harness/templates/CR-N_変更要求書.md` | 新規 | 軽量CRテンプレ |
| `harness/templates/addendum_overview.md` | 新規 | 追補フォルダ overview テンプレ |
| `harness/templates/merge_checklist.md` | 新規 | マージ時チェックリストテンプレ |
| `ChangeLog.md` | 追記 | 0.6.0 エントリ |
| `harness/tools/check.py` | (次回) | `--addendum` オプション追加(本パッチ対象外) |

---

## 設計判断の要点(なぜこの形にしたか)

- **Phase 3.5(TDD)パターンの踏襲**: 「条件発動する追加フェーズ」という前例に揃えることで、Claude の挙動設計と CLAUDE.md の一貫性を保つ
- **統合(単一ハーネス)を選択**: 共有資産(テンプレ / ID台帳 / check.py / 品質チェックリスト / レビューログ)が 80%超のため、分割は DRY と認知負荷の点で不利。1名内製規模で3ハーネス維持は現実的でない
- **CR + 追補フォルダの併用**: CR は「意思決定・承認の証跡」、追補は「隔離された作業空間」で役割分離。CR-ID で相互リンク
- **本体の直接改訂は禁止期間を明示**: マージ完了までは追補が正、マージ後は本体が正。二重真実を避ける
- **アーカイブ保持**: マージ済み追補は `_merged/` に残し、削除しない(変更の証跡)
- **形骸化防止ルール**: マージトリガー明確化 / 未マージ上限 / マージ時チェックリスト / 参照先の切り替え境界の明示

---

## 案件コピー側の追加運用

このパッチはマスターへの移植内容ですが、**この案件コピー**(dietsupport-design-docs)でも同じ内容を適用します(先行運用としての試行)。適用先:

- `CLAUDE.md`, `WORKFLOW.md` を編集
- `harness/` 配下に新規ファイルを配置
- `ChangeLog.md` に 0.6.0 エントリ追記
- 案件の `output/_review_log.md` にも「ハーネス改修(Phase 5 追加)を試行導入」を記録

案件コピーへの適用は本パッチ移植と別作業として実施します(本ディレクトリはあくまでマスター向けの成果物)。
