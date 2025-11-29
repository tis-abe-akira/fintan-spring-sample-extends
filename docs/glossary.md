# ユビキタス言語定義 (Glossary)

## 本ドキュメントの方針

このglossaryは、**このプロジェクト固有の用語**のみを定義します。
一般的な技術用語（Spring Boot、MyBatis、JWT等）は公式ドキュメントを参照してください。

**含めるもの**:
- プロジェクト固有の概念（開発エージェント、ターゲットアプリ、Ground Truth等）
- プロジェクト固有のドキュメント分類（永続的ドキュメント、ステアリングドキュメント）
- プロジェクト固有のパターン・アプローチ（Template + LLM Hybrid等）
- ドメイン用語（Project、Client等のビジネス用語）

**含めないもの**:
- 一般的な技術用語（フレームワーク、ライブラリ、ツール名）
- 一般的なアーキテクチャパターン（3層アーキテクチャ、MVC等）
- 一般的なデザインパターン（楽観的ロック、トランザクション等）

---

## メタレベル用語（開発エージェント関連）

### 開発エージェント (Development Agent)
このリポジトリで構築するAIエージェント（Claude Code）。
ドキュメントを読み取り、ターゲットアプリを段階的に構築する役割を持つ。

**英語**: Development Agent
**日本語**: 開発エージェント
**文脈**: エージェントのワークフロー、プロセス設計、ドキュメント生成ロジックなど

**関連用語**:
- AIビルダー
- 構築エージェント
- Claude Code

---

### ターゲットアプリ (Target Application)
開発エージェントが構築する成果物であるSpring Boot REST APIアプリケーション。
`groundTruth/`ディレクトリに正解実装が格納されている。

**英語**: Target Application
**日本語**: ターゲットアプリ、ターゲットアプリケーション
**文脈**: アプリケーションのアーキテクチャ、レイヤー構造、ドメイン設計など

**関連用語**:
- RestAPI成果物
- アプリケーション本体
- 成果物アプリ

---

### Ground Truth
ターゲットアプリの正解実装。`groundTruth/`ディレクトリに格納されている。
開発エージェントの出力品質を評価するための基準となる。

**英語**: Ground Truth
**日本語**: グラウンドトゥルース、正解実装、基準実装
**文脈**: ベンチマーク、品質評価、実装比較

---

## アプリケーションレベル用語（ターゲットアプリ関連）

### 永続的ドキュメント (Persistent Documents)
`docs/`ディレクトリに配置される、ターゲットアプリ全体の設計を定義するドキュメント。
アプリケーションの基本設計や方針が変わらない限り更新されない。

**英語**: Persistent Documents
**日本語**: 永続的ドキュメント
**配置**: `docs/`

**含まれるドキュメント**:
- product-requirements.md
- functional-design.md
- architecture.md
- repository-structure.md
- development-guidelines.md
- glossary.md

---

### 作業単位のドキュメント (Steering Documents)
`.steering/[YYYYMMDD]-[開発タイトル]/`ディレクトリに配置される、特定の開発作業における要求・設計を定義するドキュメント。
作業完了後は参照用として保持されるが、新しい作業では新しいディレクトリを作成する。

**英語**: Steering Documents, Work Unit Documents
**日本語**: 作業単位のドキュメント、ステアリングドキュメント
**配置**: `.steering/[YYYYMMDD]-[開発タイトル]/`

**含まれるドキュメント**:
- requirements.md
- design.md
- tasklist.md

---

## 開発エージェント固有の用語

### Template + Pythonスクリプト方式
このプロジェクト固有のコード生成方式。
`.java.template` ファイルに `{{PLACEHOLDER}}` 形式のプレースホルダーを記述し、Pythonスクリプトで置換してJavaコードを生成する。

**特徴**:
- プレースホルダー形式: Mustache形式 `{{VARIABLE_NAME}}`
- 置換スクリプト: Python 3.8+
- 配置先: `.claude/skills/{skill-name}/templates/`

**例**:
```java
// CreateController.java.template
public class {{ENTITY_NAME}}{{OPERATION}}Controller {
    private final {{SERVICE_NAME}} service;
    // ...
}
```

Pythonスクリプトが `{{ENTITY_NAME}}` を `Project`、`{{OPERATION}}` を `Create` に置換して `ProjectCreateController.java` を生成する。

---

### Template + LLM Hybrid
このプロジェクト固有のコード生成パターン。
決定論的な部分（90%）はテンプレート処理で生成し、複雑なビジネスロジック（10-50%）はLLMで生成する。

**2つのモード**:
1. **Template-Only Mode**: シンプルCRUD（Controller、Mapper、simple_crud Service）
   - 100%決定論的
   - < 5秒生成

2. **Template + LLM Mode**: 複雑なビジネスロジック（complex Service）
   - Phase 1: Pythonでクラス骨格生成
   - Phase 2: LLM（Claude Sonnet 4.5, temperature=0.0）でロジック生成
   - Phase 3: Pythonでロジック注入
   - 95%+一貫性
   - < 30秒生成

