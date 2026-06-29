// Application 層(ユースケース・サービス・UI コントローラ)の契約スタブ(D-2 / D-12 / B-8)。
// 例外クラスは契約の一部(実装も同名を使う)。メソッド本体は未実装で Phase 4 で実装する。
import { notImplemented } from './notimpl';
import type { Eval, MealItem, Goal } from './domain';

// --- 例外(D-14 のコードに対応) ---
export class ValidationError extends Error { constructor(m = 'ValidationError') { super(m); this.name = 'ValidationError'; } }   // VAL-*
export class PersistenceError extends Error { constructor(m = 'PersistenceError') { super(m); this.name = 'PersistenceError'; } } // PER-001
export class NetworkError extends Error { constructor(m = 'NetworkError') { super(m); this.name = 'NetworkError'; } }             // SYN-001/002
export class AuthError extends Error { constructor(m = 'AuthError') { super(m); this.name = 'AuthError'; } }                     // AUT-001(401)
export class RateLimitError extends Error { constructor(m = 'RateLimitError') { super(m); this.name = 'RateLimitError'; } }       // AUT-002(429)
export class ConflictError extends Error { constructor(m = 'ConflictError') { super(m); this.name = 'ConflictError'; } }         // AUT-004(409)

// --- 記録確定ユースケース(D-7 A7: 検証→原子Tx{保存・評価・日次達成}→同期キュー) ---
export class RecordMealUseCase {
  constructor(private repo: any, private syncQueue: any) {}
  async execute(_input: any): Promise<any> { return notImplemented('RecordMealUseCase.execute'); }
}
export class RecordWeightUseCase {
  constructor(private repo: any, private syncQueue?: any) {}
  async execute(_input: any): Promise<any> { return notImplemented('RecordWeightUseCase.execute'); }
}
export class RecordWorkoutUseCase {
  constructor(private repo: any, private syncQueue?: any) {}
  async execute(_input: any): Promise<any> { return notImplemented('RecordWorkoutUseCase.execute'); }
}

// --- 同期 / 認証(D-12 / D-13) ---
export class SyncService {
  constructor(private repo: any, private api: any) {}
  async sync(_lastSyncedAt: string): Promise<any> { return notImplemented('SyncService.sync'); }
}
export class AuthService {
  constructor(private api: any) {}
  async login(_email: string, _pw: string): Promise<any> { return notImplemented('AuthService.login'); }
  async signup(_email: string, _pw: string): Promise<any> { return notImplemented('AuthService.signup'); }
  async logout(): Promise<void> { return notImplemented('AuthService.logout'); }
}

// --- ドメインサービス・横断サービス ---
export class DailyAchievementService {
  build(_weight: any, _meals: any, _workouts: any, _goal: any): any { return notImplemented('DailyAchievementService.build'); }
}
export class MasterService {
  constructor(private repo: any) {}
  async addFixedMenu(_menu: any): Promise<any> { return notImplemented('MasterService.addFixedMenu'); }
  async listFixedMenusForMeal(_mealType: string): Promise<any[]> { return notImplemented('MasterService.listFixedMenusForMeal'); }
}
export class BackupService {
  constructor(private repo: any) {}
  async export(): Promise<string> { return notImplemented('BackupService.export'); }
  async import(_json: string): Promise<void> { return notImplemented('BackupService.import'); }
}
export class NotificationScheduler {
  schedule(_setting: any, _onFire: () => void): void { return notImplemented('NotificationScheduler.schedule'); }
}
export class DashboardService {
  constructor(private repo: any) {}
  async build(_range: string): Promise<any> { return notImplemented('DashboardService.build'); }
}
export class CalendarService {
  constructor(private repo: any) {}
  async build(_month: string): Promise<any> { return notImplemented('CalendarService.build'); }
}
export function buildItemsFromHistory(_history: any): MealItem[] { return notImplemented('buildItemsFromHistory'); }

// --- UI コントローラ(プレゼンタ契約 / React コンポーネントが委譲する。DOM 非依存で単体化) ---
export class MealFormController {
  previewEval(_items: MealItem[], _goal: Goal | null): Eval { return notImplemented('MealFormController.previewEval'); }
  validateManualEntry(_entry: any): { ok: boolean; message?: string } { return notImplemented('MealFormController.validateManualEntry'); }
}
export class LoginFormController {
  constructor(private auth?: any) {}
  validateEmail(_email: string): { ok: boolean; message?: string } { return notImplemented('LoginFormController.validateEmail'); }
  async submitLogin(_email: string, _pw: string): Promise<{ ok: boolean; message?: string }> { return notImplemented('LoginFormController.submitLogin'); }
}
