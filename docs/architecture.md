# アーキテクチャ設計書

## 1. 概要

### 1.1 本ドキュメントの目的

本ドキュメントは、開発エージェント（Claude Code）およびターゲットアプリケーション（Spring Boot REST API）の技術仕様を定義する。

**主要な目的**:
- ターゲットアプリケーションのテクノロジースタック、アーキテクチャパターン、技術的制約を明示する
- 開発エージェントのテクノロジースタック、アーキテクチャパターン、実行モデルを明示する
- 各技術の選定理由とトレードオフを明確にする
- 開発者が技術スタック全体を理解し、適切な技術選択ができるようにする

### 1.2 前提ドキュメント

本ドキュメントは、以下のドキュメントを前提とする：

- **product-requirements.md**: プロダクト要求定義書（ミッション、機能要件、非機能要件）
- **functional-design.md**: 機能設計書（開発エージェントのSkills、処理フロー、テンプレート仕様）
- **glossary.md**: ユビキタス言語定義（用語統一）

本ドキュメントは「**何を作るか**」（product-requirements.md）、「**どう作るか**」（functional-design.md）に対して、「**何の技術で作るか**」を定義する。

### 1.3 アーキテクチャ全体像

本プロジェクトは、**開発エージェント**と**ターゲットアプリケーション**の2つのアーキテクチャから構成される。

```mermaid
graph TB
    subgraph "開発エージェント (Claude Code)"
        A[Claude CLI]
        B[Slash Commands]
        C[Skills]
        D[Templates + LLM]
    end

    subgraph "ターゲットアプリケーション (Spring Boot REST API)"
        E[Controller層]
        F[Service層]
        G[Mapper層]
        H[PostgreSQL]
    end

    subgraph "Ground Truth"
        I[parent/]
        J[common/]
        K[web/]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G

    E --> F
    F --> G
    G --> H

    D -.参照.-> K
    E -.構成参照.-> I
    F -.Model参照.-> J

    style A fill:#e1f5ff
    style B fill:#e1f5ff
    style C fill:#e1f5ff
    style D fill:#e1f5ff
    style E fill:#fff4e1
    style F fill:#fff4e1
    style G fill:#fff4e1
    style H fill:#fff4e1
    style I fill:#f0f0f0
    style J fill:#f0f0f0
    style K fill:#f0f0f0
```

**重要な関係性**:
- 開発エージェントは、YAML仕様書を読み取り、ターゲットアプリケーションのコードを生成する
- 開発エージェントは、Ground Truth（正解実装）を参照し、品質とコーディングスタイルを維持する
- ターゲットアプリケーションは、Ground Truthのparent/（Maven親POM）、common/（共通モジュール）に依存する

---

## 2. ターゲットアプリケーションのアーキテクチャ

### 2.1 テクノロジースタック

ターゲットアプリケーションは、Spring BootとNablarchを組み合わせたエンタープライズREST APIアプリケーションである。

#### 2.1.1 コア技術

| 技術 | バージョン | 用途 |
|------|----------|------|
| **Java** | 17 | プログラミング言語（LTS版） |
| **Spring Boot** | 3.2.0 | アプリケーションフレームワーク |
| **Nablarch** | 6 | エンタープライズ検証フレームワーク |
| **MyBatis** | 3.0.3 | SQLマッピングフレームワーク |

#### 2.1.2 データベース

| 技術 | バージョン | 用途 |
|------|----------|------|
| **PostgreSQL** | 12+ | リレーショナルデータベース |
| **HikariCP** | （Spring Boot組み込み） | コネクションプール（最大5接続） |

#### 2.1.3 セキュリティ・認証

| 技術 | バージョン | 用途 |
|------|----------|------|
| **Spring Security** | 6.x（Spring Boot 3.2.0組み込み） | セキュリティフレームワーク |
| **jjwt** | 0.12.3 | JWT（JSON Web Token）ライブラリ |

#### 2.1.4 API ドキュメント

| 技術 | バージョン | 用途 |
|------|----------|------|
| **SpringDoc OpenAPI** | 2.3.0 | Swagger UI / OpenAPI 3.0仕様 |

#### 2.1.5 テスト

| 技術 | バージョン | 用途 |
|------|----------|------|
| **JUnit** | 5 | ユニットテストフレームワーク |
| **Spring Boot Test** | 3.2.0 | 統合テストサポート |
| **Database Rider** | 1.35.1 | データベーステスト（Excel/JSONデータセット） |
| **ArchUnit** | 1.0.1 | アーキテクチャテスト |
| **Apache POI** | 4.1.0 | Excelデータ読み込み（テスト用） |

#### 2.1.6 コード品質

| 技術 | バージョン | 用途 |
|------|----------|------|
| **Checkstyle** | 3.2.0 | コードスタイル検証 |
| **SpotBugs** | 4.8.6.0 | バグ検出 |
| **FindSecBugs** | 1.12.0 | セキュリティ脆弱性検出 |
| **JaCoCo** | 0.8.8 | コードカバレッジ測定 |