**参照**: `docs/architecture.md` Section 3.2.2, `docs/functional-design.md` Section 6.4

---

### LLM Injection Point
Template + LLM Hybrid方式でLLM生成コードを挿入する箇所。
`// LLM_INJECTION_POINT_START` と `// LLM_INJECTION_POINT_END` のコメント間にLLM生成コードが注入される。

**英語**: LLM Injection Point
**日本語**: LLM注入ポイント
**用途**: complex Service生成時

**例**:
```java
public void complexLogic(Request request) {
    // LLM_INJECTION_POINT_START
    // ここにLLMが生成したビジネスロジックが挿入される
    // LLM_INJECTION_POINT_END
}
```

---

### Scaffolding Phase
プロジェクト初期構築フェーズ。
`/scaffolding` コマンドで1回のみ実行され、`pom.xml`、`application.properties`、ディレクトリ構造を生成する。

**英語**: Scaffolding Phase
**日本語**: スキャフォールディングフェーズ
**実行頻度**: 1回のみ（プロジェクト作成時）

---

### Usecase-adding Phase
ユースケース追加フェーズ。
`/usecase-add` コマンドで繰り返し実行され、仕様書YAMLからController、Service、Mapperを生成する。

**英語**: Usecase-adding Phase
**日本語**: ユースケース追加フェーズ
**実行頻度**: 繰り返し（各ユースケース実装時）

---

## ドメイン用語

### Project（プロジェクト）
システムで管理する開発プロジェクト。
組織、顧客、期間、予算等の情報を持つ。

**英語**: Project
**日本語**: プロジェクト
**エンティティ**: `Project.java`
**テーブル**: `project`

**主要属性**:
- projectId（プロジェクトID）
- projectName（プロジェクト名）
- projectType（プロジェクト種別）
- projectClass（プロジェクト分類）
- organizationId（組織ID）
- clientId（顧客ID）
- projectStartDate（開始日）
- projectEndDate（終了日）
- versionNo（バージョン番号）

---

### Client（顧客）
プロジェクトを発注する顧客企業。

**英語**: Client
**日本語**: 顧客、クライアント
**エンティティ**: `Client.java`
**テーブル**: `client`

---

### Organization（組織）
プロジェクトを実施する組織（部門）。

**英語**: Organization
**日本語**: 組織、部門
**エンティティ**: `Organization.java`
**テーブル**: `organization`

---

### User（ユーザー）
システムを利用するユーザー。
プロジェクトマネージャー、プロジェクトリーダー等の役割を持つ。

**英語**: User
**日本語**: ユーザー、利用者
**エンティティ**: `Users.java`（予約語のためUsers）
**テーブル**: `users`

---

## プロジェクト固有の命名規則

### ステアリングディレクトリ命名規則
このプロジェクト固有のディレクトリ命名パターン。

**形式**: `.steering/[YYYYMMDD]-[開発タイトル]/`

**例**:
- `.steering/20250103-initial-implementation/`
- `.steering/20250115-add-tag-feature/`
- `.steering/20250120-fix-filter-bug/`

**ルール**:
- 日付は YYYYMMDD 形式
- 開発タイトルはケバブケース（小文字、ハイフン区切り）
- 簡潔で内容を表す名前

---

### Java クラス命名パターン
このプロジェクト固有のJavaクラス命名パターン。

**形式**: `{Entity}{Operation}{Layer}`

**例**:
- `ProjectCreateController` - Projectエンティティ、Create操作、Controller層
- `ProjectCreateService` - Projectエンティティ、Create操作、Service層
- `ProjectCreateMapper` - Projectエンティティ、Create操作、Mapper層

**操作名**:
- `Create` - 登録
- `Update` - 更新
- `Delete` - 削除
- `Search` - 検索（一覧取得）
- `Detail` - 詳細取得

---

### 仕様書YAML
ユースケース実装のための仕様書。このプロジェクト固有のYAML構造を持つ。

**配置**: `docs/specs/{entity}-{operation}.yaml`

**主要セクション**:
```yaml
usecase:              # ユースケース定義
  name: project-create
  entity: Project     # エンティティ名
  operation: create   # 操作種別
  http_method: POST
  path: /api/projects

request:              # リクエスト仕様
  dto: ProjectCreateRequest
  fields: [...]

response:             # レスポンス仕様
  status: 201
  dto: null

transaction:          # トランザクション設定
  token_required: true
  readonly: false

business_logic:       # ビジネスロジック仕様
  type: simple_crud   # または complex
  custom_logic: null

optimistic_lock:      # 楽観ロック設定
  enabled: true
  field: versionNo
  initial_value: 1

data_access:          # データアクセス仕様
  mapper_method: insertProject
  sql_type: insert
```

**参照**: `docs/functional-design.md` Section 4.3

---
