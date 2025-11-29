# リポジトリ構造定義書

## 1. 概要

### 1.1 本ドキュメントの目的

本ドキュメントは、リポジトリ全体のディレクトリ構造、各ディレクトリの役割、ファイル配置ルールを定義する。

**主要目的**:
- リポジトリ全体の構造を明確化し、新規参加者の理解を促進する
- 各ディレクトリの責務を明確にし、適切なファイル配置を保証する
- 開発エージェント（Claude Code）がコード生成時に参照する構造規約を提供する
- ドキュメント、コード、設計書の配置ルールを統一する

### 1.2 前提ドキュメント

本ドキュメントは、以下のドキュメントを前提とする：

- **glossary.md**: ユビキタス言語定義（開発エージェント、ターゲットアプリ、Ground Truthなどの用語）
- **product-requirements.md**: プロダクト要求定義書（プロジェクトのミッション、機能要件）
- **functional-design.md**: 機能設計書（開発エージェントのSkills、処理フロー）
- **architecture.md**: 技術仕様書（テクノロジースタック、アーキテクチャパターン）

### 1.3 リポジトリの目的

本リポジトリは、**AIエージェント（Claude Code）を用いてSpring Boot REST APIアプリケーションを自動生成する**ことを目的とする。

**3つの主要コンポーネント**:
1. **Ground Truth** (`groundTruth/`) - 正解実装（参照用の高品質実装）
2. **開発エージェント** (`.claude/`) - コード生成を担当するClaude Code Skills
3. **生成コード** (`sourcecode/`) - 開発エージェントが生成するターゲットアプリケーション

---

## 2. リポジトリ全体構造

### 2.1 トップレベルディレクトリ

```
fintan-spring-sample-extends/
├── docs/                           # 永続的ドキュメント（設計書、仕様書）
├── .steering/                      # 作業単位のドキュメント（開発タスク）
├── groundTruth/                    # 正解実装（Ground Truth）
├── sourcecode/                     # 開発エージェントが生成するコード
├── .claude/                        # Claude Code Skills・Commands定義
├── nextjs-proman-frontend/         # フロントエンドアプリケーション（Next.js）
├── 開発ガイド/                      # 開発プロセスガイド（PGUT工程等）
├── 設計書/                         # プロジェクト固有の設計書
├── CLAUDE.md                       # 開発プロセス標準ルール
├── README.md                       # プロジェクト概要
└── CHANGELOG.md                    # 変更履歴
```

### 2.2 全体構造図

```mermaid
graph TB
    subgraph "永続的ドキュメント"
        A[docs/]
        A1[product-requirements.md]
        A2[functional-design.md]
        A3[architecture.md]
        A4[repository-structure.md]
        A5[development-guidelines.md]
        A6[glossary.md]
        A --> A1
        A --> A2
        A --> A3
        A --> A4
        A --> A5
        A --> A6
    end

    subgraph "作業単位のドキュメント"
        B[.steering/YYYYMMDD-task-name/]
        B1[requirements.md]
        B2[design.md]
        B3[tasklist.md]
        B --> B1
        B --> B2
        B --> B3
    end

    subgraph "Ground Truth（正解実装）"
        C[groundTruth/]
        C1[parent/ - Maven親POM]
        C2[common/ - 共通モジュール]
        C3[web/ - REST API実装]
        C4[api/ - 別バージョンREST API]
        C5[batch/ - バッチ処理]
        C --> C1
        C --> C2
        C --> C3
        C --> C4
        C --> C5
    end

    subgraph "開発エージェント"
        D[.claude/]
        D1[commands/ - Slash Commands]
        D2[skills/ - Skills定義]
        D --> D1
        D --> D2
    end

    subgraph "生成コード"
        E[sourcecode/]
        E1[parent/]
        E2[common/]
        E3[web/]
        E --> E1
        E --> E2
        E --> E3
    end

    subgraph "フロントエンド"
        F[nextjs-proman-frontend/]
    end

    subgraph "開発ガイド"
        G[開発ガイド/]
        G1[PGUT工程/]
        G2[設計工程/]
        G3[要件定義工程/]
        G --> G1
        G --> G2
        G --> G3
    end

    subgraph "設計書"
        H[設計書/]
        H1[A1_プロジェクト管理システム/]
        H2[B1_顧客管理システム/]
        H --> H1
        H --> H2
    end

    A -.参照.-> D
    C -.参照.-> D
    D -.生成.-> E
    C -.品質基準.-> E

    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#d4edda
    style D fill:#fce4ec
    style E fill:#f0f0f0
    style F fill:#e8f5e9
    style G fill:#fff9c4
    style H fill:#ffecb3
```

