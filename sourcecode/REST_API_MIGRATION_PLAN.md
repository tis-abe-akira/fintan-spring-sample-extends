# Web層のREST API化 実装プラン

## 概要

Thymeleafベースのサーバーサイドレンダリング（SSR）からREST APIへの全面移行を実施します。将来のReact(Next.js)フロントエンド実装に向けた準備です。

## 要件

1. ✅ JWT トークンベース認証に移行
2. ✅ REST API用の二重送信防止機能を実装（Transaction Token Check）
3. ✅ 全コントローラーを一括でREST化
4. ✅ ファイルアップロード・ダウンロードをREST APIとして実装

## アーキテクチャ変更

### Before (現在)
```
Browser → Thymeleaf Templates → @Controller → Service → MyBatis → DB
- セッションベース認証（Spring Security フォーム認証）
- Fintan Keel transaction tokens（セッション保存）
- @SessionAttributes でフォーム状態管理
```

### After (移行後)
```
SPA/Client → REST API (@RestController) → Service → MyBatis → DB
- JWT認証（ステートレス）
- REST用トランザクショントークン（Spring Session抽象化）
- リクエスト/レスポンスDTOベース
```

## 主要な技術決定

### 1. JWT認証
- **ライブラリ**: `io.jsonwebtoken:jjwt` 0.12.x
- **アルゴリズム**: HS256
- **トークン種類**:
  - Access Token: 1時間
  - Refresh Token: 24時間
- **クレーム**: loginId, userId, authorities, expiration

### 2. トランザクショントークン（二重送信防止）
- **保存先**: Spring Session抽象化を使用
  - テスト/開発: Tomcat（デフォルト）
  - 本番: Redis（設定で切り替え）
- **形式**: `{tokenId}.{timestamp}.{signature}` (HMAC署名)
- **ヘッダー**: `X-Transaction-Token`
- **ライフサイクル**:
  1. BEGIN: トークン生成してクライアントへ返却
  2. CHECK: 署名検証 + 使用済みチェック
  3. 成功後にトークンを使用済みマーク

### 3. ファイル操作
- **アップロード**: 直接アップロード（確認ステップなし）
  - シンプルでステートレス
  - 後で2段階方式に変更可能な設計
- **ダウンロード**: 非同期リクエストパターン維持
  - BEGIN → REQUEST → STATUS → FILE の4エンドポイント

## 実装ステップ

### Phase 1: 基盤セットアップ

#### 1.1 依存関係追加 (web/pom.xml)
```xml
<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>

<!-- Spring Session (抽象化) -->
<dependency>
    <groupId>org.springframework.session</groupId>
    <artifactId>spring-session-core</artifactId>
</dependency>
<!-- Redis実装（本番用、オプショナル） -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
    <optional>true</optional>
</dependency>
```

#### 1.2 JWT コンポーネント作成
- `JwtProperties.java` - JWT設定
- `JwtTokenProvider.java` - トークン生成/検証
- `JwtAuthenticationFilter.java` - HTTPヘッダーからJWT抽出、認証設定
- `JwtAuthenticationException.java` - JWT関連例外

#### 1.3 REST トランザクショントークン コンポーネント作成
- `RestTransactionToken.java` - トークンモデル
- `RestTransactionTokenManager.java` - トークン生成/検証/使用済みマーク
- `RestTransactionTokenInterceptor.java` - リクエストインターセプター
- `RestTransactionTokenCheck.java` - アノテーション
- `TransactionTokenStore.java` - Spring Session抽象化インターフェース
- `SessionTransactionTokenStore.java` - Spring Session実装
- `TransactionTokenException.java` - トークン関連例外

### Phase 2: セキュリティ設定

#### 2.1 WebSecurityConfig 更新
**重要な変更点**:
- formLogin() 削除
- CSRF無効化（REST API用）
- CORS有効化
- セッション管理: STATELESS
- JwtAuthenticationFilter追加
- REST API用の認可ルール設定

#### 2.2 認証コントローラー作成
**AuthController** (`/api/auth/*`):
- `POST /api/auth/login` - ログイン、JWT発行
- `POST /api/auth/refresh` - アクセストークン更新
- `POST /api/auth/logout` - ログアウト（オプショナル）

**DTOs**:
- LoginRequest (loginId, userPassword)
- LoginResponse (accessToken, refreshToken, expiresIn, userId, loginId, authorities)
- RefreshTokenRequest, RefreshTokenResponse

#### 2.3 設定ファイル更新 (application.yml)
```yaml
jwt:
  secret: ${JWT_SECRET:your-256-bit-secret}
  access-token-expiration: 3600000  # 1時間
  refresh-token-expiration: 86400000 # 24時間

spring:
  session:
    store-type: none  # デフォルト、本番ではredisに変更
  # Redis設定（本番用）
  # redis:
  #   host: ${REDIS_HOST:localhost}
  #   port: ${REDIS_PORT:6379}

cors:
  allowed-origins:
    - http://localhost:3000  # Next.js開発サーバー
  allowed-methods: [GET, POST, PUT, DELETE]
  allowed-headers: ["*"]
  exposed-headers: [X-Transaction-Token]
  allow-credentials: true
```

