# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Spring BootベースのサンプルプロジェクトでNablarchライブラリを統合しています。
ドメインバリデーション、コード管理、業務日付管理などの機能でNablarchの高品質な成果物を再利用しています。

バックエンドはSpring Boot（webモジュール）でREST APIを提供し、フロントエンドはNext.js 15（App Router）で実装されています。
JWT認証とトランザクショントークンによるCSRF対策を実装しています。

## プロジェクト構成

### バックエンド（Mavenマルチモジュール）

- **parent**: すべてのモジュールの親POM。依存ライブラリとプラグインのバージョンを一元管理
- **common**: 共通機能とNablarchとSpring Bootの統合設定。web/api/batchから依存される
- **web**: REST APIを提供するSpring Bootアプリケーション (ポート:8081)
- **api**: REST APIプロジェクト (ポート:8090)
- **batch**: Spring Batchを使用したバッチ処理プロジェクト

### フロントエンド

- **nextjs-proman-frontend**: Next.js 15（App Router）で実装されたSPAフロントエンド (ポート:3000)

## 技術スタック

### バックエンド

- Java 17
- Spring Boot 3.2.0
- Nablarch 6
- MyBatis 3.0.3
- PostgreSQL 14.2
- Spring Security（JWT認証）
- Database Rider (テスト用)
- ArchUnit (アーキテクチャテスト用)
- JaCoCo (カバレッジ)
- Checkstyle + SpotBugs (静的解析)

### フロントエンド

- Next.js 15（App Router）
- React 19
- TypeScript 5
- Tailwind CSS
- React Hook Form
- Zod（バリデーション）
- Axios（HTTP通信）
- Zustand（状態管理）

## 開発の準備

### 1. データベース起動

```bash
docker compose up -d
```

PostgreSQL 14.2がポート5432で起動します。

### 2. parentモジュールのインストール

```bash
cd parent
mvn install
cd ..
```

### 3. commonモジュールのセットアップ

```bash
cd common

# DBセットアップ(初回またはDB洗い替え時)
mvn -P gsp generate-resources

# MyBatis用Model自動生成
mvn mybatis-generator:generate

# commonモジュールをローカルリポジトリへインストール
mvn install -DskipTests

cd ..
```

**重要**: commonモジュールはweb/api/batchから依存されるため、最初に必ずインストールが必要です。

### 4. フロントエンドのセットアップ

```bash
cd ../nextjs-proman-frontend

# 依存パッケージのインストール
npm install
```

## ビルドとテスト

### 各モジュールのビルド

```bash
# 特定のモジュールでビルド
cd <module-name>  # web, api, batch, common
mvn clean package

# テストスキップでビルド
mvn clean package -DskipTests
```

### テスト実行

```bash
# すべてのテストを実行
mvn test

# 特定のテストクラスを実行
mvn test -Dtest=TestClassName

# 特定のテストメソッドを実行
mvn test -Dtest=TestClassName#methodName
```

### 静的解析

```bash
# CheckstyleとSpotBugsを実行
mvn verify

# Checkstyleのみ
mvn checkstyle:check

# SpotBugsのみ
mvn spotbugs:check
```

静的解析の設定ファイルは`static-analysis/`ディレクトリに格納されています。

### カバレッジレポート

```bash
mvn verify
# target/site/jacoco/index.html にレポートが生成される
```

## アプリケーション起動

### フロントエンド（Next.js）とバックエンド（REST API）

**推奨起動順序**: バックエンド → フロントエンド

#### 1. バックエンド REST API (ポート:8081)

```bash
cd web
mvn spring-boot:run
```

REST APIサーバーが起動します。Swagger UIは http://localhost:8081/swagger-ui.html でアクセス可能。

#### 2. フロントエンド (ポート:3000)

```bash
cd ../nextjs-proman-frontend
npm run dev
```

ブラウザで http://localhost:3000 にアクセス。

**ログイン情報**:
- ログインID: `10000001`〜`10000005`
- パスワード: `pass123-`
- プロジェクトマネージャ権限: `10000001`, `10000002`

### API (ポート:8090)

```bash
cd api
mvn spring-boot:run
```

動作確認:
```bash
curl http://localhost:8090/clients
```

### Batch

バッチはジョブ名を指定して起動します:

```bash
cd batch

# プロジェクト一括登録(CSVからワークテーブルへ)
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.batch.job.name=BA1060201

# プロジェクト一括登録(ワークから本テーブルへ)
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.batch.job.name=BA1060202

# 期間内プロジェクト一括出力
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.batch.job.name=BA1060101

# 常駐バッチ(ユーザ別従事プロジェクト抽出)
mvn spring-boot:run -Dspring-boot.run.arguments="--resident-batch.enabled=true --resident-batch.job-id=BA1060301 --resident-batch.spring-batch-job-name=BA1060301 --spring.batch.job.enabled=false"

# 業務日付更新バッチ
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.batch.job.name=BA1070101 --project.update-business-date.segment-id=00"
```

## アーキテクチャ

### バックエンド レイヤー構成

- **Controller**: HTTPリクエストを処理し、ServiceまたはMapperを呼び出す
  - REST APIコントローラーは`com.example.web.api`パッケージに配置
  - `@RestController`と`@RequestMapping`で定義