#### 2.1.7 ビルド・依存関係管理

| 技術 | バージョン | 用途 |
|------|----------|------|
| **Maven** | 3.8+ | ビルドツール |
| **MyBatis Generator** | 1.4.1 | エンティティ自動生成 |
| **GSP DBA Maven Plugin** | 4.6.0 | データベース関連タスク |

#### 2.1.8 テクノロジースタック層

```mermaid
graph TB
    subgraph "Presentation Layer"
        A[Spring MVC<br/>@RestController]
        B[Bean Validation<br/>@Validated]
        C[JWT Authentication<br/>JwtAuthenticationFilter]
    end

    subgraph "Business Logic Layer"
        D[Spring Service<br/>@Service @Transactional]
        E[Nablarch Validation<br/>@Domain @Required]
        F[Transaction Token<br/>@RestTransactionTokenCheck]
    end

    subgraph "Data Access Layer"
        G[MyBatis Mapper<br/>@Mapper]
        H[Dynamic SQL<br/>MyBatis XML]
    end

    subgraph "Database Layer"
        I[PostgreSQL<br/>RDBMS]
    end

    A --> D
    B --> D
    C --> D
    D --> G
    E --> D
    F --> D
    G --> H
    H --> I

    style A fill:#e1f5ff
    style B fill:#e1f5ff
    style C fill:#e1f5ff
    style D fill:#fff4e1
    style E fill:#fff4e1
    style F fill:#fff4e1
    style G fill:#d4edda
    style H fill:#d4edda
    style I fill:#f8d7da
```

**レイヤー間の役割分担**:
- **Presentation**: HTTPリクエスト受付、認証・認可、バリデーション、レスポンス返却
- **Business Logic**: トランザクション管理、ビジネスロジック実行、ドメインバリデーション
- **Data Access**: SQL実行、結果セットマッピング、動的SQL生成
- **Database**: データ永続化、ACID保証、制約チェック

### 2.2 アーキテクチャパターン

ターゲットアプリケーションは、エンタープライズ要件に対応するため、複数のアーキテクチャパターンを採用している。

#### 2.2.1 3層アーキテクチャ（Controller-Service-Mapper）

**概要**: 責務を明確に分離した3層構成

```mermaid
sequenceDiagram
    participant Client as クライアント
    participant Controller as Controller<br/>（Presentation）
    participant Service as Service<br/>（Business Logic）
    participant Mapper as Mapper<br/>（Data Access）
    participant DB as PostgreSQL

    Client->>Controller: POST /api/projects
    Controller->>Controller: @Validated<br/>Bean Validation
    Controller->>Controller: JWT認証チェック<br/>JwtAuthenticationFilter
    Controller->>Service: projectCreateService.create(request)
    Service->>Service: @Transactional 開始
    Service->>Service: Nablarchドメインバリデーション<br/>@Domain @Required
    Service->>Service: ビジネスロジック実行<br/>（重複チェック等）
    Service->>Service: entity.setVersionNo(1L)<br/>楽観ロック初期化
    Service->>Mapper: mapper.insertProject(entity)
    Mapper->>DB: INSERT INTO project...
    DB-->>Mapper: 1 row inserted
    Mapper-->>Service: void
    Service->>Service: @Transactional コミット
    Service-->>Controller: void
    Controller-->>Client: 201 Created

    style Controller fill:#e1f5ff
    style Service fill:#fff4e1
    style Mapper fill:#d4edda
    style DB fill:#f8d7da
```

**パッケージ構成**:
```
com.example.web/
├── api/
│   └── project/
│       ├── controller/
│       │   └── ProjectCreateController.java    # @RestController
│       ├── request/
│       │   └── ProjectCreateRequest.java       # リクエストDTO
│       └── response/
│           └── ProjectCreateBeginResponse.java # レスポンスDTO
└── project/
    ├── service/
    │   └── ProjectCreateService.java          # @Service @Transactional
    └── mapper/
        ├── ProjectCreateMapper.java           # @Mapper interface
        └── ProjectCreateMapper.xml            # MyBatis XML
```

**レイヤー間の責務**:
- **Controller**: HTTP処理、バリデーション、認証・認可、トランザクショントークンチェック
- **Service**: トランザクション境界、ビジネスロジック、ドメインバリデーション、楽観ロック管理
- **Mapper**: SQL実行、動的SQL、結果セットマッピング

#### 2.2.2 JWT認証

**概要**: ステートレスな認証方式

**トークンの種類**:
- **Access Token**: 有効期限1時間、API呼び出しに使用
- **Refresh Token**: 有効期限24時間、Access Token再発行に使用

**認証フロー**:

