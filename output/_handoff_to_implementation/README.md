# 実装(Phase 4)引き渡しパッケージ — DietSupport

このディレクトリは、ハーネス (Phase 3.5) から **実装(Phase 4・別リポジトリの ClaudeCode)** への引き渡しパッケージです。テスト戦略 = TDD のため、**設計から先に作った Red テストコード**を同梱しています。実装側はこのテストを **Green にする形で**アプリケーションコードを書きます。

全体フロー: [../../WORKFLOW.md](../../WORKFLOW.md) §7.5 / §8 ・ 規約: [../../harness/templates/_test_code_convention.md](../../harness/templates/_test_code_convention.md)

> ゲート1(テスト仕様 D-15/TS-1)・ゲート2(本 Red コード)のユーザー承認を経たものだけがここに置かれます。

---

## 構成(生成済み)

```
_handoff_to_implementation/
├── README.md              ← このファイル
├── _test_manifest.md      ← UT/AT ↔ テストファイル ↔ 要件/設計 の対応表(Red 結果つき)
└── tests/
    ├── package.json         ← Vitest 実行用(devDependency: vitest)
    ├── vitest.config.ts
    ├── pytest.ini / conftest.py
    ├── _stubs/              ← ★ 未実装の契約スタブ(Phase 4 で本実装に置換)
    │   ├── domain.ts          Domain コア(evaluate*/aggregate/calcStreak/detectGap/resolveConflict)
    │   ├── application.ts      ユースケース・同期/認証サービス・UIコントローラ・例外
    │   ├── notimpl.ts          NOT_IMPLEMENTED ヘルパ(Red の発生源)
    │   └── server.py           サーバー API(D-13 A-001〜005)のロジック契約
    ├── unit/                ← D-15 由来(UT-001〜063)。Vitest(*.test.ts)+ pytest(server/*.py)
    └── acceptance/          ← TS-1 由来(AT-001〜022)。Vitest(*.at.test.ts)+ pytest(test_acceptance_*.py)
```

## 技術スタック(profile §5 準拠)
- **Domain / Application / UI**: TypeScript + **Vitest**(`tests/unit`, `tests/acceptance` の `*.test.ts`)
- **サーバー API**: Python + **pytest**(`tests/unit/server`, `tests/acceptance/test_acceptance_*.py`)
- E2E(将来): Playwright(本パッケージの AT-* をシナリオ名に流用して UI 上に二重化してよい)

---

## Red の確認(出発点 / 2026-06-24 実施済み)

全 **85 テスト(UT-001〜063 + AT-001〜022)が Red(失敗)** であることを確認済み:
- Vitest: **66 failed**(passed 0) / pytest: **19 failed**(passed 0)
- 失敗理由はすべて未実装スタブ(`NOT_IMPLEMENTED` / `NotImplementedError`)= 正しい Red(構文エラーや skip ではない)。

再実行:
```bash
cd tests
npm install && npx vitest run     # TS(Domain/Application/UI/受け入れ)
python3 -m pytest                 # Python(サーバー API/受け入れ)
```

---

## 実装リポジトリ側でやること(Green 化)

1. `tests/` をプロジェクトのテストディレクトリに取り込む(スタックは上記/`_test_manifest.md` と一致させる)。
2. まず全テストが **Red** であることを確認(出発点)。
3. **`_stubs/` の各 SUT を本実装に置き換える**(または `_stubs` への import を実コードに張り替える)。`_test_manifest.md`「スタブ」表が置換対象と方針。
   - `domain.ts` の純粋関数 → D-7 PDL(A1〜A6)どおりに実装
   - `application.ts` の `RecordMealUseCase.execute` 等 → D-7 A7(原子Tx + 同期キュー)、`SyncService`/`AuthService` → D-4/D-13
   - `server.py` の `ServerApi` → FastAPI ルート(A-001〜005)。例外は HTTP ステータス(401/429/409)へ対応(D-13/D-14)
4. テストを **Green にする最小実装**を書く → 全 Green を確認 → リファクタ(Red を出さない範囲)。

**重要**: テストを後から都合よく書き換えないこと。テスト自体の誤り・仕様変更があれば、ハーネスに戻って **D-15 / TS-1 を改訂し、ゲートを再通過**させてから反映する。

---

## あわせて参照する設計ドキュメント(実装の入力)

- `output/02_要件定義/`(R-1/R-5/R-6/R-8/R-9)
- `output/03_基本設計/`(B-1/B-2/B-3/B-6/B-12/B-16/B-17/B-19)
- `output/04_画面設計_from_ClaudeDesign/`(B-7, B-8 / S-001〜S-009)
- `output/05_詳細設計/`(D-2/4/6/7/8/9/10/12/13/14 + **D-15 単体テスト仕様 / TS-1 受け入れテスト仕様**)
- `output/横断/`(R-13 用語集)、`output/_id_registry.md`(ID 台帳 / UT-*・AT-* を含む)

---

## トレーサビリティ

`_test_manifest.md` で「テストID(UT-*/AT-*)↔ テストファイル ↔ 要件/設計」を追跡できます。要件 ⇄ テストの対応は **R-14 RTM を省略**しているため、**D-15 §5 / TS-1 §5 のトレーサビリティ欄**で代替記録しています(機能 F-001〜017 すべてにテストを割当済)。
