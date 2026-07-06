# Changelog

このプロジェクトの注目すべき変更はすべてこのファイルに記載されます。

フォーマットは [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に基づいており、
このプロジェクトは [Semantic Versioning](https://semver.org/lang/ja/) に準拠しています。

変更カテゴリ

Added — 新機能
Changed — 既存機能の変更
Deprecated — 非推奨になった機能
Removed — 削除された機能
Fixed — バグ修正
Security — セキュリティ関連の修正


## [0.6.0] - 2026-07-04

### Added
- **Phase 5「追加仕様(追補+マージ)」** を新設。v1.0 リリース済みの案件に追加仕様を組み込むための隔離管理・定期マージ運用。追加仕様の設計文書は `output/addendum/<name>/` に隔離して書き、実装・受入緑を経た後にマージトリガーで本体ドキュメントへ吸収する。マージ済み追補は `output/addendum/_merged/` にアーカイブ
- **軽量 CR(変更要求書)** による意思決定・承認の証跡管理を導入。追加仕様の起票は `output/_change_requests/CR-*.md` を作成し、追補フォルダと CR-ID で相互リンク。フル CR 台帳は持たず「変更単位のファイル」で運用(1名内製・小規模でも破綻しない)
- `harness/05_addendum_workflow.md`(Phase 5 の手順書。起動条件・CR 起票 → 追補作成 → マージ → アーカイブ、マージトリガー・未マージ在庫上限・二重真実回避ルール)
- `harness/06_addendum_quality.md`(追補・マージ時の品質観点。用語 R-13 整合、`_id_registry` 継続採番の衝突チェック、図の反映、`_review_log.md` 追記)
- `harness/templates/CR-N_変更要求書.md`(軽量CRテンプレ。動機/スコープ/影響ドキュメント一覧/影響ID/承認欄)
- `harness/templates/addendum_overview.md`(追補フォルダ `overview.md` テンプレ。対応 CR-ID、追加内容サマリ、含まれる追補ドキュメント一覧、マージ先本体ドキュメント一覧、状態遷移)
- `harness/templates/merge_checklist.md`(マージ時チェックリストテンプレ。用語整合・ID整合・図反映・本体版アップ・追補アーカイブ移動・`_doc_plan` 更新・`_review_log` 追記・`check.py` 緑を項目化)
- 起動時判定に **Phase 5 進行中 / Phase 5 完了** の分岐を追加(状態ベース自動検知)
- 明示トリガー句のカノニカル指定「**この案件に 〇〇 を追加したい**」と変種の列挙(セッション間の再開性を確保)

### Changed
- `CLAUDE.md`:
  - 「3ツール協調フロー」表に Phase 5 の行を追加(発動条件: 追加仕様の起票時 or `_change_requests/`・`addendum/` に未処理あり)
  - 「起動時の挙動」に Phase 5 進行中 / Phase 5 完了 の判定分岐を追加
  - **「守るべき7つのルール」を「守るべき8つのルール」に拡張**。ルール8「追加仕様は Phase 5 の手順に従う」を新設(追加仕様は追補フォルダ経由で管理し、直接本体編集を禁止する期間があること、マージトリガー・アーカイブ保持を明示)
  - 「主要ファイル」表に新規ファイル(`05_addendum_workflow.md`、`06_addendum_quality.md`、`CR-N_変更要求書.md`、`addendum_overview.md`、`merge_checklist.md`)と新規ディレクトリ(`output/_change_requests/`、`output/addendum/`)を追加
- `WORKFLOW.md`:
  - 全体フロー(§1)Mermaid 図に Phase 5 サブグラフを追加(Phase 4 の後 or 並走の任意フェーズとして)
  - 役割分担表(§2)に Phase 5 の行を追加
  - ディレクトリ図(§3)に `_change_requests/` と `addendum/`(サブに `_merged/`)を追加
  - 新設 §9「Phase 5 — 追加仕様(追補+マージ)」で発動条件・フロー・マージ時チェックを詳述
- ハーネスバージョン v0.5 → **v0.6**
- **後方互換**: 追加仕様の起票が無い案件では Phase 5 は発動せず、Phase 0〜4 の従来運用に影響なし。Phase 3.5(TDD)採用/非採用とも独立に選択可

### 設計判断(なぜこの形にしたか)
- **統合(単一ハーネス)を選択**。共有資産(テンプレ / `_id_registry` / `check.py` / 品質チェックリスト / `_review_log`)の 80%超が共通のため、追加仕様専用の別ハーネスやマージ専用ハーネスに分割すると DRY が崩れ、1名内製での認知負荷が上がる。統合 → 将来分割の順は可逆、逆は困難
- **Phase 3.5 と同じ「条件発動する追加フェーズ」パターン**で実装。CLAUDE.md の一貫性、既存判定ロジックとの親和性、後方互換性が同時に満たせる
- **CR + 追補フォルダの併用**。CR は意思決定の証跡、追補は作業空間で役割分離。CR-ID で相互リンクし、実装漏れチェックリストとしても機能

### 既知の未対応(次回改修候補)
- `harness/tools/check.py` に `--addendum` オプション追加。追補フォルダ配下の frontmatter / ID 整合を検証可能にする(暫定は追補期間中の検証を保留し、マージ後の本体でまとめて緑を確認する運用)
- 追加仕様の**選定ルール**(`harness/01_selection_rules.md`)への統合。現状は「必要な追補ドキュメントは追加仕様ごとにその場で決める」運用としているが、パターンが蓄積したら選定ルールに反映
- `harness/00_intake.md` への Phase 5 導入質問の追加(初期案件では発動しないため、将来「既存案件への追加開始」フローが増えたら検討)


## [0.5.2] - 2026-06-23

### Fixed
- `harness/tools/check.py` の検証対象列挙(`iter_doc_files`)を、ファイル名先頭 `_` + 固定除外名(`README.md` 等)の除外方式から、**doc_id プレフィクス(`^[A-Z]+-\d+_`)で始まる .md に限定する方式**へ変更。ClaudeDesign が戻す補助文書(`README_from_design.md` / `開発ハンドオフ_実装ガイド.md` 等、doc_id を持たない参考文書)を設計ドキュメントとして構造検証し、frontmatter/セクション欠落を誤検出(9件)していた不具合を修正。Phase 3 取り込み(B-7/B-8 受領)時に顕在化。設計ドキュメントは `_format.md`/`_index.md` の規約で必ず doc_id をファイル名に持つため、補助文書は自動的に対象外となる(`B-7_`/`R-1_`/`PR-1_` 等は従来どおり検証対象、`_` 始まりディレクトリ配下の除外[0.5.1]も継続)。fixtures(正常系1件=緑 / 異常系6件=検出)で回帰なしを確認


## [0.5.1] - 2026-06-23

### Fixed
- `harness/tools/check.py` の検証対象列挙(`iter_doc_files`)が、ファイル名先頭の `_` のみで除外していたため、**`_` 始まりのディレクトリ配下**(`_handoff_to_claude_design/` 等の梱包物・参照コピー)まで設計ドキュメントとして検証し誤検出していた不具合を修正。パス上に `_` 始まりのディレクトリ成分があれば検証対象外とする(`04_画面設計_from_ClaudeDesign/` 等の通常ディレクトリは従来どおり検証対象)。Phase 2 引き渡しパッケージ生成時に顕在化(梱包用サマリは frontmatter/章立てを持たず、また S-* は ClaudeDesign が後で採番するため)


## [0.5.0] - 2026-06-01

### Added
- **Phase 0「事前検討の取り込み」(任意)** を新設。要件定義の前段で「問題・原因・対応策」を検討した資料がある場合に発動する、3ツール協調フローの最上流オプションフェーズ
- 事前検討資料の投入先 `input/事前検討資料/`(ユーザーが資料を配置 / 形式自由)と説明 `README.md`
- PR-1 事前検討サマリ(原典外・ハーネス拡張)テンプレ `harness/templates/PR-1_事前検討サマリ.md`(「問題 → 原因 → 対応策 → 想定要件・制約・前提」に正規化、要件への追跡性を確保)。生成先は `output/00_事前検討/`
- 文書ID `PR-`(Pre-study)を文書IDレイヤーに追加(`TS-` 同様にインスタンスID採番と独立)
- `harness/01_selection_rules.md` に担当 `CC0`(Phase 0)と PR-1 の条件付き作成ルールを追加
- `harness/03_quality_checklist.md` に「Phase 0 → インテーク」移行チェックを追加

### Changed
- `harness/00_intake.md` に「0. 事前検討資料の確認」を質問1の前段として追加(資料があれば PR-1 を生成し、以降の質問を確認形式に切り替えてユーザー負担を軽減 / 無ければスキップ)
- `harness/02_workflow.md` に §0.5「事前検討の取り込み」手順、`CLAUDE.md` 起動時の挙動・3ツールフロー表、`WORKFLOW.md` の全体図(Phase 0 ノード)・役割表・ディレクトリ図を更新
- `harness/templates/_format.md` の phase 列挙に「事前検討」を追加、「T 系列テンプレ生成の例外規定」を「原典外ドキュメントの例外規定」に一般化し PR-1 を追記
- `output/project_profile.md` に「0. 事前検討資料」セクションを追加
- ハーネスバージョン v0.4 → v0.5
- **後方互換**: 事前検討資料が無い案件は Phase 0 をスキップし、従来どおりインテークから開始(既存の運用に影響なし)


## [0.4.0] - 2026-05-29

### Added
- 整合性検証スクリプト `harness/tools/check.py`(Python標準のみ・read-only)。構造チェック / ID整合 / 状態突合を機械検証
- `harness/tools/fixtures/`(正常系・異常系サンプル)と `harness/tools/README.md`
- `_id_registry.md` のフォーマットを CLAUDE.md「3. ID体系の一貫性」で正本定義(機械可読な表形式)

### Changed
- `CLAUDE.md` ルール6 / `harness/02_workflow.md` Step F・完了判定 / `harness/03_quality_checklist.md` を「機械チェック(自動)+ 観点チェック(手動)」の2層運用に再編
- ハーネスバージョン v0.3 → v0.4


## [0.3.0] - 2026-05-29

### Added
- Phase 3.5(テスト具体化 + 2段階レビューゲート)を新設。テスト戦略 = TDD の案件で発動するオプション運用
- TS-1 受け入れテスト仕様書テンプレ(原典外・ハーネス拡張)、D-15 単体テスト仕様書テンプレ
- `harness/templates/_test_code_convention.md`(テストコード生成規約・言語非依存)
- `output/_handoff_to_implementation/`(Phase 3.5 → Phase 4 引き渡しパッケージ、Red テスト)
- インテーク質問票に「テスト戦略(TDD / 通常 / 未定)」「テストフレームワーク」を追加(Phase 3.5 の発火スイッチ)
- ID体系にテストケースID(UT- 単体 / AT- 受け入れ)を追加
- `WORKFLOW.md` に §7.5「Phase 3.5 仕様」とテスト依存図を追加

### Changed
- D-15 単体テスト仕様書を「Phase 3 で骨子 → Phase 3.5 で最終化」に(TDD採用時)
- `harness/01_selection_rules.md` に担当 `CC1-P35` と状態値(ゲート1承認 / Red作成済 / ゲート2承認)を追加
- `harness/03_quality_checklist.md` に Phase 3.5 ゲート1 / ゲート2 のチェックを追加
- ハーネス本体の改修記録先を `ChangeLog.md`、案件中の微修正を `output/_review_log.md` と整理(CLAUDE.md)
- バージョン表記を全ファイルで統一(従来 CLAUDE/README=v0.2、profile=v0.1、ChangeLog=0.0.2 が混在 → 本版より SemVer `0.3.0` / ドキュメント表記 `v0.3` に一本化)
- 運用前提モデルIDを `claude-opus-4-7` → `claude-opus-4-8` に更新
- ハーネスバージョン v0.2 → v0.3


## [0.0.2] - 2026-04-30

### Added
- Claude Designによる画面設計
- 3ツール協調フロー(ClaudeCode → ClaudeDesign → ClaudeCode → 実装)に対応
- `WORKFLOW.md` を新設(Mermaid によるグラフィカルな全体図)
- `output/_handoff_to_claude_design/`(Phase 1 → Phase 2 引き渡しパッケージ用)
- `output/04_画面設計_from_ClaudeDesign/`(ClaudeDesign 成果物受け入れ)

### Changed
- `output/04_詳細設計/` → `output/05_詳細設計/` に繰り下げ(画面設計の場所を空けるため)
- `harness/01_selection_rules.md` に `担当`(CC1 / CC1-P3 / CD)・`画面影響` 列を追加
- `harness/02_workflow.md` を 4 フェーズ構成に再編
- `harness/03_quality_checklist.md` に Phase 1→2 引き渡し / Phase 2→3 取り込みチェックを追加
- `harness/templates/_index.md` で B-7, B-8 を「ClaudeDesign 委譲」マークに
- ハーネスバージョン v0.1 → v0.2


## [0.0.1] - 2026-04-01

### Added
- 初回リリース

[Unreleased]: https://github.com/username/project/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/username/project/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/username/project/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/username/project/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/username/project/releases/tag/v1.0.0