---

## 3. 主要ディレクトリ詳細

### 3.1 `docs/` - 永続的ドキュメント

**役割**: アプリケーション全体の「**何を作るか**」「**どう作るか**」を定義する恒久的なドキュメント

**ファイル一覧**:

| ファイル | 内容 | 更新頻度 |
|---------|------|----------|
| `product-requirements.md` | プロダクト要求定義書（ビジョン、機能要件、非機能要件） | 低（基本設計変更時のみ） |
| `functional-design.md` | 機能設計書（開発エージェントSkills、処理フロー、テンプレート仕様） | 低（機能追加時のみ） |
| `architecture.md` | 技術仕様書（テクノロジースタック、アーキテクチャパターン） | 低（技術スタック変更時のみ） |
| `repository-structure.md` | リポジトリ構造定義書（本ドキュメント） | 低（構造変更時のみ） |
| `development-guidelines.md` | 開発ガイドライン（コーディング規約、命名規則） | 低（規約変更時のみ） |
| `glossary.md` | ユビキタス言語定義（用語統一） | 低（新規用語追加時のみ） |

**配置ルール**:
- 全てMarkdown形式（`.md`）
- 図表はMermaid記法を優先（ASCII artも可）
- 複雑な図表が必要な場合のみ `docs/images/` に画像配置

**参照関係**:
```
glossary.md
    ↓ （用語定義）
product-requirements.md
    ↓ （機能要件）
functional-design.md
    ↓ （Skills定義）
architecture.md
    ↓ （技術仕様）
repository-structure.md
    ↓ （構造規約）
development-guidelines.md
```

### 3.2 `.steering/` - 作業単位のドキュメント

**役割**: 特定の開発作業における「**今回何をするか**」を定義する一時的なステアリングファイル

**ディレクトリ命名規則**:
```
.steering/[YYYYMMDD]-[開発タイトル]/
```

**例**:
- `.steering/20250103-initial-implementation/`
- `.steering/20250115-add-tag-feature/`
- `.steering/20250120-fix-filter-bug/`

**含まれるファイル**:

| ファイル | 内容 | 必須 |
|---------|------|------|
| `requirements.md` | 今回の作業の要求内容（ユーザーストーリー、受け入れ条件） | ✅ |
| `design.md` | 変更内容の設計（実装アプローチ、影響範囲） | ✅ |
| `tasklist.md` | タスクリスト（具体的な実装タスク、進捗状況） | ✅ |

**ライフサイクル**:
1. 新しい開発作業開始時にディレクトリ作成
2. 作業完了後は参照用として保持（削除しない）
3. 次の作業では新しいディレクトリを作成

### 3.3 `groundTruth/` - Ground Truth（正解実装）

**役割**: 高品質な参照実装。開発エージェントがコード生成時に参照する品質基準

**主要モジュール**:

```
groundTruth/
├── parent/                    # Maven親プロジェクト
│   ├── pom.xml               # 依存関係管理、プラグイン設定
│   └── README.md
│
├── common/                    # 共通モジュール
│   ├── pom.xml
│   ├── src/main/java/
│   │   └── com/example/common/
│   │       ├── generated/    # MyBatis Generator生成コード
│   │       │   └── model/    # データベースエンティティ
│   │       ├── validation/   # Nablarchドメインバリデーション
│   │       └── util/         # ユーティリティクラス
│   └── README.md
│
├── web/                       # REST API実装（メインモジュール）
│   ├── pom.xml
│   ├── src/main/java/
│   │   └── com/example/web/
│   │       ├── api/          # REST APIエンドポイント
│   │       │   └── {entity}/
│   │       │       ├── controller/
│   │       │       ├── request/
│   │       │       └── response/
│   │       ├── {entity}/     # ビジネスロジック
│   │       │   ├── service/
│   │       │   └── mapper/
│   │       └── common/       # 共通機能
│   │           ├── jwt/      # JWT認証
│   │           ├── token/    # トランザクショントークン
│   │           └── config/   # 設定クラス
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── com/example/web/{entity}/mapper/  # MyBatis XML
│   ├── src/test/java/        # テストコード
│   └── README.md
│
├── api/                       # 別バージョンREST API（参考実装）
├── batch/                     # バッチ処理（参考実装）
│
├── static-analysis/           # 静的解析設定
│   ├── checkstyle/
│   │   └── nablarch-checkstyle.xml
│   └── spotbugs/
│       └── spotbugs_exclude_for_production.xml
│
├── compose.yml                # PostgreSQL Docker Compose
└── README.md
```

