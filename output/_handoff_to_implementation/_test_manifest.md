# テストマニフェスト(UT/AT ↔ テストファイル ↔ 要件/設計)

> Phase 3.5 ゲート2 成果物。`output/05_詳細設計/D-15`(UT-*)/ `TS-1`(AT-*)に1対1対応する Red テストコードの対応表。
> **テスト名に ID を埋め込み**(Vitest: `it('UT-001 …')` / pytest: `def test_UT_051_…`)、ID とコードを機械的に対応させている(規約 `harness/templates/_test_code_convention.md` §4)。

## Red 実行結果(2026-06-24)
- **Vitest**(Domain/Application/UI): 16ファイル / **66 tests = 66 failed**(passed 0)。
- **pytest**(サーバー API): 2ディレクトリ / **19 tests = 19 failed**(passed 0)。
- **合計 85 tests = 85 failed(Red)**。UT-001〜063(63)+ AT-001〜022(22)。全件が未実装スタブ(`NOT_IMPLEMENTED` / `NotImplementedError`)で失敗 = 正しい Red。

## 実行方法
- 単体/受け入れ(TS): `cd tests && npm install && npx vitest run`
- サーバー/受け入れ(Py): `cd tests && python3 -m pytest`

## 単体テスト(D-15 / UT-*)

### Vitest(`tests/unit/`)
| テストID | テストファイル | 対応要件/設計 | 種別 | Red |
|---|---|---|---|---|
| UT-001〜008 | unit/evaluation_meal.test.ts | F-007 / D-7 A1 / D-12 evaluateMeal | 単体 | ✅ |
| UT-009〜014 | unit/evaluation_workout_weight.test.ts | F-007 / D-7 A2 | 単体 | ✅ |
| UT-015〜018 | unit/aggregate.test.ts | F-002 / D-7 A3 | 単体 | ✅ |
| UT-019〜024 | unit/streak.test.ts | F-008 / D-7 A4 | 単体 | ✅ |
| UT-025〜028 | unit/resume.test.ts | F-009 / D-7 A5 | 単体 | ✅ |
| UT-029〜034 | unit/conflict.test.ts | F-016 / D-7 A6(LWW) | 単体 | ✅ |
| UT-035〜037 | unit/record_usecase.test.ts | F-002/007 / D-7 A7(原子Tx) | 単体 | ✅ |
| UT-038〜041 | unit/sync_client.test.ts | F-016 / D-4(同期) | 単体 | ✅ |
| UT-042〜046 | unit/auth_client.test.ts | F-017 / D-12 AuthService | 単体 | ✅ |
| UT-047〜048 | unit/ui_meal.test.ts | F-002/007 / B-8 S-002 | 単体(UI) | ✅ |
| UT-049〜050 | unit/ui_login.test.ts | F-017 / B-8 S-009 | 単体(UI) | ✅ |

### pytest(`tests/unit/server/`)
| テストID | テストファイル | 対応要件/設計 | 種別 | Red |
|---|---|---|---|---|
| UT-051〜055, UT-063 | unit/server/test_auth_api.py | F-017 / D-13 A-001/A-002/A-003 | API単体 | ✅ |
| UT-056〜062 | unit/server/test_sync_api.py | F-016 / D-13 A-004/A-005(LWW・冪等・scope) | API単体 | ✅ |

## 受け入れテスト(TS-1 / AT-*)

### Vitest(`tests/acceptance/`)
| テストID | テストファイル | 対応AC(UC/F) | 種別 | Red |
|---|---|---|---|---|
| AT-001〜004 | acceptance/meal_record.at.test.ts | UC-02 / F-002・F-007 | 受け入れ | ✅ |
| AT-005〜007 | acceptance/weight_workout.at.test.ts | UC-01・UC-03 / F-001・F-003・F-007 | 受け入れ | ✅ |
| AT-008〜011 | acceptance/streak_resume_today.at.test.ts | UC-07・UC-11・UC-06 / F-008・F-009・F-012・F-006 | 受け入れ | ✅ |
| AT-012,013,021,022 | acceptance/master_backup_viz.at.test.ts | UC-04・UC-12・UC-08・UC-09 / F-004・F-015・F-010・F-011 | 受け入れ | ✅ |
| AT-014 | acceptance/notify.at.test.ts | UC-10 / F-014 | 受け入れ | ✅ |

### pytest(`tests/acceptance/`)
| テストID | テストファイル | 対応AC(UC/F) | 種別 | Red |
|---|---|---|---|---|
| AT-015〜017 | acceptance/test_acceptance_auth.py | UC-14 / F-017 | 受け入れ | ✅ |
| AT-018〜020 | acceptance/test_acceptance_sync.py | UC-13 / F-016 | 受け入れ | ✅ |

## スタブ(Phase 4 で本実装に置換)
| スタブ | 対応 | 置換方針 |
|---|---|---|
| `tests/_stubs/domain.ts` | D-2/D-7/D-12 の Domain コア | 純粋関数(evaluate*/aggregate/calcStreak/detectGap/resolveConflict)を実装 |
| `tests/_stubs/application.ts` | ユースケース・サービス・UIコントローラ・例外 | 記録確定(原子Tx)・同期・認証・各サービス・コントローラを実装。例外クラスは同名を踏襲 |
| `tests/_stubs/server.py` | D-13 A-001〜005 サーバーロジック | FastAPI ルートに対応付け(認証・LWW・scope・since)。例外→HTTP ステータス対応 |

## 補足: 受け入れテストの粒度
- 本パッケージの受け入れテスト(AT-*)は、**ユースケース/ドメイン/サーバー契約を通して AC の結果**(◎○・合計値・収束・トークン発行等)を検証する Red-confirmable な形で実装している(実装が無くても Red を機械確認できる)。
- Phase 4 では、同じ `AT-*` ID をシナリオ名に用いた **Playwright E2E**(profile §5)を UI 上に追加して二重化してよい(マルチデバイス AT-018〜020 は2ブラウザコンテキスト/httpx、通知 AT-014 はフェイクタイマー)。本マニフェストの AT-* がその対応キーになる。
