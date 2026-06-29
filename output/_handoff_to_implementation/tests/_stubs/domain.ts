// Domain 層 TDD コアの「契約スタブ」(D-2 / D-7 / D-12)。
// 型は実装の入出力契約。関数本体は未実装(notImplemented)で、Phase 4 で実装する。
import { notImplemented } from './notimpl';

export type Eval = '◎' | '○' | 'なし';
export interface Goal { kcal: number; p: number; f: number; c: number; }
export interface MealItem { kcal: number; p: number; f: number; c: number; qty: number; deleted?: boolean; }
export interface PfcTotal { kcal: number; p: number; f: number; c: number; }
export interface DayAchievement { date: string; achievement: Eval; }
export interface SyncRecord { id: string; updatedAt: string; deleted?: boolean; deviceId?: string; [k: string]: unknown; }
export interface GapInfo { gap: boolean; from?: string; }

// F-002 / D-7 A3: 明細(スナップショット値 × qty)を合算。deleted は除外。
export function aggregate(_items: MealItem[]): PfcTotal { return notImplemented('aggregate'); }

// F-007 / D-7 A1: 空→なし / goal 未設定→○ / カロリー以内 ∧ P≥ ∧ F≤ ∧ C≤ →◎ / それ以外→○
export function evaluateMeal(_items: MealItem[], _goal: Goal | null): Eval { return notImplemented('evaluateMeal'); }

// F-007 / D-7 A2: 予定日に記録なし→なし / 休む→○ / 予定どおり→◎ / それ以外→○
export function evaluateWorkout(_record: any, _plan: any): Eval { return notImplemented('evaluateWorkout'); }

// F-007 / D-7 A2: 測定あり→◎ / なし→なし
export function evaluateWeight(_record: any): Eval { return notImplemented('evaluateWeight'); }

// F-008 / D-7 A4: today から遡り achievement≠なし の連続日数。当日未記録は中断扱いにしない。
export function calcStreak(_daily: DayAchievement[], _today: string): number { return notImplemented('calcStreak'); }

// F-008: 履歴中の最長連続記録。
export function maxStreak(_daily: DayAchievement[]): number { return notImplemented('maxStreak'); }

// F-009 / D-7 A5: 直近記録日 last。last < today-1 なら gap:true, from:last+1。履歴なしは gap:false。
export function detectGap(_daily: DayAchievement[], _today: string): GapInfo { return notImplemented('detectGap'); }

// F-016 / D-7 A6: server なし→local / local.updatedAt ≥ server.updatedAt→local / else→server(LWW・削除も同様)。
export function resolveConflict(_local: SyncRecord, _server: SyncRecord | null): SyncRecord { return notImplemented('resolveConflict'); }
