---
addendum_name: CI-CD
cr_id: CR-001
title: GitHub Actions による CI/CD の追加
status: 検討中
raised_date: 2026-07-04
target_version: v1.1
---

# 追補フォルダ overview — GitHub Actions による CI/CD の追加

## 1. 対応 CR

- **CR-ID**: [CR-001_CI-CD追加.md](../../_change_requests/CR-001_CI-CD追加.md)
- **起票日**: 2026-07-04
- **状態**: 検討中

---

## 2. 追加内容サマリ(このフォルダで何を追加するか)

- **主題**: GitHub Actions による CI(自動検査)+ CD(自動配送)+ 依存監視 の追加
- **動機**: v1.0 は手動運用。手動作業由来のミス(テスト実行忘れ・古い依存でのデプロイ・secret 直書き)を排除し、TDD の Green ゲートを継続的に担保する(詳細は CR-001 §1)
- **スコープ**:
  - 含む: CI(lint/typecheck/test/build)/ CD(自動デプロイ)/ Secrets 管理 / Dependabot / ブランチ保護
  - 含まない: 本番デプロイ先の具体サービス選定(B-17 §7 TBD と同期)、E2E の CI 実行、性能テスト、監視・アラート

---

## 3. 含まれる追補ドキュメント一覧

このフォルダ配下の追補 md と、マージ先本体ドキュメントの対応:

| 追補ファイル | マージ先本体 doc_id | マージ先節(見込み) | 状態 |
|---|---|---|---|
| overview.md | (このファイル) | — | — |
| B-17_addendum_4.7_CICD.md | B-17 | §4.7 新設、§4.6 追記、§7 TBD 再構成 | 検討中 |
| B-19_addendum_secrets.md | B-19 | §4.x 新設(Secrets 管理)、§4 SCA 拡張 | 検討中 |
| R-9_addendum_NF_maint.md | R-9 | §4.2 表末尾 R-NF-019〜022、§4.4 測定手段 | 検討中 |
| P-3_addendum_WBS.md | P-3 | §4.2 WBS に「9. CI/CD 環境構築」、§4.6 RK-6 | 検討中 |

> **TS-1 追補**は本フォルダには置かず、B-17 追補の §受入テスト観点にケース案(AT-024〜026)を書き留めるに留める。実装セッションで実際のテストを書くタイミングで TS-1 に統合(マージ時に本体 TS-1 §受入テスト表末尾へ吸収)。

---

## 4. 追補で採番したID(マージ時に本体へ移行)

| 新規ID | 種別 | 名称 | 追補内の定義元 | マージ後の定義元 |
|---|---|---|---|---|
| R-NF-019 | 非機能要件 | 保守性: CI 緑必須でのマージ | R-9_addendum_NF_maint.md | R-9(マージ後) |
| R-NF-020 | 非機能要件 | 保守性: 自動デプロイの再現性 | R-9_addendum_NF_maint.md | R-9(マージ後) |
| R-NF-021 | 非機能要件 | 信頼性: 依存脆弱性の継続的検知 | R-9_addendum_NF_maint.md | R-9(マージ後) |
| R-NF-022 | 非機能要件 | 保守性: CI パイプライン所要時間の上限 | R-9_addendum_NF_maint.md | R-9(マージ後) |
| AT-024 | 受け入れテストケース | PR は CI 緑でなければ main にマージ不可 | B-17_addendum_4.7_CICD.md(仕様) | TS-1(マージ後) |
| AT-025 | 受け入れテストケース | main へのマージで自動デプロイが起動 | B-17_addendum_4.7_CICD.md(仕様) | TS-1(マージ後) |
| AT-026 | 受け入れテストケース | 依存脆弱性の週次検知が動作 | B-19_addendum_secrets.md(仕様) | TS-1(マージ後) |

---

## 5. マージ先本体ドキュメント(版アップ計画)

| 本体 doc_id | 現行版 | マージ後版 | 該当節 | マージ実施日 |
|---|---|---|---|---|
| B-17 | 0.2 | 0.3 | §4.7 新設、§4.6 追記、§7 再構成 | (実施後に記入) |
| B-19 | 0.3 | 0.4 | §4.x 新設、§4 SCA 拡張 | (実施後に記入) |
| R-9 | 0.2 | 0.3 | §4.2 R-NF-019〜022 追加、§4.4 追記 | (実施後に記入) |
| P-3 | 0.1 | 0.2 | §4.2 WBS 追加、§4.6 RK-6 追加 | (実施後に記入) |
| TS-1 | 0.1 | 0.2 | §受入テスト表末尾に AT-024〜026 追加 | (実施後に記入) |

---

## 6. 参照先の切り替え境界

- **CR オープン 〜 マージ完了**: **このフォルダの内容が正**(実装は本フォルダを見て `.github/workflows/*.yml` 等を構築)
- **マージ完了 以降**: **マージ先本体ドキュメントが正**(このフォルダは `_merged/CI-CD_v0.3/` にアーカイブされ、参照のみ可能)

実装セッションは上記境界に従って参照先を切り替える。

---

## 7. 状態履歴

| 日付 | 状態 | 変更者 | メモ |
|---|---|---|---|
| 2026-07-04 | 検討中 | kazu | 追補フォルダ作成、追補 md 骨子作成、CR-001 起票 |

---

## 8. マージ時チェックリスト参照

- マージ実施時は [`harness/templates/merge_checklist.md`](../../../harness/templates/merge_checklist.md) をコピーし、本フォルダ内に `merge_checklist_actual.md` として保存して埋める
- 品質観点は [`harness/06_addendum_quality.md`](../../../harness/06_addendum_quality.md) を参照

---

## 9. アーカイブ後(マージ完了後に記入)

- **アーカイブパス**: `output/addendum/_merged/CI-CD_v0.3/`(予定)
- **アーカイブ日**: (実施後に記入)
- **本体ドキュメントの最新版番**: (実施後に記入)
- **CR ステータス**: (実施後に記入)

---

## 10. 実装セッションへのガイド

`.github/workflows/` に配置する予定のファイル(実装ハーネス側で作成):

- `.github/workflows/ci.yml` — CI: lint / typecheck / test / build(PR / push 時)
- `.github/workflows/cd.yml` — CD: main への push で自動デプロイ(または承認後デプロイ)
- `.github/workflows/sca.yml` — SCA: 週次で `npm audit` / `pip audit`(Dependabot と連動)
- `.github/dependabot.yml` — Dependabot 設定(週次、フロント/バックそれぞれ)

**参照先**: 実装時は `B-17_addendum_4.7_CICD.md`(全景)、`B-19_addendum_secrets.md`(Secrets/権限)を主に参照。**本体 B-17/B-19 は追補期間中は編集しない**(二重真実回避、CLAUDE.md ルール8)。
