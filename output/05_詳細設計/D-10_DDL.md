---
doc_id: D-10
doc_name: DDL
phase: 詳細設計
required_when: 必須(データを扱うシステム)
depends_on: [D-9]
mode: WF
---

# ダイエットサポートアプリ - DDL(D-10)

## 1. 目的
D-9 テーブル定義・インデックス設計を、サーバー側 **SQLite** に適用する DDL(CREATE 文)として定義する。実装(マイグレーション)の入力とする。クライアント IndexedDB は本 DDL と同論理構造のオブジェクトストア + インデックスで構成する。

## 2. 適用範囲・スコープ
- 含むもの: CREATE TABLE(T-001〜T-012)、CREATE INDEX(同期差分・業務)、FK・制約(SQLite インライン)。
- 含まないもの: マイグレーション運用手順、サンプルデータ、IndexedDB の生成コード(実装で D-9 に従い生成)。

## 3. 前提・依存
- 参照ドキュメント: [D-9 テーブル定義書・インデックス設計書](D-9_テーブル定義書_インデックス設計書.md)、[D-8 物理データモデル](D-8_物理データモデル.md)
- 対象 DB: **SQLite 3**(`PRAGMA foreign_keys = ON;` を前提)。日付・時刻は TEXT(ISO8601)。
- 採番済ID: テーブル T-001〜T-012

## 4. 本文

> **逆同期 0.2 — 本節(§4.1〜4.4)の位置づけ(両方併記)**: 以下の業務テーブル DDL は **論理スキーマ(クライアント IndexedDB のオブジェクトストア + ドメイン検証が体現する契約)** として維持する。**実サーバーはこの per-table DDL を適用しておらず、§4.5 の汎用同期ストア(2テーブル)で永続化**している。サーバー実 DDL は §4.5 を参照。

### 4.1 CREATE TABLE(論理スキーマ / クライアント契約)
作成順は FK 依存に従い `t_account` を先頭、次にマスタ、トランザクション、集約の順。

