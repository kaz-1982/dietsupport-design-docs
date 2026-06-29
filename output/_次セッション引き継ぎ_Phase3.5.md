# 引き継ぎ(DietSupport / Phase 3.5 テスト具体化)

> **✅ このフェーズは完了しました(2026-06-24)。本ファイルは履歴です。**
> Phase 3.5 はゲート1(D-15 / TS-1)・ゲート2(Red テスト85件)とも承認済。P-3/R-13/PR-1 も承認し、**案件ドキュメント一式が完了**しました(`_doc_plan` 全件終端 / `check.py` 緑 30文書・165 ID)。
> **次は Phase 4(実装・別リポジトリ)**。実装セッションの引き継ぎは [_handoff_to_implementation/開発ハンドオフ_実装ガイド.md](_handoff_to_implementation/開発ハンドオフ_実装ガイド.md) を参照。以下は Phase 3.5 着手時の記録(当時の指示文)です。

> 新セッションはまず CLAUDE.md を読み、`output/project_profile.md` 冒頭と `output/_doc_plan.md` の進捗で現在地を判別する運用です。本ファイルはその補助。**新セッションの最初に「`output/_次セッション引き継ぎ_Phase3.5.md` を読んで Phase 3.5 を進めて」と指示**してください。

## 🔔 現在地: Phase 3(詳細設計)完了 → Phase 3.5(TDD テスト具体化)に着手する段階
- Phase 0〜3 すべて完了・承認済(2026-06-24)。`check.py` 緑(登録ID 80件)。
- 次は **Phase 3.5**: D-15 最終化 + TS-1 受け入れテスト + Red テストコード(2段階ゲート)。

## ⚠️ 最重要の経緯: マルチデバイス同期対応への設計変更(2026-06-24)
当初は「ローカルファースト単体」だったが、**ユーザーがスマホ・PC を日常併用しデータ共有したい**と判明し、要件〜詳細設計を全面改訂した。以下は**確定事項(再確認不要・Phase 3.5/4 の前提)**:

- **構成**: ローカルファースト + サーバー同期のハイブリッド。データ正本=**サーバー SQLite**、各端末=**IndexedDB キャッシュ/オフラインバッファ**。バックエンド=**Python + FastAPI(初版から稼働)**。
- **同期(F-016)**: 起動時・保存時に REST で双方向同期(pull/push)。**競合=last-write-wins(updated_at)**、削除=**論理削除(deleted)**、オフライン編集はオンライン復帰時に反映。冪等。
- **認証(F-017)**: **メール+パスワードの単一アカウント**(自分専用)。パスワードはハッシュ保管、ログイン試行レート制限、Bearer トークン、通信 HTTPS。
- **食事◎判定**: **カロリー目標以内 かつ PFC クリア**(P 目標以上 / F・C 目標以内)。○=入力したが未達/なし=無入力(継続性は○で担保)。
- **E-011 日次達成=集約テーブル**(記録確定の原子Txで更新)/ **E-009 目標=単一レコード(履歴なし)**。
- **同期メタ**: 全業務テーブル(T-001〜T-011)に `updated_at`/`device_id`/`deleted`/`account_id`。`t_account`(T-012)は同期対象外。
- **ログイン画面 S-009** は ClaudeCode が自前で B-7/B-8 に簡易追補済(デザイン最小限)。

## ★ 新セッションの最初のアクション(Phase 3.5)
手順の正本は CLAUDE.md「Phase 3.5 進行中」+ [harness/02_workflow.md]。要点:

**入口ガード(確認のみ)**: 技術スタック + テストフレームワーク確定済 → **OK**
- フロント/Domain: **Vitest + Testing Library**、E2E: Playwright / サーバー: **pytest**(profile §5)

**ゲート1: テスト仕様の最終化**
1. **D-15 を最終化**(現在は骨子 0.1 / 骨子承認済): D-12 の対象モジュール × 観点に対し **UT-* を採番**し、各ケースの入力・前提・期待結果を実装可能粒度で記述。`_id_registry` に UT-* 登録。版 0.2 に。
2. **TS-1 受け入れテスト仕様書を作成**(原典外・ハーネス拡張): R-8 の機能/受け入れ基準を **Given-When-Then** で **AT-* 採番**。テンプレ `harness/templates/TS-1_受け入れテスト仕様書.md`(生成済)。重点 UC=食事記録(UC-02)・再開(UC-11)・同期(UC-13)・ログイン(UC-14)。
3. **ゲート1 レビュー**: D-15 + TS-1 をユーザー承認(WF なので厳格に)。

