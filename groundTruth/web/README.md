# サンプルプロジェクト - Web (REST API)

## 概要

Spring Bootで実装したREST APIサーバーです。
フロントエンド（Next.js）にプロジェクト管理機能のAPIを提供します。

## 主な機能

- **JWT認証**: アクセストークンとリフレッシュトークンによる認証
- **CORS設定**: フロントエンド（localhost:3000）からのリクエストを許可
- **トランザクショントークン**: CSRF対策（登録・更新・アップロード操作）
- **楽観的ロック**: versionNoによる同時更新制御
- **Swagger UI**: API仕様書とテストツール

## 起動方法

Spring Boot Maven Pluginを使用して起動します。

```bash
mvn spring-boot:run
```

起動後、以下のURLでアクセスできます。

- **Swagger UI**: http://localhost:8081/swagger-ui.html
- **API Docs**: http://localhost:8081/api-docs

## REST APIエンドポイント

### 認証

- `POST /api/auth/login` - JWT認証ログイン
- `POST /api/auth/refresh` - JWTトークンリフレッシュ

### プロジェクト

- `GET /api/projects` - プロジェクト検索
- `GET /api/projects/{projectId}` - プロジェクト詳細取得
- `GET /api/projects/create/begin` - プロジェクト登録開始（トークン取得）
- `POST /api/projects` - プロジェクト登録
- `GET /api/projects/{projectId}/edit` - プロジェクト更新編集（データ取得）
- `PUT /api/projects/{projectId}` - プロジェクト更新（楽観的ロック対応）

### ファイル操作

- `GET /api/projects/upload/begin` - アップロード開始（トークン取得）
- `POST /api/projects/upload` - CSVファイルアップロード（512KB制限）
- `GET /api/projects/download/begin` - ダウンロード開始（状態確認）
- `POST /api/projects/download/request` - ダウンロード要求（非同期）
- `GET /api/projects/download/status` - 処理状況確認（ポーリング用）
- `GET /api/projects/download/file` - ファイルダウンロード

### コード・マスタ

- `GET /api/codes` - コードマスタ取得
- `GET /api/organizations` - 組織マスタ取得

### 顧客

- `GET /api/clients` - 顧客一覧取得
- `GET /api/clients/search` - 顧客検索

## フロントエンドとの連携

このREST APIサーバーは、Next.jsで実装されたフロントエンド（`nextjs-proman-frontend`）と連携して動作します。

フロントエンドの起動方法：

```bash
cd ../nextjs-proman-frontend
npm install
npm run dev
```

フロントエンドは http://localhost:3000 で起動します。

## テストユーザー

|ログインID|パスワード|プロジェクトマネージャ|
|---|---|---|
|`10000001`|`pass123-`|○|
|`10000002`|`pass123-`|○|
|`10000003`|`pass123-`||
|`10000004`|`pass123-`||
|`10000005`|`pass123-`||

プロジェクトマネージャは登録・更新が行えます。
それ以外のユーザは参照のみです。

## JWT設定

JWT認証に関する設定は `application.properties` で管理されています。

```properties
# JWT署名用の秘密鍵（本番環境では環境変数JWT_SECRETで上書きすること）
jwt.secret=${JWT_SECRET:your-256-bit-secret-key-change-this-in-production-environment}
# アクセストークンの有効期限（ミリ秒）1時間
jwt.access-token-expiration=3600000
# リフレッシュトークンの有効期限（ミリ秒）24時間
jwt.refresh-token-expiration=86400000
```

本番環境では環境変数 `JWT_SECRET` で256ビット以上のランダム文字列を設定してください。

## CORS設定

フロントエンドからのリクエストを許可するため、CORSを設定しています。

許可されるオリジン：
- `http://localhost:3000`（開発環境）

本番環境では `WebSecurityConfig.java` を修正して適切なオリジンを設定してください。

## セキュリティ機能

### トランザクショントークン

登録・更新・アップロード操作では、トランザクショントークンによるCSRF対策を実装しています。

1. `/begin` エンドポイントでトークンを取得
2. 登録・更新時に `X-Transaction-Token` ヘッダーでトークンを送信
3. トークンが一致しない場合は400エラー

### 楽観的ロック

プロジェクト更新時に `version_no` による楽観的ロックを実装しています。

1. 編集画面でデータ取得時に `version_no` を含める
2. 更新時に `version_no` をWHERE句に含める
3. 別のユーザーが先に更新した場合は409 Conflictエラー

## コンテナイメージの生成方法

Spring Boot Maven Pluginを使用してコンテナイメージを生成します。

```bash
mvn spring-boot:build-image -DskipTests
```

プラグインの詳細は以下を参照してください。

- https://docs.spring.io/spring-boot/docs/3.2.x/maven-plugin/reference/htmlsingle/#build-image

## API仕様書

Swagger UIで対話的にAPIをテストできます。

- http://localhost:8081/swagger-ui.html

各エンドポイントの詳細な仕様、リクエスト/レスポンスのスキーマ、エラーレスポンスなどを確認できます。

## 関連ドキュメント

- [プロジェクト全体のREADME](../README.md)
- [詳細な技術情報（CLAUDE.md）](../CLAUDE.md)
- [Next.jsフロントエンド](../nextjs-proman-frontend/)