**重要な特徴**:
- **読み取り専用**: 開発エージェントは参照するのみで、変更しない
- **品質基準**: コーディングスタイル、アーキテクチャパターン、命名規則の模範
- **テンプレート元**: 開発エージェントがテンプレート生成時に参照

### 3.4 `sourcecode/` - 生成コード

**役割**: 開発エージェントが生成するターゲットアプリケーションの配置先

**構造** (`groundTruth/`と同一構造):

```
sourcecode/
├── parent/
│   └── pom.xml               # groundTruth/parent/pom.xmlを参照して生成
│
├── common/
│   ├── pom.xml
│   └── src/main/java/
│       └── com/example/common/
│           └── generated/    # groundTruth/common/のエンティティをコピー
│               └── model/
│
└── web/
    ├── pom.xml
    ├── src/main/java/
    │   └── com/example/web/
    │       ├── api/          # 開発エージェントが生成
    │       │   └── {entity}/
    │       │       ├── controller/
    │       │       ├── request/
    │       │       └── response/
    │       └── {entity}/
    │           ├── service/  # 開発エージェントが生成
    │           └── mapper/   # 開発エージェントが生成
    ├── src/main/resources/
    │   ├── application.properties
    │   └── com/example/web/{entity}/mapper/  # MyBatis XML
    └── src/test/java/
```

**生成ルール**:
- `parent/` と `common/` は `groundTruth/` からコピー
- `web/` 配下の Controller、Service、Mapperは開発エージェントが生成
- 生成後に `mvn compile`、`mvn test`、ArchUnit検証を実行

### 3.5 `.claude/` - 開発エージェント定義

**役割**: Claude Code Skills および Slash Commands の定義

**構造**:

```
.claude/
├── commands/                       # Slash Commands
│   ├── scaffolding.md             # プロジェクト初期化コマンド
│   └── usecase-add.md             # ユースケース追加コマンド
│
└── skills/                         # Skills定義
    ├── scaffolding-skill/
    │   ├── SKILL.md               # Skill定義（YAML frontmatter）
    │   ├── templates/             # テンプレートファイル
    │   │   ├── pom.xml.template
    │   │   └── application.properties.template
    │   └── scripts/               # Pythonスクリプト
    │       └── generate_project.py
    │
    ├── controller-skill/
    │   ├── SKILL.md
    │   ├── templates/
    │   │   ├── CreateController.java.template
    │   │   ├── UpdateController.java.template
    │   │   ├── DeleteController.java.template
    │   │   ├── SearchController.java.template
    │   │   └── DetailController.java.template
    │   └── scripts/
    │       └── generate_controller.py
    │
    ├── service-skill/
    │   ├── SKILL.md
    │   ├── templates/
    │   │   ├── SimpleCrudService.java.template
    │   │   └── ComplexService.java.template
    │   └── scripts/
    │       ├── generate_service.py
    │       └── inject_llm_logic.py
    │
    ├── mapper-skill/
    │   ├── SKILL.md
    │   ├── templates/
    │   │   ├── Mapper.java.template
    │   │   ├── InsertMapper.xml.template
    │   │   ├── UpdateMapper.xml.template
    │   │   ├── DeleteMapper.xml.template
    │   │   └── SelectMapper.xml.template
    │   └── scripts/
    │       └── generate_mapper.py
    │
    └── validation-skill/
        ├── SKILL.md
        └── scripts/
            └── validate.py
```

**ファイル命名規則**:
- Slash Commands: `{command-name}.md`
- Skills: `{skill-name}-skill/SKILL.md`
- Templates: `{ComponentType}.java.template` または `{Operation}Mapper.xml.template`
- Scripts: `generate_{component}.py`

### 3.6 `nextjs-proman-frontend/` - フロントエンドアプリケーション

**役割**: プロジェクト管理システムのフロントエンド（Next.js）