```mermaid
sequenceDiagram
    participant User as ユーザー
    participant AC as AuthController
    participant JTP as JwtTokenProvider
    participant Client as クライアント
    participant JAF as JwtAuthenticationFilter
    participant API as APIコントローラー
    participant SC as SecurityContext

    Note over User,SC: 1. ログイン認証
    User->>AC: POST /api/auth/login<br/>{username, password}
    AC->>AC: 認証情報検証
    AC->>JTP: トークン生成依頼
    JTP->>JTP: Access Token生成<br/>（有効期限: 1時間）
    JTP->>JTP: Refresh Token生成<br/>（有効期限: 24時間）
    JTP-->>AC: Access Token + Refresh Token
    AC-->>User: 200 OK<br/>{accessToken, refreshToken}

    Note over User,SC: 2. API呼び出し
    User->>Client: Access Token保存
    Client->>API: GET /api/projects<br/>Authorization: Bearer {accessToken}
    API->>JAF: リクエストインターセプト
    JAF->>JAF: Authorization ヘッダー抽出
    JAF->>JTP: トークン検証依頼
    JTP->>JTP: 署名検証<br/>有効期限チェック

    alt トークン有効
        JTP-->>JAF: ユーザー情報
        JAF->>SC: SecurityContext設定<br/>（ユーザーID、権限）
        JAF-->>API: 認証成功
        API->>API: ビジネスロジック実行
        API-->>Client: 200 OK<br/>{data}
    else トークン無効・期限切れ
        JTP-->>JAF: 検証失敗
        JAF-->>Client: 401 Unauthorized
    end

    Note over User,SC: 3. トークン再発行
    Client->>AC: POST /api/auth/refresh<br/>{refreshToken}
    AC->>JTP: Refresh Token検証

    alt Refresh Token有効
        JTP->>JTP: 新しいAccess Token生成
        JTP-->>AC: Access Token
        AC-->>Client: 200 OK<br/>{accessToken}
    else Refresh Token無効
        AC-->>Client: 401 Unauthorized<br/>（再ログイン要求）
    end

    style AC fill:#e1f5ff
    style JTP fill:#fff4e1
    style JAF fill:#d4edda
    style SC fill:#f8d7da
```

**実装コンポーネント**:
- `JwtTokenProvider`: トークン生成・検証
- `JwtAuthenticationFilter`: リクエストごとのトークンチェック
- `SecurityConfig`: Spring Security設定

**参照ファイル**: `groundTruth/web/src/main/java/com/example/web/common/jwt/`

#### 2.2.3 トランザクショントークン

**概要**: 重複送信防止パターン

**用途**: フォーム送信の重複防止（二重投稿対策）

**フロー**:
1. クライアントが画面表示時に `/create/begin` を呼び出し
2. サーバーがトランザクショントークン（UUID）を生成・返却
3. クライアントが送信時にトークンを `X-Transaction-Token` ヘッダーに含める
4. サーバーが `@RestTransactionTokenCheck` でトークンを検証
5. トークンが有効であれば処理実行、無効であればエラー返却
6. トークンは一度使用すると無効化される

**実装例**:
```java
@RestController
public class ProjectCreateController {

    @GetMapping("/create/begin")
    public ResponseEntity<ProjectCreateBeginResponse> begin() {
        RestTransactionToken token = tokenManager.generateToken();
        return ResponseEntity.ok(new ProjectCreateBeginResponse(token.getTokenString()));
    }

    @PostMapping
    @RestTransactionTokenCheck  // トークン検証
    public ResponseEntity<Void> create(
            @RequestHeader("X-Transaction-Token") String transactionToken,
            @RequestBody @Validated ProjectCreateRequest request) {
        // ...
    }
}
```

**参照ファイル**: `groundTruth/web/src/main/java/com/example/web/common/token/rest/`

#### 2.2.4 楽観的ロック

**概要**: データ整合性を保つための排他制御

**用途**: 複数ユーザーによる同時更新時の競合検出

**実装方式**:
- 全テーブルに `version_no` カラムを追加
- 初期値: 1
- UPDATE時に `WHERE version_no = #{versionNo}` 条件を追加
- UPDATE成功時に `SET version_no = version_no + 1`
- 更新件数が0の場合、`OptimisticLockException` をスロー

**MyBatis XML例**:
```xml
<update id="updateProject">
    update project
    set
        project_name = #{projectName},
        version_no = version_no + 1
    where
        project_id = #{projectId}
        and version_no = #{versionNo}  <!-- 楽観ロック条件 -->
</update>
```

**参照ファイル**: `groundTruth/web/src/main/resources/com/example/web/project/mapper/ProjectUpdateMapper.xml`

### 2.3 設定管理

#### 2.3.1 application.properties

ターゲットアプリケーションの設定は `application.properties` で一元管理される。

**主要セクション**:

