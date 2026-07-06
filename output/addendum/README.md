# 追補フォルダ(Phase 5 / 追加仕様の隔離管理)

このフォルダは Phase 5(追加仕様)における設計文書の**隔離作業空間**です。追加仕様の設計は元の本体ドキュメント(R-*, B-*, D-*)を直接編集せず、まずここに書きます。

**運用の詳細**: [`harness/05_addendum_workflow.md`](../../harness/05_addendum_workflow.md)  
**品質観点**: [`harness/06_addendum_quality.md`](../../harness/06_addendum_quality.md)

---

## 在庫一覧(未マージ・進行中の追補)

| 追補フォルダ | 対応 CR | 状態 | 起票日 | 経過日数 | 主なマージ先 |
|---|---|---|---|---|---|
| [CI-CD/](CI-CD/) | [CR-001](../_change_requests/CR-001_CI-CD追加.md) | 検討中 | 2026-07-04 | 0日 | B-17, B-19, R-9, P-3, TS-1 |

**未マージ在庫上限**: 3件(現在 1件 / 上限 3件)  
**90日ルール**: 経過 90日を超えた追補は強制マージ判定(継続 / 破棄 / スコープ縮小)へ

---

## マージ済み追補(アーカイブ)

`_merged/` 配下にアーカイブされた追補は変更の証跡として残ります。削除しません。

| アーカイブ | 対応 CR | 元の主題 | マージ日 | 本体版アップ |
|---|---|---|---|---|
| (まだアーカイブなし) | | | | |

---

## 破棄された追補(参考)

`_rejected/` 配下に、実装せず取り下げた追補が残ります。削除しません(検討の証跡として)。

| 破棄追補 | 対応 CR | 主題 | 破棄日 | 破棄理由 |
|---|---|---|---|---|
| (まだなし) | | | | |

---

## 追補フォルダの作り方(quick reference)

1. `output/_change_requests/CR-N_<主題>.md` を作成(`harness/templates/CR-N_変更要求書.md` 準拠)
2. 本フォルダ配下に `<name>/` フォルダを作成(kebab-case 推奨)
3. `<name>/overview.md` を作成(`harness/templates/addendum_overview.md` 準拠)
4. 影響ドキュメントごとに `<本体doc_id>_addendum_<主題>.md` を作成
5. 本 README の「在庫一覧」に該当行を追加

## マージ手順(quick reference)

1. `harness/templates/merge_checklist.md` を該当追補フォルダ内に `merge_checklist_actual.md` としてコピー
2. チェックリスト全項目を実施
3. 本体ドキュメントの該当節へ追補内容を吸収 + 版アップ
4. `_id_registry.md` の「定義元」を CR-N → 本体 doc_id に移行
5. 追補フォルダを `_merged/<name>_v<X.Y>/` に移動
6. 本 README の在庫一覧を更新(在庫 → マージ済み)
7. CR-*.md の状態を「クローズ」に更新