- **Service**: ビジネスロジックを実装
- **Mapper**: MyBatisマッパーインターフェース。SQLはXMLファイルに記述
- **DTO**: データ転送オブジェクト
  - Request: クライアントからのリクエストボディ
  - Response: クライアントへのレスポンスボディ
- **Model**: MyBatis Generatorで自動生成されるテーブル対応クラス(`common/src/main/java/com/example/common/generated/model/`)

### フロントエンド 構成

- **App Router**: Next.js 15のApp Routerによるファイルベースルーティング
- **Pages**: `src/app/(dashboard)/`配下に画面コンポーネントを配置
- **API Client**: `src/lib/api/`にAxiosベースのAPI関数を実装
- **Types**: `src/lib/types/`にTypeScript型定義を配置
- **Stores**: `src/lib/stores/`にZustandによる状態管理を実装
- **Validation**: `src/lib/validation/`にZodスキーマを定義

### Nablarch統合

`common`モジュールの`com.example.common.nablarch`パッケージにNablarchとSpring Bootの統合設定があります:

- **validation**: ドメインバリデーション
- **code**: コード管理
- **date**: 業務日付管理
- **mail**: メール送信機能
- **db**: データベース関連ユーティリティ

### MyBatis設定

- **Modelの自動生成**: `mvn mybatis-generator:generate`で`common/src/main/resources/entity/data-model.edm`から生成
- **Mapperインターフェース**: 各モジュールの`mapper`パッケージに配置
- **Mapper XML**: `src/main/resources/com/example/<module-name>/<feature>/mapper/`に配置
- **楽観的ロック**: MyBatis Generatorは楽観排他制御に対応していないため、Mapperは手動で作成
  - `version_no`カラムをWHERE句に含める
  - UPDATE文で`version_no = #{versionNo} + 1`とインクリメント
  - 更新行数0の場合は楽観的ロック例外をスロー

## データベース操作

### DBのリセット

```bash
cd common
mvn -P gsp generate-resources
```

これによりデータベースが洗い替えされ初期状態に戻ります。

### Modelの再生成

テーブル構造を変更した場合:

1. `common/src/main/resources/entity/data-model.edm`を編集
2. DBをセットアップ: `mvn -P gsp generate-resources`
3. Modelを再生成: `mvn mybatis-generator:generate`
4. commonを再インストール: `mvn install -DskipTests`

## ビルド

### バックエンド（コンテナイメージ）

```bash
cd <web または api>
mvn spring-boot:build-image -DskipTests
```

### フロントエンド（本番ビルド）

```bash
cd nextjs-proman-frontend
npm run build
npm run start  # 本番モードで起動
```

## 実装済み機能

### REST API（webモジュール）

#### 認証
- **POST /api/auth/login**: JWT認証ログイン
- **POST /api/auth/refresh**: JWTトークンリフレッシュ

#### プロジェクト
- **GET /api/projects**: プロジェクト検索
- **GET /api/projects/{projectId}**: プロジェクト詳細取得
- **GET /api/projects/create/begin**: プロジェクト登録開始（トークン取得）
- **POST /api/projects**: プロジェクト登録
- **GET /api/projects/{projectId}/edit**: プロジェクト更新編集（データ取得）
- **PUT /api/projects/{projectId}**: プロジェクト更新（楽観的ロック対応）

#### ファイル操作
- **GET /api/projects/upload/begin**: アップロード開始（トークン取得）
- **POST /api/projects/upload**: CSVファイルアップロード（512KB制限）
- **GET /api/projects/download/begin**: ダウンロード開始（状態確認）
- **POST /api/projects/download/request**: ダウンロード要求（非同期）
- **GET /api/projects/download/status**: 処理状況確認（ポーリング用）
- **GET /api/projects/download/file**: ファイルダウンロード

#### コード・マスタ
- **GET /api/codes**: コードマスタ取得
- **GET /api/organizations**: 組織マスタ取得

#### 顧客
- **GET /api/clients**: 顧客一覧取得
- **GET /api/clients/search**: 顧客検索

### フロントエンド（Next.js）

- **ログイン画面** (`/login`): JWT認証
- **ホーム画面** (`/`): ダッシュボード
- **プロジェクト検索** (`/projects`): ページネーション付き検索
- **プロジェクト詳細** (`/projects/[projectId]`): 詳細表示
- **プロジェクト登録** (`/projects/create`): 3ステップフロー（入力→確認→完了）
- **プロジェクト更新** (`/projects/[projectId]/edit`): 3ステップフロー（編集→確認→完了）
- **プロジェクトアップロード** (`/projects/upload`): CSVファイルアップロード
- **プロジェクトダウンロード** (`/projects/download`): 非同期ダウンロード

### セキュリティ機能

- **JWT認証**: アクセストークンとリフレッシュトークン
- **CORS設定**: フロントエンドからのリクエストを許可
- **トランザクショントークン**: CSRF対策（登録・更新・アップロード操作）
- **楽観的ロック**: versionNoによる同時更新制御（409 Conflict）
- **権限チェック**: プロジェクトマネージャー権限の確認

## 参考情報

このサンプルは[Springアプリ開発ノウハウ集](https://fintan-contents.github.io/spring-crib-notes/latest/html/index.html)のノウハウを使用しています:

- 二重送信防止
- SpringからNablarchの機能を利用する際のノウハウ