```sql
PRAGMA foreign_keys = ON;

-- T-012 アカウント(同期対象外・FK 参照先)
CREATE TABLE t_account (
  id            TEXT NOT NULL,
  email         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE (email)
);

-- T-004 固定メニュー(マスタ)
CREATE TABLE t_fixed_menu (
  id         TEXT NOT NULL,
  account_id TEXT NOT NULL,
  name       TEXT NOT NULL,
  meal_type  TEXT,
  kcal       INTEGER NOT NULL,
  p          INTEGER NOT NULL,
  f          INTEGER NOT NULL,
  c          INTEGER NOT NULL,
  recipe     TEXT,
  updated_at TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  deleted    INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, name)
);

-- T-005 外食・コンビニ品(マスタ)
CREATE TABLE t_eating_out_item (
  id         TEXT NOT NULL,
  account_id TEXT NOT NULL,
  name       TEXT NOT NULL,
  kcal       INTEGER NOT NULL,
  p          INTEGER NOT NULL,
  f          INTEGER NOT NULL,
  c          INTEGER NOT NULL,
  category   TEXT,
  updated_at TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  deleted    INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, name)
);

-- T-007 筋トレ種目(マスタ)
CREATE TABLE t_exercise (
  id         TEXT NOT NULL,
  account_id TEXT NOT NULL,
  name       TEXT NOT NULL,
  part       TEXT,
  updated_at TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  deleted    INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, name)
);

-- T-008 筋トレ予定(マスタ)
CREATE TABLE t_workout_plan (
  id          TEXT NOT NULL,
  account_id  TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  plan        TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  device_id   TEXT NOT NULL,
  deleted     INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  FOREIGN KEY (exercise_id) REFERENCES t_exercise(id),
  UNIQUE (account_id, exercise_id)
);

-- T-009 目標(単一レコード)
CREATE TABLE t_goal (
  id           TEXT NOT NULL,
  account_id   TEXT NOT NULL,
  kcal_goal    INTEGER NOT NULL,
  p_goal       INTEGER NOT NULL,
  f_goal       INTEGER NOT NULL,
  c_goal       INTEGER NOT NULL,
  weight_goal  REAL,
  applied_from TEXT,
  updated_at   TEXT NOT NULL,
  device_id    TEXT NOT NULL,
  deleted      INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id)
);

-- T-010 通知設定
CREATE TABLE t_notification_setting (
  id          TEXT NOT NULL,
  account_id  TEXT NOT NULL,
  type        TEXT NOT NULL,
  notify_time TEXT,
  enabled     INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  updated_at  TEXT NOT NULL,
  device_id   TEXT NOT NULL,
  deleted     INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, type)
);

-- T-001 体重記録(トランザクション)
CREATE TABLE t_weight_record (
  id         TEXT NOT NULL,
  account_id TEXT NOT NULL,
  date       TEXT NOT NULL,
  weight     REAL NOT NULL CHECK (weight > 0 AND weight <= 500),
  eval       TEXT,
  updated_at TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  deleted    INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, date)
);

-- T-002 食事記録(トランザクション)
CREATE TABLE t_meal_record (
  id         TEXT NOT NULL,
  account_id TEXT NOT NULL,
  date       TEXT NOT NULL,
  meal_type  TEXT NOT NULL CHECK (meal_type IN ('morning','noon','night','snack')),  -- 逆同期0.2: 間食 snack 追加
  eval       TEXT,
  kcal_total INTEGER NOT NULL DEFAULT 0,
  p_total    INTEGER NOT NULL DEFAULT 0,
  f_total    INTEGER NOT NULL DEFAULT 0,
  c_total    INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  device_id  TEXT NOT NULL,
  deleted    INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, date, meal_type)
);

-- T-003 食事記録明細
CREATE TABLE t_meal_item (
  id             TEXT NOT NULL,
  account_id     TEXT NOT NULL,
  meal_record_id TEXT NOT NULL,
  item_type      TEXT NOT NULL CHECK (item_type IN ('fixed','eating_out','manual')),
  fixed_menu_id  TEXT,
  eating_out_id  TEXT,
  name           TEXT,
  qty            REAL NOT NULL DEFAULT 1,
  kcal           INTEGER NOT NULL,
  p              INTEGER NOT NULL,
  f              INTEGER NOT NULL,
  c              INTEGER NOT NULL,
  updated_at     TEXT NOT NULL,
  device_id      TEXT NOT NULL,
  deleted        INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  FOREIGN KEY (meal_record_id) REFERENCES t_meal_record(id),
  FOREIGN KEY (fixed_menu_id) REFERENCES t_fixed_menu(id),
  FOREIGN KEY (eating_out_id) REFERENCES t_eating_out_item(id)
);

-- T-006 筋トレ記録(トランザクション)
CREATE TABLE t_workout_record (
  id          TEXT NOT NULL,
  account_id  TEXT NOT NULL,
  date        TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  reps        INTEGER,
  weight      TEXT,
  sets        INTEGER CHECK (sets IS NULL OR sets >= 1),
  eval        TEXT,
  updated_at  TEXT NOT NULL,
  device_id   TEXT NOT NULL,
  deleted     INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  FOREIGN KEY (exercise_id) REFERENCES t_exercise(id),
  UNIQUE (account_id, date, exercise_id)
);

-- T-011 日次達成(集約)
CREATE TABLE t_daily_achievement (
  id           TEXT NOT NULL,
  account_id   TEXT NOT NULL,
  date         TEXT NOT NULL,
  meal_eval    TEXT,
  workout_eval TEXT,
  weight_eval  TEXT,
  all_achieved INTEGER NOT NULL DEFAULT 0 CHECK (all_achieved IN (0,1)),
  updated_at   TEXT NOT NULL,
  device_id    TEXT NOT NULL,
  deleted      INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0,1)),
  PRIMARY KEY (id),
  FOREIGN KEY (account_id) REFERENCES t_account(id),
  UNIQUE (account_id, date)
);
```

### 4.2 CREATE INDEX
```sql
-- 同期の差分取得(F-016 / 全業務テーブル)
CREATE INDEX idx_sync_weight   ON t_weight_record       (account_id, updated_at);
CREATE INDEX idx_sync_meal     ON t_meal_record         (account_id, updated_at);
CREATE INDEX idx_sync_item     ON t_meal_item           (account_id, updated_at);
CREATE INDEX idx_sync_fmenu    ON t_fixed_menu          (account_id, updated_at);
CREATE INDEX idx_sync_eout     ON t_eating_out_item     (account_id, updated_at);
CREATE INDEX idx_sync_workout  ON t_workout_record      (account_id, updated_at);
CREATE INDEX idx_sync_exercise ON t_exercise            (account_id, updated_at);
CREATE INDEX idx_sync_plan     ON t_workout_plan        (account_id, updated_at);
CREATE INDEX idx_sync_goal     ON t_goal                (account_id, updated_at);
CREATE INDEX idx_sync_notif    ON t_notification_setting(account_id, updated_at);
CREATE INDEX idx_sync_daily    ON t_daily_achievement   (account_id, updated_at);

-- 明細の親引き
CREATE INDEX idx_meal_item_fk  ON t_meal_item (meal_record_id);
```
> 業務一意キー(UNIQUE)・PK は §4.1 のテーブル定義内で作成済(SQLite は UNIQUE 制約に自動でインデックスを張る)。