**構造**:

```
nextjs-proman-frontend/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── (routes)/         # ルーティング
│   ├── components/           # Reactコンポーネント
│   │   ├── ui/              # UIコンポーネント（shadcn/ui）
│   │   └── features/        # 機能別コンポーネント
│   ├── lib/                 # ユーティリティ、API呼び出し
│   └── middleware.ts        # Next.js Middleware
│
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

**技術スタック**:
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui

### 3.7 `開発ガイド/` - 開発プロセスガイド

**役割**: 開発工程別のガイドライン（手動開発プロセス用）

**構造**:

```
開発ガイド/
├── PGUT工程/                 # プログラミング・ユニットテスト工程
│   ├── pg/                  # プログラミングガイド
│   ├── ut/                  # ユニットテストガイド
│   ├── style-guide/         # コーディングスタイルガイド
│   ├── バージョン管理ルール.md
│   └── 開発環境構築ガイド.md
│
├── 設計工程/
│   ├── コード設計の進め方.md
│   ├── スクリーンショットの取得方法.md
│   ├── ドメイン定義の進め方.md
│   └── 設計工程におけるテスト準備.md
│
├── 要件定義工程/
│   └── 画面モックアップ作成ガイド.md
│
└── README.md
```

**注意**: このディレクトリは**従来の手動開発プロセス**用のガイドである。開発エージェントを用いた自動生成プロセスでは `docs/` を参照する。

### 3.8 `設計書/` - プロジェクト固有の設計書

**役割**: 各サブシステムの詳細設計書（画面設計、API設計、ER図等）

**構造**:

```
設計書/
├── A1_プロジェクト管理システム/
│   ├── 010_要件定義/
│   │   ├── 画面一覧.xlsx
│   │   └── ユースケース図.drawio
│   ├── 020_方式設計/
│   │   ├── システム構成図.drawio
│   │   └── データベース設計書.xlsx
│   ├── 030_アプリ設計/
│   │   ├── 画面設計書/
│   │   ├── API設計書/
│   │   └── テーブル定義書/
│   ├── 080_ツール/
│   └── 100_レビュー記録/
│
├── B1_顧客管理システム/
│   └── 030_アプリ設計/
│
├── README.md
└── サンプルプロジェクトのセキュリティ対応表.xlsx
```

**命名規則**:
- サブシステムディレクトリ: `{ID}_{システム名}/`
- 工程フォルダ: `{番号}_{工程名}/`

---

## 4. ファイル配置ルール

### 4.1 ドキュメント配置ルール

| ドキュメント種類 | 配置先 | 形式 | 例 |
|---------------|--------|------|-----|
| **永続的ドキュメント** | `docs/` | Markdown | `docs/product-requirements.md` |
| **作業単位のドキュメント** | `.steering/YYYYMMDD-task/` | Markdown | `.steering/20250115-add-tag-feature/requirements.md` |
| **開発プロセスガイド** | `開発ガイド/` | Markdown | `開発ガイド/PGUT工程/バージョン管理ルール.md` |
| **プロジェクト設計書** | `設計書/{システム名}/{工程}/` | Excel, Drawio | `設計書/A1_プロジェクト管理システム/030_アプリ設計/` |

### 4.2 コード配置ルール

| コード種類 | 配置先 | 生成方法 | 例 |
|----------|--------|---------|-----|
| **Ground Truth** | `groundTruth/web/` | 手動実装（高品質参照用） | `groundTruth/web/src/main/java/.../controller/ProjectCreateController.java` |
| **生成コード（Controller）** | `sourcecode/web/src/main/java/.../api/{entity}/controller/` | 開発エージェント（controller-skill） | `sourcecode/web/src/main/java/.../api/project/controller/ProjectCreateController.java` |
| **生成コード（Service）** | `sourcecode/web/src/main/java/.../{entity}/service/` | 開発エージェント（service-skill） | `sourcecode/web/src/main/java/.../project/service/ProjectCreateService.java` |
| **生成コード（Mapper）** | `sourcecode/web/src/main/java/.../{entity}/mapper/` | 開発エージェント（mapper-skill） | `sourcecode/web/src/main/java/.../project/mapper/ProjectCreateMapper.java` |
| **MyBatis XML** | `sourcecode/web/src/main/resources/.../{entity}/mapper/` | 開発エージェント（mapper-skill） | `sourcecode/web/src/main/resources/.../project/mapper/ProjectCreateMapper.xml` |
| **テストコード** | `sourcecode/web/src/test/java/` | 手動実装またはスケルトン生成 | `sourcecode/web/src/test/java/.../ProjectCreateServiceTest.java` |

**パッケージ命名規則**:
```
com.example.{module}.api.{entity}.controller   # Controller層
com.example.{module}.api.{entity}.request      # リクエストDTO
com.example.{module}.api.{entity}.response     # レスポンスDTO
com.example.{module}.{entity}.service          # Service層
com.example.{module}.{entity}.mapper           # Mapper層（MyBatis）
```

**例**:
- `com.example.web.api.project.controller.ProjectCreateController`
- `com.example.web.project.service.ProjectCreateService`
- `com.example.web.project.mapper.ProjectCreateMapper`

### 4.3 テンプレート配置ルール

| テンプレート種類 | 配置先 | 命名規則 | 例 |
|---------------|--------|---------|-----|
| **Controller** | `.claude/skills/controller-skill/templates/` | `{Operation}Controller.java.template` | `CreateController.java.template` |
| **Service** | `.claude/skills/service-skill/templates/` | `{Type}Service.java.template` | `SimpleCrudService.java.template` |
| **Mapper** | `.claude/skills/mapper-skill/templates/` | `Mapper.java.template` | `Mapper.java.template` |
| **MyBatis XML** | `.claude/skills/mapper-skill/templates/` | `{Operation}Mapper.xml.template` | `InsertMapper.xml.template` |

**プレースホルダー形式**: Mustache形式 `{{VARIABLE_NAME}}`

### 4.4 設定ファイル配置ルール

| 設定ファイル | 配置先 | 内容 |
|------------|--------|------|
| **Maven親POM** | `groundTruth/parent/pom.xml` | 依存関係管理、プラグイン設定 |
| **Webモジュール POM** | `groundTruth/web/pom.xml` | Webモジュール固有の依存関係 |
| **application.properties** | `groundTruth/web/src/main/resources/` | Spring Boot設定 |
| **Checkstyle** | `groundTruth/static-analysis/checkstyle/` | コードスタイル検証ルール |
| **SpotBugs** | `groundTruth/static-analysis/spotbugs/` | バグ検出ルール |
| **Docker Compose** | `groundTruth/compose.yml` | PostgreSQL起動設定 |

---

## 5. 命名規則

### 5.1 ディレクトリ命名規則

| ディレクトリ種類 | 命名規則 | 例 |
|---------------|---------|-----|
| **ステアリングディレクトリ** | `YYYYMMDD-{kebab-case-task-name}` | `20250115-add-tag-feature` |
| **Skillディレクトリ** | `{skill-name}-skill` | `controller-skill` |
| **エンティティディレクトリ** | `{entity-name-lowercase}` | `project`, `client` |
| **Javaパッケージ** | `{module}.{layer}.{entity}` | `web.api.project`, `web.project.service` |

### 5.2 ファイル命名規則

| ファイル種類 | 命名規則 | 例 |
|------------|---------|-----|
| **Markdownドキュメント** | `{kebab-case}.md` | `product-requirements.md` |
| **Javaクラス** | `{EntityName}{Operation}{Layer}.java` | `ProjectCreateController.java` |
| **MyBatis XML** | `{EntityName}{Operation}Mapper.xml` | `ProjectCreateMapper.xml` |
| **テンプレート** | `{ComponentType}.java.template` | `CreateController.java.template` |
| **Pythonスクリプト** | `{snake_case}.py` | `generate_controller.py` |
| **Slash Command** | `{command-name}.md` | `usecase-add.md` |

### 5.3 変数命名規則（テンプレート内）

| 変数種類 | 命名規則 | 例 |
|---------|---------|-----|
| **プレースホルダー** | `{{UPPER_SNAKE_CASE}}` | `{{ENTITY_NAME}}` |
| **条件分岐** | `{{#VARIABLE}}...{{/VARIABLE}}` | `{{#HAS_TRANSACTION_TOKEN}}...{{/HAS_TRANSACTION_TOKEN}}` |
| **否定条件** | `{{^VARIABLE}}...{{/VARIABLE}}` | `{{^READONLY}}...{{/READONLY}}` |

---

## 6. 開発ワークフロー

### 6.1 初回セットアップ時

```mermaid
flowchart TD
    A[リポジトリクローン] --> B[docs/ 作成<br/>永続的ドキュメント6点]
    B --> C[.steering/YYYYMMDD-initial-implementation/ 作成]
    C --> D[requirements.md, design.md, tasklist.md 作成]
    D --> E[開発エージェント実行:<br/>/scaffolding]
    E --> F[sourcecode/ 生成]
    F --> G[/usecase-add 実行]
    G --> H[Controller, Service, Mapper 生成]
    H --> I[検証: mvn compile + test]
```

### 6.2 機能追加・修正時

```mermaid
flowchart TD
    A[新しい作業開始] --> B{基本設計に影響?}
    B -->|Yes| C[docs/ 更新]
    B -->|No| D[新しいステアリングディレクトリ作成<br/>.steering/YYYYMMDD-task/]
    C --> D
    D --> E[requirements.md, design.md, tasklist.md 作成]
    E --> F[ユーザー承認]
    F --> G[開発エージェント実行:<br/>/usecase-add]
    G --> H[コード生成]
    H --> I[検証: mvn compile + test + ArchUnit]
    I --> J[コミット]
```

---

## 7. 依存関係と参照関係

### 7.1 ドキュメント間の依存関係

```mermaid
graph LR
    A[glossary.md<br/>用語定義] --> B[product-requirements.md<br/>プロダクト要求]
    B --> C[functional-design.md<br/>機能設計]
    C --> D[architecture.md<br/>技術仕様]
    D --> E[repository-structure.md<br/>リポジトリ構造]
    E --> F[development-guidelines.md<br/>開発ガイドライン]

    C -.参照.-> G[.claude/skills/<br/>Skills定義]
    D -.参照.-> G

    style A fill:#e1f5ff
    style B fill:#e1f5ff
    style C fill:#e1f5ff
    style D fill:#e1f5ff
    style E fill:#e1f5ff
    style F fill:#e1f5ff
    style G fill:#fce4ec
```

### 7.2 コード間の依存関係

```mermaid
graph TB
    A[groundTruth/parent/pom.xml<br/>依存関係管理] --> B[groundTruth/common/<br/>共通モジュール]
    A --> C[groundTruth/web/<br/>REST API実装]
    B --> C

    C -.参照.-> D[.claude/skills/<br/>開発エージェント]

    D -.生成.-> E[sourcecode/parent/<br/>生成POM]
    D -.コピー.-> F[sourcecode/common/<br/>共通モジュール]
    D -.生成.-> G[sourcecode/web/<br/>生成REST API]

    E --> F
    E --> G
    F --> G

    style A fill:#d4edda
    style B fill:#d4edda
    style C fill:#d4edda
    style D fill:#fce4ec
    style E fill:#f0f0f0
    style F fill:#f0f0f0
    style G fill:#f0f0f0
```

---

## 8. バージョン管理

### 8.1 .gitignore設定

**除外対象**:
- `target/` - Mavenビルド成果物
- `node_modules/` - Node.jsパッケージ
- `*.iml`, `.idea/` - IntelliJ IDEA設定
- `.DS_Store` - macOS システムファイル
- `*.log` - ログファイル
- `.env` - 環境変数ファイル

**追跡対象**:
- `docs/` - 永続的ドキュメント
- `.steering/` - 作業単位のドキュメント
- `groundTruth/` - Ground Truth実装
- `.claude/` - 開発エージェント定義
- `sourcecode/` - 生成コード（成果物も含む）

### 8.2 コミット単位

| コミット種類 | 対象ファイル | 例 |
|------------|------------|-----|
| **ドキュメント追加** | `docs/`, `.steering/` | `Add product requirements document` |
| **Skill追加・更新** | `.claude/skills/` | `Add controller-skill with templates` |
| **Ground Truth更新** | `groundTruth/web/` | `Add JWT authentication filter` |
| **生成コード** | `sourcecode/web/` | `Generate ProjectCreate usecase` |
| **設定変更** | `pom.xml`, `application.properties` | `Update Maven dependencies to Spring Boot 3.2.0` |

---

## 9. 注意事項

### 9.1 重要な原則

1. **Ground Truthは読み取り専用**: 開発エージェントは `groundTruth/` を参照するのみで、変更しない
2. **生成コードは上書き可能**: `sourcecode/` 配下は開発エージェントが再生成するため、手動変更は推奨しない
3. **永続的ドキュメントの変更は慎重に**: `docs/` の変更は基本設計に影響するため、慎重に判断する
4. **ステアリングディレクトリは削除しない**: 作業完了後も履歴として保持する
5. **命名規則の統一**: Java、Python、Markdownそれぞれの命名規則を厳守する

### 9.2 開発エージェント利用時の注意

- **参照パス**: 開発エージェントは相対パスではなく絶対パスを使用する
- **テンプレート変数**: `{{VARIABLE_NAME}}` 形式を厳守する
- **プレースホルダー重複**: 同一テンプレート内で同じプレースホルダーを複数回使用する場合、全て同一値に置換される
- **LLM注入ポイント**: `// LLM_INJECTION_POINT_START` と `// LLM_INJECTION_POINT_END` の間にLLM生成コードが挿入される

### 9.3 フロントエンドとの連携

- フロントエンド（`nextjs-proman-frontend/`）は `sourcecode/web/` のREST APIを呼び出す
- API仕様は `設計書/A1_プロジェクト管理システム/030_アプリ設計/API設計書/` で管理
- OpenAPI 3.0仕様は `/swagger-ui.html` で確認可能

---

## 付録

### A. ディレクトリツリー（完全版）

```
fintan-spring-sample-extends/
├── docs/                                          # 永続的ドキュメント
│   ├── product-requirements.md
│   ├── functional-design.md
│   ├── architecture.md
│   ├── repository-structure.md
│   ├── development-guidelines.md
│   └── glossary.md
│
├── .steering/                                     # 作業単位のドキュメント
│   ├── 20250103-initial-implementation/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasklist.md
│   └── 20250115-add-tag-feature/
│       ├── requirements.md
│       ├── design.md
│       └── tasklist.md
│
├── groundTruth/                                   # Ground Truth（正解実装）
│   ├── parent/
│   │   └── pom.xml
│   ├── common/
│   │   ├── pom.xml
│   │   └── src/main/java/com/example/common/
│   │       ├── generated/model/                  # エンティティ
│   │       └── validation/                       # Nablarchバリデーション
│   ├── web/
│   │   ├── pom.xml
│   │   ├── src/main/java/com/example/web/
│   │   │   ├── api/{entity}/                     # REST API
│   │   │   │   ├── controller/
│   │   │   │   ├── request/
│   │   │   │   └── response/
│   │   │   ├── {entity}/                         # ビジネスロジック
│   │   │   │   ├── service/
│   │   │   │   └── mapper/
│   │   │   └── common/                           # 共通機能
│   │   │       ├── jwt/
│   │   │       ├── token/
│   │   │       └── config/
│   │   ├── src/main/resources/
│   │   │   ├── application.properties
│   │   │   └── com/example/web/{entity}/mapper/  # MyBatis XML
│   │   └── src/test/java/
│   ├── api/
│   ├── batch/
│   ├── static-analysis/
│   │   ├── checkstyle/
│   │   └── spotbugs/
│   └── compose.yml
│
├── sourcecode/                                    # 生成コード
│   ├── parent/
│   ├── common/
│   └── web/                                       # groundTruth/web/と同一構造
│
├── .claude/                                       # 開発エージェント定義
│   ├── commands/
│   │   ├── scaffolding.md
│   │   └── usecase-add.md
│   └── skills/
│       ├── scaffolding-skill/
│       ├── controller-skill/
│       ├── service-skill/
│       ├── mapper-skill/
│       └── validation-skill/
│
├── nextjs-proman-frontend/                        # フロントエンド
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   ├── package.json
│   └── tsconfig.json
│
├── 開発ガイド/                                     # 開発プロセスガイド
│   ├── PGUT工程/
│   ├── 設計工程/
│   └── 要件定義工程/
│
├── 設計書/                                        # プロジェクト固有の設計書
│   ├── A1_プロジェクト管理システム/
│   │   ├── 010_要件定義/
│   │   ├── 020_方式設計/
│   │   ├── 030_アプリ設計/
│   │   ├── 080_ツール/
│   │   └── 100_レビュー記録/
│   └── B1_顧客管理システム/
│
├── CLAUDE.md                                      # 開発プロセス標準ルール
├── README.md
└── CHANGELOG.md
```

---

**以上、リポジトリ構造定義書**
