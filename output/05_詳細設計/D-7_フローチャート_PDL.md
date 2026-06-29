---
doc_id: D-7
doc_name: フローチャート・疑似コード(PDL)
phase: 詳細設計
required_when: アルゴリズムが複雑な場合
depends_on: [R-8]
mode: WF
---

# ダイエットサポートアプリ - フローチャート・疑似コード(PDL)(D-7)

## 1. 目的
継続性の中核となる判定・集計・同期のアルゴリズムを PDL(疑似コード)で記述し、実装と単体テスト(D-15、TDD コア)の基準とする。

## 2. 適用範囲・スコープ
- 含むもの: ◎○判定(F-007)、PFC集計(F-002)、ストリーク計算(F-008)、0の日検知・再開(F-009)、同期の競合解決(F-016)、記録確定フロー。
- 含まないもの: 単純な CRUD・画面イベント。

## 3. 前提・依存
- 参照ドキュメント: [R-8 機能要件](../02_要件定義/R-8_機能要件定義書.md)、[B-16 §4.8 同期](../03_基本設計/B-16_方式共通設計書.md)、[D-6 状態遷移](D-6_状態遷移図_状態遷移表.md)、[D-2 クラス図](D-2_クラス図.md)
- 採番済ID: 機能 F-002/F-007/F-008/F-009/F-016

## 4. 本文

### 4.1 対象アルゴリズム一覧
| # | アルゴリズム | 対応 F | 配置(D-2) |
|---|---|---|---|
| A1 | 食事 ◎○判定 | F-007 | AchievementEvaluator |
| A2 | 運動・体重 ◎○判定 | F-007 | AchievementEvaluator |
| A3 | PFC・カロリー集計 | F-002 | PfcAggregator |
| A4 | ストリーク計算 | F-008 | StreakCalculator |
| A5 | 0の日検知・再開 | F-009 | ResumeDetector |
| A6 | 同期の競合解決(LWW) | F-016 | SyncService |
| A7 | 記録確定フロー(原子Tx + 同期) | F-007/008/016 | Record*UseCase |

### 4.2 各アルゴリズムの PDL

**A1 食事 ◎○判定(F-007)**
```
FUNCTION evaluateMeal(dayMealItems, goal):
  IF dayMealItems が空 THEN RETURN なし
  IF goal 未設定 THEN RETURN ○            // 入力済みだが基準なし
  total = aggregate(dayMealItems)          // A3
  // ◎ = カロリーと PFC をすべてクリア(2026-06-24 ユーザー確定)
  ok = (total.kcal <= goal.kcal) AND (total.p >= goal.p) AND (total.f <= goal.f) AND (total.c <= goal.c)
  IF ok THEN RETURN ◎ ELSE RETURN ○        // いずれか未達は○(入力済み)
```
> **◎ = カロリー目標以内 かつ PFC をクリア**(タンパク質 P は目標以上、脂質 F・炭水化物 C は目標以内)。R-8「目標カロリー・PFC をクリア=◎」に厳密準拠(2026-06-24 ユーザー確定)。継続性は **○(入力すれば 0の日回避)** で担保されるため、◎を厳密化しても継続の妨げにならない。

**A2 運動・体重 ◎○判定(F-007)**
```
FUNCTION evaluateWorkout(record, plan):
  IF record なし AND 当日が予定日 THEN RETURN なし
  IF record.type == 休む THEN RETURN ○
  IF 予定どおり実行 THEN RETURN ◎ ELSE RETURN ○
FUNCTION evaluateWeight(record):
  RETURN record があれば ◎ ELSE なし       // 測定=◎
```

**A3 PFC・カロリー集計(F-002)**
```
FUNCTION aggregate(items):
  total = {kcal:0, p:0, f:0, c:0}
  FOR item IN items WHERE not deleted:
    total.kcal += item.kcal * item.qty     // item は記録時点スナップショット(D-8)
    total.p += item.p * item.qty; ...(f,c 同様)
  RETURN total
```

**A4 ストリーク計算(F-008)**
```
FUNCTION calcStreak(dailyAchievements, today):
  streak = 0; d = today
  WHILE achievementOf(d) != なし:          // ○ または ◎ が立っている日
    streak += 1; d = d - 1日
  RETURN streak
FUNCTION maxStreak(dailyAchievements): ...  // 最長連続(履歴走査)
```

**A5 0の日検知・再開(F-009)**
```
FUNCTION detectGap(dailyAchievements, today):
  last = 直近で achievementOf != なし の日
  IF last < today - 1日 THEN
    RETURN { gap: true, from: last+1日 }    // 抜けあり → 再開導線
  ELSE RETURN { gap: false }
```

**A6 同期の競合解決(LWW / F-016)**
```
FUNCTION resolveConflict(localRec, serverRec):
  IF serverRec なし THEN RETURN localRec    // 新規
  IF localRec.updated_at >= serverRec.updated_at THEN RETURN localRec  // last-write-wins
  ELSE RETURN serverRec
// deleted=1 も updated_at で勝者を決める(削除の伝播)
```

**A7 記録確定フロー(原子トランザクション + 同期キュー / B-16 §4.2)**
```
FUNCTION confirmRecord(input):
  validate(input)                           // B-16 §4.6
  BEGIN TRANSACTION (IndexedDB)
    rec = upsert(input)                      // 1. 保存(updated_at=now, device_id)
    rec.eval = evaluate(rec, goal/plan)      // 2. ◎○判定(A1/A2)
    daily = buildDailyAchievement(rec.date)  // 3. 日次達成更新(集約 T-011)
    upsert(daily)
  COMMIT                                     // 失敗時ロールバック(R-NF-010)
  enqueueForSync([rec, daily])               // 4. 同期キュー(非同期 / オンライン時 push)
  RETURN rec.eval
```

## 5. 関連トレーサビリティ
- 上流(本書の根拠): R-8(F-002/007/008/009/016)、R-1 4.4(◎○評価ルール)、B-16 §4.2/§4.8、D-6(状態)
- 下流(本書を参照する): D-12 モジュール仕様書、D-15 単体テスト(本 PDL を網羅)、実装(TDD コア)

## 6. 改訂履歴
| 版 | 日付 | 変更者 | 変更内容 |
|---|---|---|---|
| 0.1 | 2026-06-24 | kazu | 初版作成。◎○判定/PFC集計/ストリーク/0の日検知/競合解決(LWW)/記録確定フローを PDL 化。食事◎=カロリー+PFC を全てクリア(ユーザー確定)|

## 7. レビュー状態
- 単体品質チェック: 実施済(2026-06-24)
- 整合性チェック: 実施済(2026-06-24 / `check.py` 緑)
- TBD / 残課題:
  - ✅ 解決(2026-06-24): 食事◎ = カロリー + PFC(P 目標以上 / F・C 目標以内)を全てクリア。ユーザー確定
  - ストリークの「当日未記録だが日中」の扱い(その日はまだ中断としない)→ 実装で当日除外ロジックを確定
- 承認: 承認(kazu、2026-06-24)