| セクション | 設定項目 | 例 |
|-----------|---------|-----|
| **サーバー** | ポート番号 | `server.port=8081` |
| **ロケール** | 言語・地域 | `spring.web.locale=ja_JP` |
| **データベース** | PostgreSQL接続 | `spring.datasource.url=jdbc:postgresql://localhost:5432/postgres` |
| **HikariCP** | コネクションプール | `spring.datasource.hikari.maximum-pool-size=5` |
| **MyBatis** | snake_case→camelCase | `mybatis.configuration.map-underscore-to-camel-case=true` |
| | 型エイリアス | `mybatis.type-aliases-package=com.example.common.generated.model` |
| **JWT** | シークレットキー | `jwt.secret=...` |
| | Access Token有効期限 | `jwt.access-token-expiration=3600000` (1時間) |
| | Refresh Token有効期限 | `jwt.refresh-token-expiration=86400000` (24時間) |
| **SpringDoc** | Swagger UI | `springdoc.swagger-ui.path=/swagger-ui.html` |

**参照ファイル**: `groundTruth/web/src/main/resources/application.properties`

#### 2.3.2 Mavenマルチモジュール構成

プロジェクトは、Maven Multi-Module構成を採用している。

**モジュール構成**:
```
fintan-spring-sample-extends/
├── groundTruth/
│   ├── parent/
│   │   └── pom.xml                    # 親POM（依存関係管理）
│   ├── common/
│   │   ├── pom.xml                    # 共通モジュール
│   │   └── src/main/java/...generated/model/  # データベースエンティティ
│   └── web/
│       ├── pom.xml                    # WebモジュールPOM
│       └── src/main/java/...          # REST API実装
```

**モジュール間の依存関係**:
- **parent**: 全モジュールの親。Spring Boot、Nablarch、MyBatis等のバージョン管理
- **common**: 全モジュールで共有されるエンティティ、ユーティリティを提供
- **web**: commonに依存。REST API実装

**参照ファイル**: `groundTruth/parent/pom.xml`, `groundTruth/common/pom.xml`, `groundTruth/web/pom.xml`

### 2.4 技術選定理由

主要な技術選定の理由とトレードオフを以下に示す。

| 技術 | 選定理由 | トレードオフ |
|------|---------|-------------|
| **Spring Boot 3.2.0** | 最新の安定版。Java 17対応。豊富なエコシステム。Spring Security 6、Spring Data JPA 3対応。 | 後方互換性のない変更あり（javax → jakarta移行）。 |
| **Nablarch 6** | 日本のエンタープライズ要件に最適化。ドメインバリデーション、トランザクショントークン等の標準機能。 | 海外での採用事例が少ない。英語ドキュメントが限定的。 |
| **MyBatis 3.0.3** | SQL を完全制御可能。動的SQL生成が柔軟。エンタープライズ要件（複雑な検索条件、結合）に対応しやすい。 | JPA/Hibernateと比べてボイラープレートコードが多い。スキーマ自動生成なし。 |
| **PostgreSQL** | オープンソースRDBMS。ACID保証。JSON型、全文検索等の高機能。商用利用可能なライセンス（PostgreSQL License）。 | 運用ノウハウが必要。MySQL/MariaDBと比べてチューニングが複雑。 |
| **JWT** | ステートレス認証。サーバー側でセッション管理不要。マイクロサービスに適している。 | トークン漏洩時の無効化が困難。有効期限管理が必要。 |
| **トランザクショントークン** | 二重投稿を確実に防止。シンプルな実装。Nablarchの標準機能。 | トークン保存領域（メモリ/Redis等）が必要。水平スケール時の考慮が必要。 |
| **楽観的ロック** | 高い同時実行性。デッドロックが発生しない。実装がシンプル。 | 更新競合時にユーザーに再入力を要求する。悲観的ロックと比べて UX が低下する可能性。 |
| **ArchUnit** | アーキテクチャルールを自動検証。レイヤー間依存関係の強制。CI/CDに組み込み可能。 | ルール定義が複雑になりがち。誤検知のリスク。 |

---

## 3. 開発エージェントのアーキテクチャ

### 3.1 テクノロジースタック

開発エージェントは、Claude Codeをプラットフォームとし、テンプレート処理とLLM生成を組み合わせたハイブリッド方式を採用している。

#### 3.1.1 コアプラットフォーム

| 技術 | バージョン | 用途 |
|------|----------|------|
| **Claude Code** | 最新版 | Anthropic公式CLI、Skillsフレームワーク |
| **Claude Sonnet 4.5** | us.anthropic.claude-sonnet-4-5-20250929-v1:0 | LLMエンジン（ビジネスロジック生成） |

#### 3.1.2 テンプレート処理

| 技術 | バージョン | 用途 |
|------|----------|------|
| **Python** | 3.8+ | テンプレート処理スクリプト |
| **Bash** | - | 自動化スクリプト、Maven実行 |

#### 3.1.3 テンプレート形式