### Phase 3: コントローラー移行

新しいパッケージ構成:
```
web/src/main/java/com/example/web/api/
├── auth/
│   ├── controller/
│   ├── request/
│   └── response/
└── project/
    ├── controller/
    ├── request/
    └── response/
```

#### 3.1 ProjectSearchController → REST化
**エンドポイント**:
- `GET /api/projects` - プロジェクト検索（ページネーション付き）
- `GET /api/projects/organizations` - 組織リスト取得

**主な変更**:
- @SessionAttributes削除 → 検索条件をレスポンスに含める
- ProjectSearchRequest/Response DTO作成

#### 3.2 ProjectDetailController → REST化
**エンドポイント**:
- `GET /api/projects/{projectId}` - プロジェクト詳細取得

**主な変更**:
- PathVariable使用
- ProjectDetailResponse DTO作成

#### 3.3 ProjectCreateController → REST化
**エンドポイント**:
- `GET /api/projects/create/begin` - トランザクショントークン発行 + 組織リスト
- `POST /api/projects` - プロジェクト作成

**主な変更**:
- 3ページフロー → 2エンドポイント
- @RestTransactionTokenCheck アノテーション使用
- ProjectCreateRequest/Response DTO作成

#### 3.4 ProjectUpdateController → REST化
**エンドポイント**:
- `GET /api/projects/{projectId}/edit` - 編集用データ取得 + トークン発行
- `PUT /api/projects/{projectId}` - プロジェクト更新

**主な変更**:
- 楽観的ロック（versionNo）維持
- @RestTransactionTokenCheck アノテーション使用
- ProjectUpdateRequest/Response DTO作成

#### 3.5 ProjectUploadController → REST化
**エンドポイント**:
- `GET /api/projects/upload/begin` - トランザクショントークン発行
- `POST /api/projects/upload` - ファイルアップロード

**主な変更**:
- セッションスコープの一時ファイル管理削除
- 直接アップロード方式
- multipart/form-data形式
- バリデーション: ファイルサイズ（512KB制限）維持

#### 3.6 ProjectDownloadController → REST化
**エンドポイント**:
- `GET /api/projects/download/begin` - 初期状態確認 + トークン発行
- `POST /api/projects/download/request` - ダウンロード要求登録
- `GET /api/projects/download/status` - 処理状況確認
- `GET /api/projects/download/file` - ファイルダウンロード

**主な変更**:
- 非同期パターン維持
- カスタムCSVビュー → ResponseEntity<Resource>に変更

### Phase 4: エラーハンドリング

#### 4.1 GlobalExceptionHandler 作成
**処理する例外**:
- BindException - バリデーションエラー
- BusinessException - ビジネスロジックエラー
- JwtAuthenticationException - JWT認証エラー
- TransactionTokenException - トランザクショントークンエラー
- OptimisticLockException - 楽観的ロック例外
- DataNotFoundException - データ未検出

**レスポンス形式** (ApiError):
```json
{
  "faultCode": "FB1999901",
  "messages": ["エラーメッセージ"]
}
```

#### 4.2 既存の@OnRejectError削除
REST APIではGlobalExceptionHandlerに統一

### Phase 5: テスト実装

#### 5.1 JWT認証テスト
- 有効な認証情報でログイン → JWT取得
- JWT付きでprotectedエンドポイントアクセス → 200 OK
- JWT無しでアクセス → 401 Unauthorized
- リフレッシュトークンフロー

#### 5.2 トランザクショントークンテスト
- BEGIN → トークン取得
- トークン付きで操作 → 成功
- 同じトークン再利用 → 400 Bad Request
- トークン無しで操作 → 400 Bad Request

#### 5.3 各コントローラーの統合テスト
- 認証
- 認可（PROJECT_MANAGER権限チェック）
- バリデーション
- ビジネスロジック

### Phase 6: クリーンアップ

#### 6.1 削除対象ファイル
**コントローラー**:
- `web/project/controller/*` (7ファイル)
- `web/security/controller/SecurityLoginController.java`
- `web/top/controller/TopController.java`

**フォーム**:
- `web/project/form/*` (6ファイル)

**テンプレート**:
- `web/src/main/resources/templates/**/*` (全Thymeleafテンプレート)

**旧トランザクショントークン設定**:
- `web/common/token/transaction/TransactionTokenConfiguration.java`
- Fintan Keel dependency削除

**不要な設定**:
- CommonControllerAdvice（StringTrimmerEditor）
- ExceptionHandlingInterceptor（@OnRejectError用）

## 重要ファイル一覧

### 新規作成（約60ファイル）