### 4.3 制約・外部キー
- FK は各 CREATE TABLE 内にインライン定義(SQLite は `ALTER TABLE ADD CONSTRAINT` を持たないため)。`PRAGMA foreign_keys = ON;` で有効化。
- 論理削除(`deleted`)を採用するため、FK の `ON DELETE` はアプリ側の同期で制御(物理 CASCADE は使わない)。

### 4.4 VIEW・TRIGGER
- **該当なし**。日次達成(T-011)の集約はアプリ層の記録確定トランザクション(B-16 §4.2)で更新し、DB トリガーは用いない(ロジックを Domain 層に集約し TDD で守る方針 / B-2)。

### 4.5 実サーバー DDL(汎用同期ストア / 逆同期 0.2)

実サーバー(FastAPI/SQLite)が実際に作成するテーブルは **2本のみ**。業務テーブルは物理化せず、`sync_record` に論理テーブル名 `tbl` + `id` 単位で JSON payload として保持する(方式の背景は D-8 §4.7 / D-9 §4.5)。

```sql
-- 認証(§4.1 t_account の実体)
CREATE TABLE account (
  email      TEXT PRIMARY KEY,
  salt       BLOB NOT NULL,
  pw_hash    TEXT NOT NULL,        -- PBKDF2-HMAC-SHA256(100,000回)
  account_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 全業務データの汎用同期ストア(T-001〜T-011 相当を JSON で保持)
CREATE TABLE sync_record (
  account_id TEXT NOT NULL,
  tbl        TEXT NOT NULL,        -- 論理テーブル名(weight_record / meal_record ...)
  id         TEXT NOT NULL,
  updated_at TEXT NOT NULL,        -- LWW 比較キー
  deleted    INTEGER NOT NULL DEFAULT 0,  -- tombstone(論理削除)
  payload    TEXT NOT NULL,        -- レコード全体の JSON
  PRIMARY KEY (account_id, tbl, id)
);
CREATE INDEX idx_sync_scope ON sync_record (account_id, updated_at);
```

- §4.1〜4.3 の業務カラム制約(CHECK/FK/UNIQUE)はサーバーでは強制されず、**クライアントのドメイン検証 + 記録確定トランザクション(D-12)で担保**する。
- §4.2 の業務テーブル別 `idx_sync_*` は論理上の差分キー。サーバー実体ではこの `idx_sync_scope` 1本に集約される。
- 利点: 業務テーブル追加時にサーバーのマイグレーション不要。本番 DB を PostgreSQL 等へ替える場合も対象は 2 テーブルのみ。

## 5. 関連トレーサビリティ
- 上流(本書の根拠): D-9 テーブル定義書、D-8 物理データモデル
- 下流(本書を参照する): 実装(サーバー DB マイグレーション / クライアント IndexedDB 生成)、D-13 API詳細仕様書、D-15 単体テスト(DB アクセス)

## 6. 改訂履歴
| 版 | 日付 | 変更者 | 変更内容 |
|---|---|---|---|
| 0.1 | 2026-06-24 | kazu | 初版作成。SQLite CREATE TABLE(T-001〜012)・同期差分インデックス・FK を定義。論理削除のため物理 CASCADE 不使用、集約はアプリ更新(トリガー不使用) |
| 0.2 | 2026-06-27 | kazu | **実装整合(Phase 5逆同期)**。meal_type CHECK に snack を追加。§4.1 を「論理スキーマ/クライアント契約」と位置づけ、**§4.5 を新設**して実サーバー DDL(`account` + `sync_record` の2テーブル汎用同期ストア)を明記(両方併記) |

## 7. レビュー状態
- 単体品質チェック: 実施済(2026-06-24)
- 整合性チェック: 実施済(2026-06-27 / `check.py` 緑 / 逆同期)
- TBD / 残課題:
  - §4.1 の業務テーブル DDL は論理契約。サーバーで業務制約を強制するなら将来 §4.5 を拡張(現状はクライアント担保)
  - 本番 DB を PostgreSQL にする場合の型差異は移行時に対応(対象は §4.5 の2テーブル)
- 承認: 承認(kazu、2026-06-24) / **逆同期 0.2 反映(2026-06-27)**