| 形式 | 説明 | 例 |
|------|------|-----|
| **`.java.template`** | プレースホルダー付きJavaテンプレート | `{{ENTITY_NAME}}Controller.java.template` |
| **プレースホルダー** | Mustache形式 | `{{ENTITY_NAME}}`, `{{#HAS_TOKEN}}...{{/HAS_TOKEN}}` |

#### 3.1.4 開発エージェントアーキテクチャ

```mermaid
graph TB
    subgraph "Claude Code Platform"
        A[claude CLI]
        B[Slash Commands<br/>.claude/commands/]
    end

    subgraph "Skill Layer"
        C[controller-skill]
        D[service-skill]
        E[mapper-skill]
        F[validation-skill]
    end

    subgraph "Template Processing"
        G[.java.template]
        H[Python Scripts<br/>{{PLACEHOLDER}} replacement]
    end

    subgraph "LLM Generation"
        I[Claude Sonnet 4.5<br/>temperature=0.0]
        J[Ground Truth Reference<br/>groundTruth/web/]
    end

    subgraph "Output"
        K[Controller.java]
        L[Service.java<br/>w/ Business Logic]
        M[Mapper.java + XML]
    end

    A --> B
    B --> C
    B --> D
    B --> E

    C --> G
    D --> G
    E --> G
    G --> H

    D -.complex logic.-> I
    I -.参照.-> J

    H --> K
    H --> L
    I --> L
    H --> M

    L --> F
    K --> F
    M --> F

    style A fill:#e1f5ff
    style B fill:#e1f5ff
    style C fill:#fff4e1
    style D fill:#fff4e1
    style E fill:#fff4e1
    style F fill:#fff4e1
    style G fill:#d4edda
    style H fill:#d4edda
    style I fill:#f8d7da
    style J fill:#f8d7da
    style K fill:#f0f0f0
    style L fill:#f0f0f0
    style M fill:#f0f0f0
```

**コンポーネント説明**:
- **Slash Commands**: ユーザー起動の入り口（`/scaffolding`, `/usecase-add`）
- **Skills**: 各レイヤーのコード生成を担当（YAML frontmatter定義）
- **Template Processing**: 決定論的な部分（90%）をテンプレートで生成
- **LLM Generation**: 複雑なビジネスロジック（10-50%）をLLMで生成
- **Validation**: コンパイル、ArchUnit、テストで品質保証

### 3.2 アーキテクチャパターン

#### 3.2.1 Skill-Based Modularity

**概要**: 単一責任原則に基づくSkills分割

**Skill定義**:
- **ファイル**: `.claude/skills/skill-name/SKILL.md`
- **形式**: YAML frontmatter + Markdown instructions
- **許可ツール**: Read, Write, Bash

**主要Skills**:
- `scaffolding-skill`: プロジェクト初期構築（pom.xml, application.properties, ディレクトリ構造）
- `controller-skill`: Controller生成（テンプレートのみ）
- `service-skill`: Service生成（テンプレート + LLM）
- `mapper-skill`: Mapper Interface + XML生成（テンプレートのみ）
- `validation-skill`: 品質検証（コンパイル、ArchUnit、Checkstyle、テスト）

**参照ファイル**: `docs/functional-design.md` Section 4-8

#### 3.2.2 Template + LLM Hybrid

**概要**: テンプレート処理（高速・決定論的）とLLM生成（柔軟・高品質）を組み合わせる

**Template-Only Mode**（90%のコード）:
- **対象**: Controller、Mapper、simple_crud Service
- **処理**: Pythonスクリプトで `{{PLACEHOLDER}}` を置換
- **特徴**: 100%決定論的、< 5秒生成

**Template + LLM Mode**（10-50%のコード）:
- **対象**: complex Service（ビジネスロジック）
- **処理**:
  1. Pythonがテンプレートで骨格生成（クラス、メソッドシグネチャ）
  2. LLM（Claude Code自身）がビジネスロジックを生成
  3. Skillがロジックを挿入（TODOマーカー置換）
- **特徴**: temperature=0.0で95%+の一貫性、< 30秒生成

**処理フロー図**:

```mermaid
flowchart TB
    A[仕様書YAML読み込み] --> B{business_logic.type判定}

    B -->|simple_crud| C[Template-Only Mode<br/>90%のコード]
    B -->|complex| D[Template + LLM Mode<br/>10-50%のコード]

    C --> E[Python Script起動]
    E --> F[.java.templateファイル読み込み]
    F --> G["{{PLACEHOLDER}}を置換<br/>ENTITY_NAME, PACKAGE_NAME等"]
    G --> H[完成したJavaコード<br/>100%決定論的]
    H --> I[Write tool:<br/>Controller.java<br/>Mapper.java<br/>Service.java書き込み]

    D --> J[Phase 1: 骨格生成<br/>Python Script]
    J --> K[ComplexService.java.template読み込み]
    K --> L["クラス定義 + メソッドシグネチャ生成<br/>// TODO: LLM_INJECTION_POINTマーカー配置"]

    L --> M[Phase 2: LLM生成<br/>Claude Sonnet 4.5]
    M --> N[groundTruth/web/参照<br/>類似Service検索]
    N --> O["プロンプト構築:<br/>- 仕様書YAML<br/>- テンプレート骨格<br/>- groundTruth参照コード<br/>- temperature=0.0"]
    O --> P[ビジネスロジック生成<br/>Java実装コード]

    P --> Q[Phase 3: ロジック注入<br/>Python Script]
    Q --> R["TODOマーカー検索<br/>// LLM_INJECTION_POINT"]
    R --> S[生成ロジックを注入<br/>マーカー箇所を置換]
    S --> T[完成したJavaコード<br/>95%+一貫性]
    T --> U[Write tool:<br/>Service.java書き込み]

    I --> V[Validation Skill]
    U --> V
    V --> W["mvn compile<br/>mvn test<br/>ArchUnit検証"]
    W --> X{検証結果}

    X -->|成功| Y[実装完了]
    X -->|失敗| Z[エラーレポート<br/>手動修正]

    style C fill:#d4edda
    style D fill:#fff4e1
    style H fill:#e8f5e9
    style T fill:#fff9c4
    style E fill:#e3f2fd
    style M fill:#fce4ec
    style Q fill:#e3f2fd
    style Y fill:#c8e6c9
    style Z fill:#ffcdd2
```

**決定論性の比較**:

| モード | 決定論性 | 生成速度 | 対象コード | ユースケース例 |
|--------|---------|---------|-----------|--------------|
| **Template-Only** | 100% | < 5秒 | Controller, Mapper, simple_crud Service | CRUD操作、単純な登録・更新・削除 |
| **Template + LLM** | 95%+ | < 30秒 | complex Service | 複雑な検索条件、集計処理、状態遷移ロジック |

**参照ファイル**: `docs/functional-design.md` Section 6.4

#### 3.2.3 Ground Truth Reference

**概要**: 既存の高品質実装を参照し、コーディングスタイルを維持

**参照対象**: `groundTruth/web/src/main/java/com/example/web/`
- **Controller**: JWT認証、トランザクショントークン、Swagger annotations
- **Service**: @Transactional, ビジネスロジック、エラーハンドリング
- **Mapper**: 動的SQL、楽観ロック、複雑な検索条件

**使用方法**:
1. LLMがcomplex Serviceを生成する際、類似する既存Serviceを参照
2. 命名規則、エラーハンドリングパターン、コーディングスタイルを模倣
3. 一貫性のある高品質なコードを生成

**参照ファイル**: `docs/functional-design.md` Section 1.4

### 3.3 Skill実行モデル

#### 3.3.1 Phase 1: Scaffolding（一度のみ）

**実行タイミング**: プロジェクト作成時

**起動方法**:
```bash
claude -p "新しいREST APIプロジェクトを初期化してください"
```

**処理内容**:
- `groundTruth/parent/pom.xml` を参照し、新モジュールのpom.xmlを生成
- `groundTruth/web/src/main/resources/application.properties` を参照し、設定ファイルを生成
- パッケージ構造に合わせたディレクトリを作成

**参照ファイル**: `docs/functional-design.md` Section 3

#### 3.3.2 Phase 2: Usecase-adding（繰り返し）

**実行タイミング**: 各ユースケース実装時

**起動方法**:
```bash
claude -p "projectを登録するユースケースを実装してください。仕様書: docs/specs/project-create.yaml"
```

**処理フロー**:
```mermaid
sequenceDiagram
    participant User
    participant CMD as /usecase-add
    participant CS as controller-skill
    participant MS as mapper-skill
    participant SS as service-skill
    participant VS as validation-skill

    User->>CMD: claude -p "..."
    CMD->>CMD: spec.yaml読み込み

    par 並列実行
        CMD->>CS: Controller生成依頼
        CS->>CS: テンプレート処理
        CS-->>CMD: Controller完成
    and
        CMD->>MS: Mapper生成依頼
        MS->>MS: テンプレート処理
        MS-->>CMD: Mapper完成
    end

    CMD->>SS: Service生成依頼
    SS->>SS: business_logic.type判定

    alt simple_crud
        SS->>SS: テンプレート処理
    else complex
        SS->>SS: テンプレート: 骨格生成
        SS->>SS: LLM: ロジック生成<br/>（groundTruth参照）
        SS->>SS: ロジック注入
    end
    SS-->>CMD: Service完成

    CMD->>VS: 検証実行依頼
    VS->>VS: mvn compile
    VS->>VS: mvn test -Dtest=*ArchUnit*
    VS->>VS: mvn checkstyle:check
    VS->>VS: mvn test
    VS-->>CMD: 検証結果

    CMD-->>User: 実装完了報告
```