**設定 (7)**:
1. web/pom.xml ✏️
2. web/src/main/resources/application.yml ✏️
3. web/.../common/security/WebSecurityConfig.java ✏️
4. web/.../common/configuration/CorsConfig.java ➕
5. web/.../common/configuration/RestTransactionTokenConfig.java ➕
6. web/.../common/configuration/SessionConfig.java ➕
7. web/.../resources/properties/token/RestTransactionToken.properties ➕

**JWT (4)**:
8. web/.../common/jwt/JwtProperties.java ➕
9. web/.../common/jwt/JwtTokenProvider.java ➕
10. web/.../common/jwt/JwtAuthenticationFilter.java ➕
11. web/.../common/jwt/JwtAuthenticationException.java ➕

**トランザクショントークン (7)**:
12. web/.../common/token/rest/RestTransactionToken.java ➕
13. web/.../common/token/rest/RestTransactionTokenManager.java ➕
14. web/.../common/token/rest/RestTransactionTokenInterceptor.java ➕
15. web/.../common/token/rest/RestTransactionTokenCheck.java ➕
16. web/.../common/token/rest/TransactionTokenException.java ➕
17. web/.../common/token/rest/TransactionTokenStore.java ➕
18. web/.../common/token/rest/SessionTransactionTokenStore.java ➕

**コントローラー (7)**:
19. web/.../api/auth/controller/AuthController.java ➕
20. web/.../api/project/controller/ProjectSearchController.java ➕
21. web/.../api/project/controller/ProjectDetailController.java ➕
22. web/.../api/project/controller/ProjectCreateController.java ➕
23. web/.../api/project/controller/ProjectUpdateController.java ➕
24. web/.../api/project/controller/ProjectUploadController.java ➕
25. web/.../api/project/controller/ProjectDownloadController.java ➕

**Request DTOs (約10)**:
26-35. LoginRequest, RefreshTokenRequest, ProjectSearchRequest, ProjectCreateRequest, ProjectUpdateRequest など

**Response DTOs (約15)**:
36-50. LoginResponse, RefreshTokenResponse, ProjectSearchResponse, ProjectDetailResponse など

**エラーハンドリング (2)**:
51. web/.../api/common/GlobalExceptionHandler.java ➕
52. web/.../api/common/error/ApiError.java ➕

**テスト (約10)**:
53-62. AuthControllerTest, JwtAuthenticationIntegrationTest, RestTransactionTokenIntegrationTest など

### 既存サービス層
**変更不要** - そのまま利用:
- ProjectSearchService
- ProjectCreateService
- ProjectUpdateService
- ProjectDetailService
- ProjectDownloadService
- SecurityLoginService（AuthControllerから利用）

### 既存DTO
**変更不要** - サービス層とのやり取りに利用:
- com.example.web.project.dto.* (search/detail/create/update 配下)

## 実装の優先順位

### フェーズ1（必須・基盤）
1. JWT認証基盤（JwtTokenProvider, Filter, Properties）
2. WebSecurityConfig更新
3. AuthController（ログイン/リフレッシュ）
4. GlobalExceptionHandler

### フェーズ2（基本CRUD）
5. REST トランザクショントークン基盤
6. ProjectSearchController（参照のみ、トークン不要）
7. ProjectDetailController（参照のみ、トークン不要）

### フェーズ3（更新系）
8. ProjectCreateController（トークン必須）
9. ProjectUpdateController（トークン必須、楽観ロック）

### フェーズ4（ファイル操作）
10. ProjectUploadController（トークン必須）
11. ProjectDownloadController（非同期パターン）

### フェーズ5（テスト・クリーンアップ）
12. 統合テスト
13. 旧ファイル削除

## リスクと対策

### リスク1: JWT秘密鍵の管理
- **対策**: 環境変数 `JWT_SECRET` で外部化
- 本番では256ビット以上のランダム文字列を使用

### リスク2: トランザクショントークンの分散環境での動作
- **対策**: Spring Session抽象化により、本番ではRedis利用
- docker-compose.ymlにRedisサービス追加準備

### リスク3: 既存のNablarchバリデーション互換性
- **対策**: @Domain, @Required アノテーションは引き続き利用可能
- Request DTOでそのまま使用

### リスク4: ファイルダウンロードの非同期処理
- **対策**: 既存のバッチ処理（BA1060301）は変更不要
- REST APIはフロントエンド向けインターフェースのみ提供

## Next.js連携の準備

REST API化により以下が可能に:
1. ✅ CORS設定済み（localhost:3000からのリクエスト許可）
2. ✅ JWT認証（Next.jsでlocalStorage/sessionStorageに保存）
3. ✅ ステートレス設計（Next.jsのSSR/SSGと相性良い）
4. ✅ JSON API（Next.jsから fetch/axios で利用可能）

## 参考情報

- 既存のAPI層実装パターン: `/api/src/main/java/com/example/api/`
- Fintan Keel トランザクショントークン: https://fintan-contents.github.io/spring-crib-notes/latest/html/web/double-submission/
- JJWT (JWT library): https://github.com/jwtk/jjwt
- Spring Session: https://spring.io/projects/spring-session
