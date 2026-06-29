---
doc_id: D-10
doc_name: DDL
phase: 詳細設計
required_when: 必須(データを扱うシステム)
depends_on: [D-9]
mode: WF
---

# {{案件名}} - DDL(D-10)

## 1. 目的
D-9 テーブル定義・インデックス設計を、実際に DB へ適用する DDL(CREATE 文等)として定義する。実装・マイグレーションの入力とする。

## 2. 適用範囲・スコープ
- 含むもの: CREATE TABLE / CREATE INDEX / 制約(ALTER TABLE 等)/ 必要に応じて CREATE VIEW・TRIGGER
- 含まないもの: マイグレーション運用手順(実装/運用で扱う)、サンプルデータ

## 3. 前提・依存
- 参照ドキュメント: [D-9 テーブル定義書・インデックス設計書]({{path}})、[D-8 物理データモデル]({{path}})
- 対象 DB: {{SQLite / PostgreSQL 等}}・バージョン
- 採番済ID: テーブル T-*

## 4. 本文

### 4.1 CREATE TABLE
(各テーブルの CREATE 文。カラム・型・制約・PK)

### 4.2 CREATE INDEX
(インデックス作成文)

### 4.3 制約・外部キー(ALTER TABLE)
(FK・追加制約。DB がインライン対応なら CREATE 内でも可)

### 4.4 VIEW・TRIGGER(必要に応じて)
(集約ビュー・トリガー。不要なら「該当なし」)

## 5. 関連トレーサビリティ
- 上流(本書の根拠): D-9 テーブル定義書、D-8 物理データモデル
- 下流(本書を参照する): 実装(マイグレーション)、D-15 単体テスト(DB アクセス)

## 6. 改訂履歴
| 版 | 日付 | 変更者 | 変更内容 |
|---|---|---|---|
| 0.1 | YYYY-MM-DD | | 初版作成 |

## 7. レビュー状態
- 単体品質チェック: 未 / 実施済(YYYY-MM-DD)
- 整合性チェック: 未 / 実施済(YYYY-MM-DD)
- TBD / 残課題:
  - (なし、または箇条書き)
- 承認: 未 / 承認(承認者、日付)

---

### 補足: 記入例(参考)

> ```sql
> CREATE TABLE t_order (
>   order_id     VARCHAR(20)   NOT NULL,
>   customer_id  VARCHAR(10)   NOT NULL,
>   total_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
>   PRIMARY KEY (order_id),
>   FOREIGN KEY (customer_id) REFERENCES t_customer(customer_id)
> );
> CREATE INDEX idx_customer_date ON t_order (customer_id, order_date);
> ```