**参照ファイル**: `docs/functional-design.md` Section 4

### 3.4 技術選定理由

| 技術 | 選定理由 | トレードオフ |
|------|---------|-------------|
| **Claude Code** | Anthropic公式ツール。Skillsフレームワーク標準サポート。Claude APIとのネイティブ統合。 | macOS/Linux/WSL2のみ対応。Windows非対応。 |
| **Claude Sonnet 4.5** | 最新のフロンティアモデル。コード生成品質が高い。temperature=0.0で決定論的生成が可能。 | APIコスト（入力: $3/MTok, 出力: $15/MTok）。レート制限あり。 |
| **Python** | シンプルなテンプレート処理。正規表現サポート。YAML/JSONパース標準ライブラリ。 | 型安全性が低い。実行前のエラー検出が困難。 |
| **Template + LLM Hybrid** | 決定論的部分（90%）は高速生成。柔軟な部分（10-50%）は高品質LLM生成。 | 2つの処理系の統合が複雑。デバッグが困難。 |
| **Mustache形式プレースホルダー** | シンプルな構文。条件分岐サポート（{{#VAR}}...{{/VAR}}）。広く普及している形式。 | 複雑なロジックは表現不可。Pythonでパース実装が必要。 |

---

## 4. 開発ツールと手法

### 4.1 Mavenビルド設定

#### 4.1.1 ビルドライフサイクル

標準的なMavenライフサイクルに従ってビルドを実行する。

**主要なフェーズ**:
```bash
mvn clean compile          # コンパイル
mvn test                   # ユニットテスト実行
mvn verify                 # 統合テスト + 静的解析
mvn package                # JAR/WARパッケージング
mvn install                # ローカルリポジトリにインストール
```

#### 4.1.2 Mavenプラグイン設定

| プラグイン | バージョン | 用途 | 実行フェーズ |
|-----------|----------|------|------------|
| **spring-boot-maven-plugin** | 3.2.0 | 実行可能JAR生成 | package |
| **maven-compiler-plugin** | 3.11.0 | Java 17コンパイル | compile |
| **maven-surefire-plugin** | 3.0.0-M9 | ユニットテスト実行 | test |
| **maven-checkstyle-plugin** | 3.2.0 | コードスタイル検証 | verify |
| **spotbugs-maven-plugin** | 4.8.6.0 | バグ検出 | verify |
| **jacoco-maven-plugin** | 0.8.8 | カバレッジ測定 | verify |
| **mybatis-generator-maven-plugin** | 1.4.1 | エンティティ生成 | generate-resources |

**参照ファイル**: `groundTruth/parent/pom.xml`

### 4.2 コード品質ツール

#### 4.2.1 Checkstyle

**目的**: コーディング規約の自動検証

**主要ルール**:
- インデント: 4スペース
- 行の長さ: 120文字以内
- 命名規則: camelCase（変数・メソッド）、PascalCase（クラス）、UPPER_SNAKE_CASE（定数）
- import順序: java.*, javax.*, com.*, org.*

**実行方法**:
```bash
mvn checkstyle:check
```

**設定ファイル**: `static-analysis/checkstyle/nablarch-checkstyle.xml`

#### 4.2.2 SpotBugs + FindSecBugs

**目的**: バグ・セキュリティ脆弱性の検出

**検出項目**:
- **SpotBugs**: Null pointer, リソースリーク, デッドコード
- **FindSecBugs**: SQL injection, XSS, CSRF, 不適切な暗号化

**実行方法**:
```bash
mvn spotbugs:check
```

**除外ファイル**: `static-analysis/spotbugs/spotbugs_exclude_for_production.xml`

#### 4.2.3 JaCoCo

**目的**: コードカバレッジ測定

**カバレッジ目標**:
- 行カバレッジ: 80%以上（推奨）
- 分岐カバレッジ: 70%以上（推奨）

**除外対象**: 自動生成コード（`generated/model/`）、Nablarchドメインビーン

**実行方法**:
```bash
mvn jacoco:report
```

**レポート**: `target/site/jacoco/index.html`

### 4.3 テストフレームワーク

#### 4.3.1 ユニットテスト

**フレームワーク**: JUnit 5 + Mockito

**方針**:
- Service層のビジネスロジックをテスト
- Mapperはモック化（`@MockBean`）
- 境界値テスト、異常系テストを含む

**実行方法**:
```bash
mvn test
```

#### 4.3.2 統合テスト

**フレームワーク**: Spring Boot Test + Database Rider

**方針**:
- Controller → Service → Mapper → DB の全層をテスト
- テストデータはExcel/JSON形式で管理
- `@DataSet`で初期データ投入、`@ExpectedDataSet`で期待値検証

**実行方法**:
```bash
mvn verify
```

#### 4.3.3 アーキテクチャテスト

**フレームワーク**: ArchUnit

**検証ルール**:
- レイヤー間依存関係（Controller → Service → Mapper）
- パッケージ命名規則
- `@Transactional`の適用箇所（Service層のみ）

**実行方法**:
```bash
mvn test -Dtest=*ArchUnit*
```

---

## 5. 技術的制約と要件

### 5.1 ターゲットアプリケーションの制約

| 項目 | 制約 | 理由 |
|------|------|------|
| **Java** | 17（LTS） | Spring Boot 3.2.0の要件 |
| **Spring Boot** | 3.2.x | 最新の安定版 |
| **PostgreSQL** | 12+ | JSON型、全文検索等の機能要件 |
| **デプロイ形式** | Executable JAR | コンテナデプロイ対応 |
| **ヒープサイズ** | 512MB-1GB | エンタープライズアプリの標準値 |
| **文字コード** | UTF-8 | 国際化対応 |
| **タイムゾーン** | Asia/Tokyo | 日本国内向けアプリ |

### 5.2 開発エージェントの制約

| 項目 | 制約 | 理由 |
|------|------|------|
| **Claude Code** | 最新版 | Skillsフレームワークの互換性 |
| **OS** | macOS/Linux/WSL2 | Claude Codeの対応プラットフォーム |
| **Python** | 3.8+ | テンプレート処理スクリプトの要件 |
| **API制限** | 200,000 tokens/request | Claude API制限 |
| **タイムアウト** | 10分/request | Claude API制限 |
| **並列実行** | Skills並列実行可能 | controller-skill, mapper-skillは独立 |

### 5.3 統合制約

| 項目 | 制約 | 理由 |
|------|------|------|
| **API標準** | REST, JSON | 広く普及した標準 |
| **文字コード** | UTF-8 | 国際化対応 |
| **日時形式** | ISO 8601 | 国際標準形式 |
| **セキュリティ** | JWT必須 | ステートレス認証 |
| **HTTPS** | 本番環境必須 | 通信の暗号化 |
| **CORS** | 設定可能 | フロントエンドからのアクセス |

---

## 6. パフォーマンス要件

### 6.1 ターゲットアプリケーション

**現状**: パフォーマンステストは未実施。

**方針**: 将来的にパフォーマンステストを実施し、以下の観点で目標値を設定する。

**測定項目**:
- **応答時間**: CRUD操作、検索処理のレスポンスタイム（p50, p95, p99）
- **スループット**: 秒間処理リクエスト数（req/s）
- **同時接続数**: 同時に処理可能なリクエスト数
- **リソース使用率**: CPU使用率、メモリ使用量、データベース接続数

**参考目標値**（将来的に検証）:
- 単純CRUD: < 200ms (p95)
- 複雑検索: < 500ms (p95)
- スループット: 100 req/s per instance

### 6.2 開発エージェント

**生成速度目標**:
- Controller生成: < 5秒
- Service生成（simple_crud）: < 10秒
- Service生成（complex）: < 30秒
- 完全なCRUD suite生成: < 3分

**決定論性目標**:
- Template-Only Mode: 100%決定論的（同一入力→同一出力）
- Template + LLM Mode: 95%+一貫性（temperature=0.0設定）

**検証合格率目標**:
- コンパイル: 100%成功
- ArchUnit: 100%成功
- Checkstyle: 95%+成功
- ハッピーパステスト: 100%成功

---

## 7. 付録

### 7.1 依存関係リスト

**主要な依存関係**を以下に示す。

| カテゴリ | ライブラリ | バージョン | 用途 |
|---------|-----------|----------|------|
| **フレームワーク** | Spring Boot | 3.2.0 | アプリケーション基盤 |
| | Nablarch | 6 | エンタープライズ検証 |
| **データアクセス** | MyBatis Spring Boot Starter | 3.0.3 | SQLマッピング |
| | PostgreSQL JDBC Driver | 42.x | PostgreSQL接続 |
| **セキュリティ** | Spring Security | 6.x | 認証・認可 |
| | jjwt | 0.12.3 | JWT処理 |
| **テスト** | JUnit Jupiter | 5.x | ユニットテスト |
| | Database Rider | 1.35.1 | DBテスト |
| | ArchUnit | 1.0.1 | アーキテクチャテスト |
| **コード品質** | Checkstyle | 3.2.0 | コードスタイル |
| | SpotBugs | 4.8.6.0 | バグ検出 |
| | JaCoCo | 0.8.8 | カバレッジ |

**完全な依存関係リスト**: `groundTruth/parent/pom.xml`を参照

### 7.2 設定ファイル例

**application.properties の主要セクション**を2.3.1で既に記載済み。

**完全な設定ファイル**: `groundTruth/web/src/main/resources/application.properties`を参照

### 7.3 プラグイン設定詳細

**Maven プラグインの概要**を4.1.2で既に記載済み。

**完全なプラグイン設定**: `groundTruth/parent/pom.xml`を参照

---

