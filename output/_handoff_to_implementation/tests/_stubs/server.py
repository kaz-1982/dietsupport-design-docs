"""サーバー(FastAPI / D-13 A-001〜A-005)のロジック契約スタブ。

Phase 4 で本実装(認証・ハッシュ照合・レート制限・LWW・account スコープ・since フィルタ)に
置き換えて Green 化する。現状は全メソッドが NotImplementedError を送出するため、
pytest のすべてのテストは Red(失敗 / エラー)になる。

例外は HTTP ステータスとやさしい文言(D-14)へ対応付ける契約:
  AuthError -> 401(AUT-001) / RateLimitError -> 429(AUT-002) / ConflictError -> 409(AUT-004)
  ScopeError -> account スコープ外アクセス拒否(R-NF-017)
"""


class AuthError(Exception):
    """401 相当(AUT-001: メール/パスワード不正)"""


class RateLimitError(Exception):
    """429 相当(AUT-002: ログイン試行過多)"""


class ConflictError(Exception):
    """409 相当(AUT-004: email 既存)"""


class ScopeError(Exception):
    """account スコープ外のレコード改変拒否(R-NF-017)"""


def _ni(name: str):
    raise NotImplementedError(f"{name} — implement in Phase 4 to make this test pass")


class ServerApi:
    """A-001〜A-005 のロジック契約。実装は FastAPI ルートに対応付ける。

    A-001 signup(email, password)   -> {"token","account_id"}  / ConflictError(409)
    A-002 login(email, password)    -> {"token","account_id"}  / AuthError(401) / RateLimitError(429)
    A-003 logout(token)             -> None(204)               / AuthError(401)
    A-004 pull(account_id, since)   -> {"server_time","tables"}(updated_at>since, account スコープ)
    A-005 push(account_id, changes) -> {"applied","conflicts","server_time"}(LWW・削除伝播・冪等・スコープ)
    """

    def signup(self, email, password):
        _ni("ServerApi.signup")

    def login(self, email, password):
        _ni("ServerApi.login")

    def logout(self, token):
        _ni("ServerApi.logout")

    def pull(self, account_id, since):
        _ni("ServerApi.pull")

    def push(self, account_id, changes):
        _ni("ServerApi.push")