**ゲート2: Red テストコード**
4. **Red テストコード生成**: `output/_handoff_to_implementation/tests/` に、`harness/templates/_test_code_convention.md` 準拠で生成(Vitest=Domain、pytest=サーバー API)。**最初は失敗する(Red)**状態。
5. **ゲート2 レビュー**: Red コードをユーザー承認。

**Phase 4 へ**
6. `output/_handoff_to_implementation/`(Red テスト + 設計参照)を生成し、Phase 4(実装、別リポジトリ)への引き渡しサマリを案内。実装でテストを Green 化。

## テスト対象の重点(D-15 骨子より)
- **TDD コア**(最優先 / Domain): `evaluateMeal/Workout/Weight`(F-007)、`aggregate`(F-002)、`calcStreak`(F-008)、`resolveConflict`(F-016 LWW)
- **高**: `detectGap`(F-009)、`confirmRecord`(原子Tx)、`sync`(オフライン/競合/再試行)
- **中**: `login`(成功/401/429)、UI/コントローラ(S-002/S-009)
- カバレッジ目標: Domain コア **C1 90%**、その他 C0 80%
- 食事◎判定はデシジョンテーブル(カロリー/P/F/C の達成×未達)で網羅すること

## 採番済ID(`_id_registry.md` / 80件)
- 業務要件 R-B-001〜007 / 機能 F-001〜017 / 非機能 R-NF-001〜018 / エンティティ E-001〜012 / テーブル T-001〜012 / API A-001〜005 / 画面 S-001〜009
- **Phase 3.5 で採番**: UT-*(単体テスト)、AT-*(受け入れテスト)。エラーコード(VAL/PER/SYN/AUT/SYS-nnn)は D-14 で定義済(ID台帳の対象外)。

## ドキュメント状態(`_doc_plan.md`)
- **作成対象 29 + Red テストコード**。Phase 0〜3 は全て承認済。
  - 企画 P-3(軽量版)、要件 R-1/R-5/R-6/R-8/R-9(+横断 R-13)、基本設計 B-1/B-2/B-3/B-6/B-12/B-16/B-17/B-19、画面 B-7/B-8(S-009 追補)、詳細設計 D-2/D-4/D-6/D-7/D-8/D-9/D-10/D-12/D-13/D-14
  - **D-15 = 骨子承認(Phase 3.5 で最終化)**、TS-1 / Red テスト = 未着手

## 主要パス
- 計画/進捗 `output/_doc_plan.md` / ID台帳 `output/_id_registry.md` / レビュー `output/_review_log.md`
- 詳細設計 `output/05_詳細設計/` / 画面 `output/04_画面設計_from_ClaudeDesign/`(S-009 追補済)
- テスト規約 `harness/templates/_test_code_convention.md` / TS-1 テンプレ `harness/templates/TS-1_受け入れテスト仕様書.md`
- Phase 4 引き渡し先 `output/_handoff_to_implementation/`
- ハーネス改修記録 リポジトリ直下 `ChangeLog.md`

## ⚠️ 運用注意
- **WF + TDD**: ゲート1・ゲート2 を**2段階で厳格に**通す(CLAUDE.md「開発手法による分岐」)。各ゲートでユーザー承認。
- ファイル作成/編集直後に **`wc -l`** でサイズ確認。完成直前に **`python3 harness/tools/check.py output` 緑**を確認 → 手動観点を `_review_log.md` へ。
- **check.py は v0.5.2**(検証対象を doc_id プレフィクスのファイルに限定。ChangeLog 記録済)。
- Bash の `cd` は絶対パスで(日本語パス対策)。

## ハーネス本体改修の保留事項(次セッションで対応提案)
- **インテーク質問票の不備**: `harness/00_intake.md` に「**マルチデバイス利用・端末間同期の要否**」を問う項目が無く、ローカルファースト単体で確定後に同期要件が判明 → 要件〜基本設計の手戻りが発生した。質問票への確認項目追加を **ChangeLog [次版]** として提案・対応するとよい(`_doc_plan.md`「ハーネスへの気づき」/ `_review_log.md` 2026-06-24 にも記録済)。
