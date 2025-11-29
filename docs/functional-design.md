# 開発エージェント 機能設計書

## 1. 概要

### 1.1 本ドキュメントの目的

本ドキュメントは、開発エージェント（Claude Code）の機能設計を詳細に定義する。
開発エージェントは、YAML形式の仕様書を読み取り、Spring Boot + Nablarch REST APIアプリケーション（ターゲットアプリ）のユースケース実装を自動生成する。

**主要目的**:
- Claude Code Skills および Slash Commands を用いたアーキテクチャ設計
- Scaffoldingフェーズと Usecase-addingフェーズの詳細定義
- テンプレート処理方式（`.java.template` + Pythonスクリプト）とLLM補完の実装方法
- 各Skillの責務、入力仕様、テンプレート変数、出力コードの詳細化
- 処理フロー、起動方法、検証方法の明確化

### 1.2 前提ドキュメント

本ドキュメントは、以下のドキュメントを前提とする：

- **product-requirements.md**: プロダクト要求定義書（ミッション、機能要件、非機能要件）
- **glossary.md**: ユビキタス言語定義（開発エージェント、ターゲットアプリ、Ground Truthなどの用語）

### 1.3 事前条件

開発エージェント実行時には、以下が既に構築済みであることを前提とする：

1. **`groundTruth/parent/`**: Maven親プロジェクト
   - `pom.xml`: Spring Boot、Nablarch、MyBatis、ArchUnitなどの依存関係定義
   - バージョン管理、プラグイン設定

2. **`groundTruth/common/`**: 共通モジュール
   - `src/main/java/com/example/common/generated/model/`: **データベースエンティティ（model）**
   - 例: `Project.java`, `Client.java`, `Organization.java`, `Users.java` など
   - **重要**: 開発エージェントはmodelを生成せず、既存のmodelを利用する

### 1.4 参照実装 (Ground Truth)

本設計書は、`groundTruth/web/`の実装パターンを基準とする。
web/には、以下の複雑な機能が実装されており、開発エージェントが生成すべきコードの品質基準となる：

- **JWT認証**: JwtAuthenticationFilter、JwtTokenProvider
- **トランザクショントークン**: @RestTransactionTokenCheck、begin/commitパターン
- **複雑な検索**: 動的SQL（複数条件、ページネーション、ソート）
- **楽観的ロック**: versionNoフィールドによる排他制御
- **ファイルアップロード/ダウンロード**: 非同期処理、プログレス管理
- **Nablarchドメインバリデーション**: @Domain、@Required
- **3層アーキテクチャ**: Controller → Service → Mapper

---

## 2. システム全体アーキテクチャ

### 2.1 全体構成図

```mermaid
graph TB
    subgraph "入力"
        A[ユーザー指示<br/>claude -p '...']
        B[仕様書YAML]
    end

    subgraph "Claude Code"
        C[Slash Command<br/>/scaffolding or /usecase-add]
        D[Controller Skill]
        E[Service Skill]
        F[Mapper Skill]
        G[Validation Skill]
    end

    subgraph "テンプレート処理"
        H[.java.template]
        I[Pythonスクリプト<br/>{{PLACEHOLDER}}置換]
    end

    subgraph "LLM補完"
        J[Claude API]
        K[groundTruth/web/参照]
    end

    subgraph "出力"
        L[Controller.java]
        M[Service.java<br/>ビジネスロジック含む]
        N[Mapper.java + XML]
    end

    A --> C
    B --> C
    C --> D
    C --> E
    C --> F

    D --> H
    E --> H
    F --> H
    H --> I

    E -.ビジネスロジック.-> J
    J -.参照.-> K

    I --> L
    I --> M
    I --> N
    J --> M

    M --> G
    L --> G
    N --> G
```

### 2.2 コンポーネント一覧

| コンポーネント | 種類 | 責務 | 実装技術 |
|--------------|------|------|----------|
| **Slash Commands** | Claude Code | ユーザー指示の受付、Skills起動の入り口 | `.claude/commands/*.md` |
| **Skills** | Claude Code | 各レイヤーのコード生成、テンプレート処理、LLM呼び出し | `.claude/skills/*/SKILL.md` |
| **Templates** | ファイル | Javaコードの雛形（`{{PLACEHOLDER}}`含む） | `.java.template` |
| **Python Scripts** | スクリプト | プレースホルダー置換、LLMロジック注入 | `.py` |
| **Claude API** | LLM | 複雑なビジネスロジック生成 | Sonnet 4.5 |
| **Validator** | Skill | コンパイル、ArchUnit、Checkstyle、テスト実行 | Maven、JUnit |

### 2.3 2フェーズの処理フロー

```mermaid
sequenceDiagram
    participant User as ユーザー
    participant SC as Slash Command
    participant Skill as Skills
    participant TE as Template Engine
    participant LLM as Claude API

    Note over User,LLM: フェーズ1: Scaffolding（1回のみ）
    User->>SC: claude -p "プロジェクト初期化"
    SC->>Skill: /scaffolding起動
    Skill->>TE: pom.xml, application.properties生成
    TE->>User: プロジェクト構造完成

    Note over User,LLM: フェーズ2: Usecase-adding（繰り返し）
    User->>SC: claude -p "projectを登録する。仕様: spec.yaml"
    SC->>Skill: /usecase-add起動

    par Controller生成
        Skill->>TE: Controller.java.template処理
        TE->>Skill: ProjectCreateController.java
    and Service生成（テンプレート部分）
        Skill->>TE: Service.java.template処理<br/>（TODOマーカー含む）
        TE->>Skill: ProjectCreateService.java（骨格）
    and Mapper生成
        Skill->>TE: Mapper.java.template + XML処理
        TE->>Skill: ProjectCreateMapper.java + XML
    end

    Skill->>LLM: ビジネスロジック生成依頼<br/>（groundTruth/web/参照）
    LLM->>Skill: ビジネスロジックコード返却
    Skill->>Skill: ServiceのTODOマーカーをロジックで置換

    Skill->>Skill: 検証実行（コンパイル、テスト）
    Skill->>User: 実装完了報告
```

---

## 3. フェーズ1: Scaffolding

### 3.1 概要

**実行タイミング**: プロジェクト作成時に1回のみ

**目的**: Spring Boot REST APIプロジェクトの骨格を構築

**起動方法**:
```bash
claude -p "新しいREST APIプロジェクトを初期化してください"
```

### 3.2 Scaffolding Slash Command

**ファイル**: `.claude/commands/scaffolding.md`

```markdown
---
name: scaffolding
description: Spring Boot REST APIプロジェクトの初期構築を行う
---

# Scaffolding Command

プロジェクトの初期構築を実行します。

## 実行手順

1. scaffolding-skillを起動
2. プロジェクト構造を確認
3. 検証実行
```

### 3.3 Scaffolding Skill

**ファイル**: `.claude/skills/scaffolding-skill/SKILL.md`

```yaml
---
name: scaffolding-skill
description: pom.xml、application.properties、ディレクトリ構造を生成する。groundTruth/parent/とgroundTruth/common/を参照し、新しいモジュール用の設定ファイルを作成する。
allowed-tools: Read, Write, Bash
---

# Scaffolding Skill

## Instructions

1. groundTruth/parent/pom.xmlを読み込み、新モジュールのpom.xmlを生成
2. groundTruth/web/src/main/resources/application.propertiesを参照し、新モジュール用に生成
3. パッケージ構造に合わせたディレクトリを作成
   - src/main/java/com/example/{module}/api/
   - src/main/java/com/example/{module}/api/{entity}/controller/
   - src/main/java/com/example/{module}/api/{entity}/request/
   - src/main/java/com/example/{module}/api/{entity}/response/
   - src/main/java/com/example/{module}/{entity}/service/
   - src/main/java/com/example/{module}/{entity}/mapper/
   - src/main/resources/com/example/{module}/{entity}/mapper/
   - src/test/java/
4. mvn compileで検証

## Templates

- templates/pom.xml.template
- templates/application.properties.template

## Output

- {module}/pom.xml
- {module}/src/main/resources/application.properties
- ディレクトリ構造
```

### 3.4 生成成果物

| ファイル | 内容 | テンプレート |
|---------|------|------------|
| `pom.xml` | Maven設定、parent参照、common依存関係 | `pom.xml.template` |
| `application.properties` | データソース、MyBatis設定 | `application.properties.template` |
| `src/main/java/...` | パッケージディレクトリ構造 | - |

---

## 4. フェーズ2: Usecase-adding

### 4.1 概要

**実行タイミング**: 各ユースケース実装時（繰り返し実行）

**目的**: 指定されたユースケースのController、Service、Mapperを生成

**起動方法**:
```bash
claude -p "projectを登録するユースケースを実装してください。仕様書: docs/specs/project-create.yaml"
```

### 4.2 Usecase-add Slash Command

**ファイル**: `.claude/commands/usecase-add.md`

```markdown
---
name: usecase-add
description: ユースケース実装を追加する。仕様書YAMLを読み取り、Controller、Service、Mapperを生成する。
---

# Usecase-add Command

## 実行手順

1. 仕様書YAMLを読み込み
2. controller-skill、service-skill、mapper-skillを順次起動
3. validation-skillで検証
4. 完了報告

## 入力

- 仕様書YAMLパス（例: docs/specs/project-create.yaml）

## 出力

- Controller.java
- Service.java（ビジネスロジック含む）
- Mapper.java + Mapper.xml
```

### 4.3 仕様書YAML形式

**ファイル**: `docs/specs/project-create.yaml`

```yaml
# ユースケース定義
usecase:
  name: project-create
  description: プロジェクトを登録する
  entity: Project  # groundTruth/common/generated/model/Project.javaを参照
  operation: create
  http_method: POST
  path: /api/projects
  module: web  # 生成先モジュール

# リクエスト/レスポンス
request:
  dto: ProjectCreateRequest
  fields:
    - name: projectName
      type: String
      required: true
      domain: projectName
    - name: projectType
      type: String
      required: true
      domain: projectType
    - name: projectClass
      type: String
      required: true
      domain: projectClass
    - name: organizationId
      type: Integer
      required: true
      domain: organizationId
    - name: clientId
      type: Integer
      required: true
      domain: clientId
    - name: projectManager
      type: String
      required: true
      domain: userName
    - name: projectLeader
      type: String
      required: true
      domain: userName
    - name: projectStartDate
      type: LocalDate
      required: true
    - name: projectEndDate
      type: LocalDate
      required: true
    - name: sales
      type: Integer
      domain: amountOfMoney
    - name: note
      type: String
      domain: note

response:
  status: 201
  dto: null  # void（Controllerは201のみ返す）

# トランザクション設定
transaction:
  token_required: true  # トランザクショントークン必須
  readonly: false

# ビジネスロジック
business_logic:
  type: simple_crud  # simple_crud or complex
  custom_logic: null  # シンプルCRUDなのでnull
  validations:
    - type: required
      fields: [projectName, projectType, projectClass, organizationId, clientId, projectManager, projectLeader, projectStartDate, projectEndDate]

# 楽観ロック
optimistic_lock:
  enabled: true
  field: versionNo
  initial_value: 1

# データアクセス
data_access:
  mapper_method: insertProject
  sql_type: insert
```

---

## 5. Controller Skill

### 5.1 Skill定義

**ファイル**: `.claude/skills/controller-skill/SKILL.md`

```yaml
---
name: controller-skill
description: REST APIのControllerクラスを生成する。仕様書YAMLのhttpメソッド、パス、リクエスト/レスポンスDTOに基づいて、テンプレートから生成する。トランザクショントークンの設定も含む。
allowed-tools: Read, Write
---

# Controller Skill

## Instructions

1. 仕様書YAMLを読み込む
2. 操作タイプを判定（create, update, delete, search, detail）
3. 対応するテンプレートを選択
   - create: CreateController.java.template
   - update: UpdateController.java.template
   - delete: DeleteController.java.template
   - search: SearchController.java.template
   - detail: DetailController.java.template
4. テンプレート変数マップを作成
5. Pythonスクリプトでプレースホルダー置換
6. 生成されたControllerをファイルに書き込む

## Template Variables

| 変数名 | 説明 | 例 |
|--------|------|-----|
| ENTITY_NAME | エンティティ名（パスカルケース） | Project |
| ENTITY_NAME_LOWER | エンティティ名（キャメルケース） | project |
| PACKAGE_NAME | パッケージ名 | com.example.web.api.project |
| OPERATION | 操作名（パスカルケース） | Create |
| HTTP_METHOD | Spring アノテーション | PostMapping |
| PATH | URLパス | /api/projects |
| REQUEST_DTO | リクエストDTO名 | ProjectCreateRequest |
| RESPONSE_STATUS | HTTPステータスコード | 201 |
| SERVICE_NAME | Service名 | ProjectCreateService |
| HAS_TRANSACTION_TOKEN | トランザクショントークン有無 | true |

## Example

### Input: project-create.yaml
### Output: ProjectCreateController.java
```

### 5.2 テンプレート

**ファイル**: `.claude/skills/controller-skill/templates/CreateController.java.template`

```java
package {{PACKAGE_NAME}}.controller;

import {{PACKAGE_NAME}}.request.{{REQUEST_DTO}};
import {{PACKAGE_NAME}}.service.{{SERVICE_NAME}};
{{#HAS_TRANSACTION_TOKEN}}
import com.example.web.common.token.rest.RestTransactionToken;
import com.example.web.common.token.rest.RestTransactionTokenCheck;
import com.example.web.common.token.rest.RestTransactionTokenManager;
{{/HAS_TRANSACTION_TOKEN}}
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * {{ENTITY_NAME}}{{OPERATION}}コントローラー
 */
@RestController("api{{ENTITY_NAME}}{{OPERATION}}Controller")
@RequestMapping("{{PATH}}")
public class {{ENTITY_NAME}}{{OPERATION}}Controller {

    private final {{SERVICE_NAME}} {{ENTITY_NAME_LOWER}}{{OPERATION}}Service;
{{#HAS_TRANSACTION_TOKEN}}
    private final RestTransactionTokenManager tokenManager;

    public {{ENTITY_NAME}}{{OPERATION}}Controller({{SERVICE_NAME}} {{ENTITY_NAME_LOWER}}{{OPERATION}}Service,
                                                   RestTransactionTokenManager tokenManager) {
        this.{{ENTITY_NAME_LOWER}}{{OPERATION}}Service = {{ENTITY_NAME_LOWER}}{{OPERATION}}Service;
        this.tokenManager = tokenManager;
    }

    /**
     * {{ENTITY_NAME}}{{OPERATION}}開始
     */
    @GetMapping("/create/begin")
    public ResponseEntity<{{ENTITY_NAME}}{{OPERATION}}BeginResponse> begin() {
        RestTransactionToken token = tokenManager.generateToken();
        // 初期データ取得（必要に応じて）
        {{ENTITY_NAME}}{{OPERATION}}BeginResponse response = new {{ENTITY_NAME}}{{OPERATION}}BeginResponse(
                token.getTokenString()
        );
        return ResponseEntity.ok(response);
    }
{{/HAS_TRANSACTION_TOKEN}}

    /**
     * {{ENTITY_NAME}}{{OPERATION}}
     */
    @{{HTTP_METHOD}}
{{#HAS_TRANSACTION_TOKEN}}
    @RestTransactionTokenCheck
    public ResponseEntity<Void> {{OPERATION_LOWER}}(
            @RequestHeader("X-Transaction-Token") String transactionToken,
{{/HAS_TRANSACTION_TOKEN}}
{{^HAS_TRANSACTION_TOKEN}}
    public ResponseEntity<Void> {{OPERATION_LOWER}}(
{{/HAS_TRANSACTION_TOKEN}}
            @RequestBody @Validated {{REQUEST_DTO}} request) {

        {{ENTITY_NAME_LOWER}}{{OPERATION}}Service.{{SERVICE_METHOD}}(request);

        return ResponseEntity.status(HttpStatus.{{RESPONSE_STATUS}}).build();
    }
}
```

### 5.3 Pythonスクリプト

**ファイル**: `.claude/skills/controller-skill/scripts/generate_controller.py`

```python
import yaml
import re

def load_spec(spec_path):
    """仕様書YAMLを読み込む"""
    with open(spec_path, 'r', encoding='utf-8') as f:
        return yaml.safe_load(f)

def load_template(template_path):
    """テンプレートを読み込む"""
    with open(template_path, 'r', encoding='utf-8') as f:
        return f.read()

def create_variable_map(spec):
    """テンプレート変数マップを作成"""
    usecase = spec['usecase']
    request = spec.get('request', {})
    response = spec.get('response', {})
    transaction = spec.get('transaction', {})

    return {
        "ENTITY_NAME": usecase['entity'],
        "ENTITY_NAME_LOWER": to_camel_case(usecase['entity']),
        "PACKAGE_NAME": f"com.example.{usecase['module']}.api.{to_snake_case(usecase['entity'])}",
        "OPERATION": usecase['operation'].capitalize(),
        "OPERATION_LOWER": usecase['operation'],
        "HTTP_METHOD": to_spring_annotation(usecase['http_method']),
        "PATH": usecase['path'],
        "REQUEST_DTO": request.get('dto', f"{usecase['entity']}{usecase['operation'].capitalize()}Request"),
        "RESPONSE_STATUS": response.get('status', 200),
        "SERVICE_NAME": f"{usecase['entity']}{usecase['operation'].capitalize()}Service",
        "SERVICE_METHOD": usecase['operation'],
        "HAS_TRANSACTION_TOKEN": transaction.get('token_required', False)
    }

def replace_placeholders(template, variables):
    """プレースホルダーを置換"""
    result = template
    for key, value in variables.items():
        placeholder = "{{" + key + "}}"
        result = result.replace(placeholder, str(value))

    # 条件分岐処理（Mustache形式）
    result = handle_conditionals(result, variables)
    return result

def handle_conditionals(template, variables):
    """条件分岐を処理（{{#VAR}}...{{/VAR}}）"""
    # {{#HAS_TRANSACTION_TOKEN}}...{{/HAS_TRANSACTION_TOKEN}}の処理
    pattern = r'{{#(\w+)}}(.*?){{/\1}}'

    def replace_conditional(match):
        var_name = match.group(1)
        content = match.group(2)
        if variables.get(var_name, False):
            return content
        return ""

    result = re.sub(pattern, replace_conditional, template, flags=re.DOTALL)

    # {{^HAS_TRANSACTION_TOKEN}}...{{/HAS_TRANSACTION_TOKEN}}の処理（否定）
    pattern_neg = r'{{\^(\w+)}}(.*?){{/\1}}'

    def replace_conditional_neg(match):
        var_name = match.group(1)
        content = match.group(2)
        if not variables.get(var_name, False):
            return content
        return ""

    result = re.sub(pattern_neg, replace_conditional_neg, result, flags=re.DOTALL)

    return result

def to_camel_case(pascal_case):
    """PascalCase -> camelCase"""
    return pascal_case[0].lower() + pascal_case[1:]

def to_snake_case(pascal_case):
    """PascalCase -> snake_case"""
    return re.sub(r'(?<!^)(?=[A-Z])', '_', pascal_case).lower()

def to_spring_annotation(http_method):
    """HTTPメソッド -> Spring アノテーション"""
    mapping = {
        "GET": "GetMapping",
        "POST": "PostMapping",
        "PUT": "PutMapping",
        "DELETE": "DeleteMapping"
    }
    return mapping.get(http_method, "PostMapping")

def generate_controller(spec_path, template_dir, output_path):
    """Controllerを生成"""
    spec = load_spec(spec_path)
    variables = create_variable_map(spec)

    # テンプレート選択
    operation = spec['usecase']['operation']
    template_file = f"{operation.capitalize()}Controller.java.template"
    template_path = f"{template_dir}/{template_file}"

    template = load_template(template_path)
    output = replace_placeholders(template, variables)

    # ファイル出力
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(output)

    print(f"Generated: {output_path}")

if __name__ == "__main__":
    import sys
    if len(sys.argv) != 4:
        print("Usage: python generate_controller.py <spec_yaml> <template_dir> <output_file>")
        sys.exit(1)

    generate_controller(sys.argv[1], sys.argv[2], sys.argv[3])
```

---

## 6. Service Skill

### 6.1 Skill定義

**ファイル**: `.claude/skills/service-skill/SKILL.md`

```yaml
---
name: service-skill
description: Serviceクラスを生成する。シンプルCRUDの場合はテンプレートで生成し、複雑なビジネスロジックが必要な場合はLLMを使用してロジックを実装する。TODOマーカー箇所にLLM生成コードを注入する。
allowed-tools: Read, Write, Bash
---

# Service Skill

## Instructions

1. 仕様書YAMLを読み込む
2. business_logic.typeを判定
   - simple_crud: テンプレートのみで生成
   - complex: テンプレート + LLM補完
3. テンプレート変数マップを作成
4. Pythonスクリプトでプレースホルダー置換
5. business_logic.type == 'complex' の場合:
   - groundTruth/web/の類似Serviceを参照
   - Claude APIでビジネスロジック生成
   - TODOマーカー箇所にロジックを注入
6. 生成されたServiceをファイルに書き込む

## Template Variables

| 変数名 | 説明 | 例 |
|--------|------|-----|
| ENTITY_NAME | エンティティ名 | Project |
| ENTITY_NAME_LOWER | エンティティ名（キャメルケース） | project |
| OPERATION | 操作名 | Create |
| SERVICE_METHOD | Serviceメソッド名 | insertProject |
| MAPPER_NAME | Mapper名 | ProjectCreateMapper |
| MAPPER_METHOD | Mapperメソッド名 | insertProject |
| HAS_OPTIMISTIC_LOCK | 楽観ロック有無 | true |
| VERSION_FIELD | バージョンフィールド名 | versionNo |
| INITIAL_VERSION | 初期バージョン値 | 1 |
| READONLY | readOnly設定 | false |

## LLM Prompt Template

```
あなたはSpring Boot + Nablarch REST APIアプリケーションのService層を実装するエキスパートです。

## 仕様
{business_logic.custom_logic.description}

## デザインパターン
{business_logic.custom_logic.pattern}

## エンティティ
{entity}

## groundTruth参照
以下のファイルを参考に、コーディングスタイル、エラーハンドリング、命名規則を踏襲してください：
{read_ground_truth_service()}

## 出力形式
Javaメソッドのみを出力してください。クラス定義や説明文は不要です。

## 制約
- メソッド名: {business_logic.method_name}
- 引数: {business_logic.parameters}
- 戻り値: {business_logic.return_type}
- 例外処理を含める
```

## Example

### Input: project-create.yaml (simple_crud)
### Output: ProjectCreateService.java（テンプレートのみ）

### Input: project-risk-evaluation.yaml (complex)
### Output: ProjectRiskEvaluationService.java（テンプレート + LLMロジック）
```

### 6.2 テンプレート（simple_crud）

**ファイル**: `.claude/skills/service-skill/templates/SimpleCrudService.java.template`

```java
package {{PACKAGE_NAME}}.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import {{PACKAGE_NAME}}.mapper.{{MAPPER_NAME}};
import {{PACKAGE_NAME}}.dto.{{DTO_NAME}};
import com.example.common.generated.model.{{ENTITY_NAME}};

/**
 * {{ENTITY_NAME}}{{OPERATION}}機能のService
 */
@Service
@Transactional{{#READONLY}}(readOnly = true){{/READONLY}}
public class {{ENTITY_NAME}}{{OPERATION}}Service {

    private final {{MAPPER_NAME}} mapper;

    public {{ENTITY_NAME}}{{OPERATION}}Service({{MAPPER_NAME}} mapper) {
        this.mapper = mapper;
    }

    /**
     * {{ENTITY_NAME}}を{{OPERATION_DESCRIPTION}}する
     */
    public void {{SERVICE_METHOD}}({{DTO_NAME}} dto) {
        {{ENTITY_NAME}} entity = dto.to{{ENTITY_NAME}}();
{{#HAS_OPTIMISTIC_LOCK}}
        entity.set{{VERSION_FIELD}}({{INITIAL_VERSION}}L);
{{/HAS_OPTIMISTIC_LOCK}}
        mapper.{{MAPPER_METHOD}}(entity);
    }
}
```

### 6.3 テンプレート（complex）

**ファイル**: `.claude/skills/service-skill/templates/ComplexService.java.template`

```java
package {{PACKAGE_NAME}}.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import {{PACKAGE_NAME}}.mapper.{{MAPPER_NAME}};
import {{PACKAGE_NAME}}.dto.{{DTO_NAME}};
import com.example.common.generated.model.{{ENTITY_NAME}};

/**
 * {{ENTITY_NAME}}{{OPERATION}}機能のService
 */
@Service
@Transactional
public class {{ENTITY_NAME}}{{OPERATION}}Service {

    private final {{MAPPER_NAME}} mapper;

    public {{ENTITY_NAME}}{{OPERATION}}Service({{MAPPER_NAME}} mapper) {
        this.mapper = mapper;
    }

    /**
     * {{ENTITY_NAME}}を{{OPERATION_DESCRIPTION}}する
     */
    public {{RETURN_TYPE}} {{SERVICE_METHOD}}({{PARAMETERS}}) {
        // TODO: LLMでここにビジネスロジックを実装する
        // LLM_INJECTION_POINT_START
        // LLM_INJECTION_POINT_END

        return result;
    }
}
```

### 6.4 LLMロジック注入スクリプト

**ファイル**: `.claude/skills/service-skill/scripts/inject_llm_logic.py`

```python
import anthropic
import os

def read_ground_truth_service(entity_name):
    """groundTruth/web/から類似Serviceを読み込む"""
    # 類似するServiceファイルを検索
    ground_truth_path = f"groundTruth/web/src/main/java/com/example/web/project/service/ProjectCreateService.java"

    try:
        with open(ground_truth_path, 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return "参照ファイルが見つかりません"

def generate_llm_logic(spec, ground_truth_code):
    """Claude APIでビジネスロジックを生成"""
    business_logic = spec.get('business_logic', {})
    custom_logic = business_logic.get('custom_logic', {})

    prompt = f"""
あなたはSpring Boot + Nablarch REST APIアプリケーションのService層を実装するエキスパートです。

## 仕様
{custom_logic.get('description', '')}

## デザインパターン
{custom_logic.get('pattern', 'なし')}

## エンティティ
{spec['usecase']['entity']}

## groundTruth参照
以下のファイルを参考に、コーディングスタイル、エラーハンドリング、命名規則を踏襲してください：

```java
{ground_truth_code}
```

## 出力形式
Javaメソッドの本体のみを出力してください。クラス定義やメソッドシグネチャは不要です。
コメント「// ビジネスロジック実装」から始まるコードブロックを出力してください。

## 制約
- 例外処理を含める
- 必要に応じてMapperを呼び出す
- ログ出力は不要
"""

    client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

    response = client.messages.create(
        model="claude-sonnet-4-5-20250929",
        max_tokens=4096,
        temperature=0.0,  # 決定論的生成
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response.content[0].text

def inject_logic_into_service(service_code, llm_logic):
    """ServiceコードのTODOマーカー箇所にLLMロジックを注入"""
    # LLM_INJECTION_POINT_START〜ENDの間を置換
    import re

    pattern = r'// LLM_INJECTION_POINT_START.*?// LLM_INJECTION_POINT_END'
    replacement = f"// LLM_INJECTION_POINT_START\n{llm_logic}\n        // LLM_INJECTION_POINT_END"

    result = re.sub(pattern, replacement, service_code, flags=re.DOTALL)
    return result

def generate_service_with_llm(spec_path, template_path, output_path):
    """LLM補完を使ってServiceを生成"""
    import yaml

    with open(spec_path, 'r', encoding='utf-8') as f:
        spec = yaml.safe_load(f)

    # groundTruth参照コード取得
    ground_truth_code = read_ground_truth_service(spec['usecase']['entity'])

    # LLMでビジネスロジック生成
    llm_logic = generate_llm_logic(spec, ground_truth_code)

    # テンプレート処理（generate_service.pyと同様）
    # ...（省略）

    # LLMロジック注入
    final_code = inject_logic_into_service(service_code, llm_logic)

    # ファイル出力
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(final_code)

    print(f"Generated with LLM logic: {output_path}")
```

---

## 7. Mapper Skill

### 7.1 Skill定義

**ファイル**: `.claude/skills/mapper-skill/SKILL.md`

```yaml
---
name: mapper-skill
description: MyBatis Mapper InterfaceとXMLを生成する。INSERT、UPDATE、DELETE、SELECTのSQL文を自動生成し、動的SQLや楽観ロックのWHERE句も含める。
allowed-tools: Read, Write
---

# Mapper Skill

## Instructions

1. 仕様書YAMLを読み込む
2. data_access.sql_typeを判定（insert, update, delete, select, dynamic_select）
3. Mapper Interfaceテンプレートを処理
4. Mapper XMLテンプレートを処理
   - INSERT: 全フィールドのINSERT文生成
   - UPDATE: 楽観ロックWHERE句含む
   - DELETE: 主キー条件
   - SELECT: 動的SQL、ページネーション
5. 生成されたMapper Interface + XMLをファイルに書き込む

## Template Variables

| 変数名 | 説明 | 例 |
|--------|------|-----|
| MAPPER_NAME | Mapper名 | ProjectCreateMapper |
| MAPPER_METHOD | Mapperメソッド名 | insertProject |
| ENTITY_NAME | エンティティ名 | Project |
| TABLE_NAME | テーブル名 | project |
| PRIMARY_KEY_FIELD | 主キーフィールド名 | projectId |
| PRIMARY_KEY_COLUMN | 主キーカラム名 | project_id |
| VERSION_FIELD | バージョンフィールド名 | versionNo |
| VERSION_COLUMN | バージョンカラム名 | version_no |
| FIELDS | フィールドリスト | [...] |

## SQL Generation Rules

### INSERT
```xml
<insert id="insertProject">
    insert into project (
        project_name,
        project_type,
        ...
        version_no
    ) values (
        #{projectName},
        #{projectType},
        ...
        #{versionNo}
    )
</insert>
```

### UPDATE (楽観ロック)
```xml
<update id="updateProject">
    update project
    set
        project_name = #{projectName},
        ...
        version_no = version_no + 1
    where
        project_id = #{projectId}
        and version_no = #{versionNo}
</update>
```

## Example

### Input: project-create.yaml
### Output:
- ProjectCreateMapper.java
- ProjectCreateMapper.xml
```

### 7.2 Mapper XMLテンプレート（INSERT）

**ファイル**: `.claude/skills/mapper-skill/templates/InsertMapper.xml.template`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN" "http://mybatis.org/dtd/mybatis-3-mapper.dtd">
<mapper namespace="{{PACKAGE_NAME}}.mapper.{{MAPPER_NAME}}">

    <insert id="{{MAPPER_METHOD}}">
        insert into {{TABLE_NAME}} (
{{#FIELDS}}
            {{COLUMN}}{{^LAST}},{{/LAST}}
{{/FIELDS}}
        ) values (
{{#FIELDS}}
            #{{{FIELD}}}{{^LAST}},{{/LAST}}
{{/FIELDS}}
        )
    </insert>

</mapper>
```

---

## 8. Validation Skill

### 8.1 Skill定義

**ファイル**: `.claude/skills/validation-skill/SKILL.md`

```yaml
---
name: validation-skill
description: 生成されたコードを検証する。Mavenコンパイル、ArchUnit、Checkstyle、ハッピーパステストを実行し、成功/失敗を報告する。
allowed-tools: Bash, Read
---

# Validation Skill

## Instructions

1. mvn clean compileを実行
2. コンパイル成功を確認
3. mvn test -Dtest=*ArchUnit*を実行
4. ArchUnit検証成功を確認
5. mvn checkstyle:checkを実行
6. Checkstyle成功を確認
7. mvn testを実行（ハッピーパステスト）
8. テスト成功を確認
9. 検証結果を報告

## Validation Flow

```mermaid
sequenceDiagram
    Validation->>Maven: mvn clean compile
    Maven->>Validation: コンパイル結果

    alt 成功
        Validation->>Maven: mvn test -Dtest=*ArchUnit*
        Maven->>Validation: ArchUnit結果

        alt 成功
            Validation->>Maven: mvn checkstyle:check
            Maven->>Validation: Checkstyle結果

            alt 成功
                Validation->>Maven: mvn test
                Maven->>Validation: テスト結果

                alt 成功
                    Validation->>User: ✅ 全検証成功
                else 失敗
                    Validation->>User: ❌ テスト失敗
                end
            else 失敗
                Validation->>User: ❌ Checkstyle違反
            end
        else 失敗
            Validation->>User: ❌ ArchUnit違反
        end
    else 失敗
        Validation->>User: ❌ コンパイルエラー
    end
```

## Example

### 成功例
```
✅ コンパイル成功
✅ ArchUnit検証成功
✅ Checkstyle成功
✅ テスト成功（3/3件）

実装完了: ProjectCreateController.java, ProjectCreateService.java, ProjectCreateMapper.java
```

### 失敗例
```
❌ コンパイルエラー
ProjectCreateService.java:25: error: cannot find symbol
  symbol:   class ProjectDto
  location: class ProjectCreateService

修正が必要です。
```
```

---

## 9. 処理フロー詳細

### 9.1 Usecase-adding 完全フロー

```mermaid
sequenceDiagram
    participant User
    participant SC as /usecase-add
    participant CS as controller-skill
    participant SS as service-skill
    participant MS as mapper-skill
    participant VS as validation-skill
    participant TE as Template Engine
    participant LLM as Claude API

    User->>SC: claude -p "projectを登録する。仕様: spec.yaml"
    SC->>SC: spec.yaml読み込み

    SC->>CS: Controller生成依頼
    CS->>TE: CreateController.java.template処理
    TE->>CS: ProjectCreateController.java
    CS->>SC: Controller完成

    SC->>SS: Service生成依頼
    SS->>SS: business_logic.type判定

    alt simple_crud
        SS->>TE: SimpleCrudService.java.template処理
        TE->>SS: ProjectCreateService.java
    else complex
        SS->>TE: ComplexService.java.template処理（TODOマーカー含む）
        TE->>SS: Service骨格
        SS->>LLM: ビジネスロジック生成（groundTruth参照）
        LLM->>SS: ロジックコード
        SS->>SS: TODOマーカー箇所にロジック注入
    end
    SS->>SC: Service完成

    SC->>MS: Mapper生成依頼
    MS->>TE: InsertMapper.xml.template処理
    TE->>MS: ProjectCreateMapper.xml
    MS->>TE: Mapper.java.template処理
    TE->>MS: ProjectCreateMapper.java
    MS->>SC: Mapper完成

    SC->>VS: 検証実行依頼
    VS->>VS: mvn compile
    VS->>VS: mvn test -Dtest=*ArchUnit*
    VS->>VS: mvn checkstyle:check
    VS->>VS: mvn test
    VS->>SC: 検証結果

    SC->>User: 実装完了報告
```

### 9.2 LLMロジック注入の詳細フロー

```mermaid
flowchart TD
    A[Service Skill起動] --> B{business_logic.type?}
    B -->|simple_crud| C[テンプレートのみで生成]
    B -->|complex| D[ComplexService.java.template読み込み]

    D --> E[groundTruth/web/から類似Service検索]
    E --> F[Claude APIにプロンプト送信]
    F --> G[LLMがビジネスロジック生成]
    G --> H[生成コードを取得]
    H --> I[ServiceのTODOマーカー検索]
    I --> J[LLM_INJECTION_POINTにロジック注入]
    J --> K[完成したServiceコード]

    C --> L[ファイル出力]
    K --> L
```

---

## 10. 非機能要件の実現方法

### 10.1 決定論的生成の実現

**テンプレート処理の完全決定論化**:
- プレースホルダー置換は文字列操作のみ（乱数不使用）
- 同一入力に対して常に同一出力を保証

**LLM temperature=0.0設定**:
```python
response = client.messages.create(
    model="claude-sonnet-4-5-20250929",
    temperature=0.0,  # 完全決定論
    max_tokens=4096,
    messages=[...]
)
```

**仕様書のハッシュ化とキャッシング**:
```python
import hashlib

def generate_with_cache(spec_yaml):
    """仕様書のハッシュ値を計算し、キャッシュから取得"""
    spec_hash = hashlib.sha256(spec_yaml.encode()).hexdigest()

    if cache.exists(spec_hash):
        return cache.get(spec_hash)

    # 生成処理
    result = generate_usecase(spec_yaml)
    cache.set(spec_hash, result)

    return result
```

### 10.2 高速化の実現

**Skills並列実行**:
- controller-skill、mapper-skillは並列実行可能（service-skillに依存しない）
- Claude Codeの並列tool call機能を活用

**テンプレートキャッシング**:
```python
template_cache = {}

def load_template_cached(template_path):
    """テンプレートをキャッシュから読み込み"""
    if template_path not in template_cache:
        with open(template_path, 'r') as f:
            template_cache[template_path] = f.read()
    return template_cache[template_path]
```

**LLM呼び出し最小化**:
- テンプレートで90%をカバー
- LLMは複雑なビジネスロジックのみ（10-50%）

### 10.3 再現性の実現

**仕様書のバージョニング**:
```yaml
# spec.yaml
version: 1.0.0
usecase:
  name: project-create
  # ...
```

**テンプレートのバージョニング**:
```
.claude/skills/controller-skill/templates/
  v1.0/
    CreateController.java.template
  v2.0/
    CreateController.java.template
```

**LLMプロンプトのバージョニング**:
```python
PROMPT_VERSION = "1.0.0"

def generate_llm_logic(spec, ground_truth_code):
    prompt = f"""
[Prompt Version: {PROMPT_VERSION}]

あなたはSpring Boot + Nablarch REST APIアプリケーションのService層を実装するエキスパートです。
...
"""
    return prompt
```

---

## 11. ディレクトリ構成

### 11.1 開発エージェントの構成

```
.claude/
├── commands/
│   ├── scaffolding.md                    # プロジェクト初期化コマンド
│   └── usecase-add.md                    # ユースケース追加コマンド
│
└── skills/
    ├── scaffolding-skill/
    │   ├── SKILL.md
    │   ├── templates/
    │   │   ├── pom.xml.template
    │   │   └── application.properties.template
    │   └── scripts/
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

### 11.2 生成されるターゲットアプリの構成

```
{module}/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/{module}/
│   │   │       ├── api/
│   │   │       │   └── {entity}/
│   │   │       │       ├── controller/
│   │   │       │       │   ├── {Entity}CreateController.java
│   │   │       │       │   ├── {Entity}UpdateController.java
│   │   │       │       │   ├── {Entity}DeleteController.java
│   │   │       │       │   ├── {Entity}SearchController.java
│   │   │       │       │   └── {Entity}DetailController.java
│   │   │       │       ├── request/
│   │   │       │       │   ├── {Entity}CreateRequest.java
│   │   │       │       │   ├── {Entity}UpdateRequest.java
│   │   │       │       │   └── {Entity}SearchRequest.java
│   │   │       │       └── response/
│   │   │       │           ├── {Entity}CreateResponse.java
│   │   │       │           ├── {Entity}SearchResponse.java
│   │   │       │           └── {Entity}DetailResponse.java
│   │   │       └── {entity}/
│   │   │           ├── service/
│   │   │           │   ├── {Entity}CreateService.java
│   │   │           │   ├── {Entity}UpdateService.java
│   │   │           │   ├── {Entity}DeleteService.java
│   │   │           │   ├── {Entity}SearchService.java
│   │   │           │   └── {Entity}DetailService.java
│   │   │           └── mapper/
│   │   │               ├── {Entity}CreateMapper.java
│   │   │               ├── {Entity}UpdateMapper.java
│   │   │               ├── {Entity}DeleteMapper.java
│   │   │               ├── {Entity}SearchMapper.java
│   │   │               └── {Entity}DetailMapper.java
│   │   └── resources/
│   │       ├── application.properties
│   │       └── com/example/{module}/{entity}/mapper/
│   │           ├── {Entity}CreateMapper.xml
│   │           ├── {Entity}UpdateMapper.xml
│   │           ├── {Entity}DeleteMapper.xml
│   │           ├── {Entity}SearchMapper.xml
│   │           └── {Entity}DetailMapper.xml
│   └── test/
│       └── java/
│           └── com/example/{module}/
│               ├── archunit/
│               │   └── ApiUsageTest.java
│               └── integration/
│                   └── {Entity}CreateIntegrationTest.java
```

---

## 12. 拡張性への配慮

### 12.1 新しいSkillの追加方法

**1. Skillディレクトリ作成**:

```bash
mkdir -p .claude/skills/my-custom-skill/templates
mkdir -p .claude/skills/my-custom-skill/scripts
```

**2. SKILL.md作成**:

```yaml
---
name: my-custom-skill
description: カスタムSkillの説明。いつ使うのか、何を生成するのかを明記する。
allowed-tools: Read, Write, Bash
---

# My Custom Skill

## Instructions

1. ステップ1
2. ステップ2
3. ステップ3

## Template Variables

| 変数名 | 説明 | 例 |
|--------|------|-----|
| VAR1 | 説明 | 例 |

## Example

### Input
### Output
```

**3. Slash Commandから呼び出し**:

`.claude/commands/usecase-add.md`に追加：

```markdown
4. my-custom-skillを起動
```

### 12.2 新しいテンプレートの追加方法

**1. テンプレートファイル作成**:

```bash
touch .claude/skills/controller-skill/templates/BatchController.java.template
```

**2. テンプレート内容定義**:

```java
package {{PACKAGE_NAME}}.controller;

// テンプレート内容
```

**3. 生成スクリプト更新**:

```python
# generate_controller.py に追加
def select_template(operation):
    templates = {
        "create": "CreateController.java.template",
        "batch": "BatchController.java.template",  # 追加
        # ...
    }
    return templates.get(operation)
```

---

## 付録

### A. 仕様書サンプル（完全版）

**Project Create 完全YAML例**:

```yaml
# ユースケース定義
usecase:
  name: project-create
  description: プロジェクトを登録する
  entity: Project  # groundTruth/common/generated/model/Project.javaを参照
  operation: create
  http_method: POST
  path: /api/projects
  module: web  # 生成先モジュール

# リクエスト/レスポンス
request:
  dto: ProjectCreateRequest
  fields:
    - name: projectName
      type: String
      required: true
      domain: projectName
      max_length: 128
    - name: projectType
      type: String
      required: true
      domain: projectType
    - name: projectClass
      type: String
      required: true
      domain: projectClass
    - name: organizationId
      type: Integer
      required: true
      domain: organizationId
    - name: clientId
      type: Integer
      required: true
      domain: clientId
    - name: projectManager
      type: String
      required: true
      domain: userName
    - name: projectLeader
      type: String
      required: true
      domain: userName
    - name: projectStartDate
      type: LocalDate
      required: true
    - name: projectEndDate
      type: LocalDate
      required: true
    - name: sales
      type: Integer
      domain: amountOfMoney
    - name: note
      type: String
      domain: note

response:
  status: 201
  dto: null  # void

# トランザクション設定
transaction:
  token_required: true
  readonly: false

# ビジネスロジック
business_logic:
  type: simple_crud  # simple_crud or complex
  custom_logic: null

# 楽観ロック
optimistic_lock:
  enabled: true
  field: versionNo
  initial_value: 1

# データアクセス
data_access:
  mapper_method: insertProject
  sql_type: insert
```

### B. テンプレート変数一覧（統合版）

| 変数名 | 型 | 使用Skill | 説明 | 例 |
|--------|---|----------|------|-----|
| `ENTITY_NAME` | String | 全て | エンティティ名（パスカルケース） | Project |
| `ENTITY_NAME_LOWER` | String | 全て | エンティティ名（キャメルケース） | project |
| `ENTITY_NAME_SNAKE` | String | Mapper | エンティティ名（スネークケース） | project |
| `PACKAGE_NAME` | String | 全て | パッケージ名 | com.example.web.api.project |
| `MODULE_NAME` | String | 全て | モジュール名 | web |
| `TABLE_NAME` | String | Mapper | テーブル名 | project |
| `OPERATION` | String | Controller, Service | 操作名（パスカルケース） | Create |
| `OPERATION_LOWER` | String | Controller, Service | 操作名（キャメルケース） | create |
| `OPERATION_DESCRIPTION` | String | Service | 操作説明（日本語） | 登録 |
| `HTTP_METHOD` | String | Controller | Spring アノテーション | PostMapping |
| `PATH` | String | Controller | URLパス | /api/projects |
| `REQUEST_DTO` | String | Controller | リクエストDTO名 | ProjectCreateRequest |
| `RESPONSE_STATUS` | Integer | Controller | HTTPステータスコード | 201 |
| `SERVICE_NAME` | String | Controller | Service名 | ProjectCreateService |
| `SERVICE_METHOD` | String | Controller, Service | Serviceメソッド名 | insertProject |
| `MAPPER_NAME` | String | Service, Mapper | Mapper名 | ProjectCreateMapper |
| `MAPPER_METHOD` | String | Service, Mapper | Mapperメソッド名 | insertProject |
| `PRIMARY_KEY_FIELD` | String | Mapper | 主キーフィールド名 | projectId |
| `PRIMARY_KEY_COLUMN` | String | Mapper | 主キーカラム名 | project_id |
| `VERSION_FIELD` | String | Service, Mapper | バージョンフィールド名 | versionNo |
| `VERSION_COLUMN` | String | Mapper | バージョンカラム名 | version_no |
| `INITIAL_VERSION` | Integer | Service | 初期バージョン値 | 1 |
| `HAS_OPTIMISTIC_LOCK` | Boolean | Service, Mapper | 楽観ロック有無 | true |
| `HAS_TRANSACTION_TOKEN` | Boolean | Controller | トランザクショントークン有無 | true |
| `READONLY` | Boolean | Service | readOnly設定 | false |
| `FIELDS` | List<Field> | Mapper | 全フィールド定義 | [{name: projectName, column: project_name, ...}] |

### C. 生成コード例（完全版）

**ProjectCreateController.java の完全な出力例**:

```java
package com.example.web.api.project.controller;

import com.example.web.api.project.request.ProjectCreateRequest;
import com.example.web.api.project.response.ProjectCreateBeginResponse;
import com.example.web.common.token.rest.RestTransactionToken;
import com.example.web.common.token.rest.RestTransactionTokenCheck;
import com.example.web.common.token.rest.RestTransactionTokenManager;
import com.example.web.project.service.ProjectCreateService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * プロジェクト作成REST APIコントローラー
 */
@RestController("apiProjectCreateController")
@RequestMapping("/api/projects")
public class ProjectCreateController {

    private final ProjectCreateService projectCreateService;
    private final RestTransactionTokenManager tokenManager;

    public ProjectCreateController(ProjectCreateService projectCreateService,
                                    RestTransactionTokenManager tokenManager) {
        this.projectCreateService = projectCreateService;
        this.tokenManager = tokenManager;
    }

    /**
     * プロジェクト作成開始
     * トランザクショントークンを発行
     */
    @GetMapping("/create/begin")
    public ResponseEntity<ProjectCreateBeginResponse> begin() {
        RestTransactionToken token = tokenManager.generateToken();

        ProjectCreateBeginResponse response = new ProjectCreateBeginResponse(
                token.getTokenString()
        );

        return ResponseEntity.ok(response);
    }

    /**
     * プロジェクト作成
     */
    @PostMapping
    @RestTransactionTokenCheck
    public ResponseEntity<Void> create(
            @RequestHeader("X-Transaction-Token") String transactionToken,
            @RequestBody @Validated ProjectCreateRequest request) {

        projectCreateService.insertProject(request);

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
```

**ProjectCreateService.java の完全な出力例（simple_crud）**:

```java
package com.example.web.project.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.web.project.mapper.ProjectCreateMapper;
import com.example.web.project.dto.create.ProjectDto;
import com.example.common.generated.model.Project;

/**
 * プロジェクト作成機能のService
 */
@Service
@Transactional
public class ProjectCreateService {

    private final ProjectCreateMapper mapper;

    public ProjectCreateService(ProjectCreateMapper mapper) {
        this.mapper = mapper;
    }

    /**
     * プロジェクトを登録する
     */
    public void insertProject(ProjectDto dto) {
        Project entity = dto.toProject();
        entity.setVersionNo(1L);
        mapper.insertProject(entity);
    }
}
```

**ProjectCreateMapper.xml の完全な出力例**:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN" "http://mybatis.org/dtd/mybatis-3-mapper.dtd">
<mapper namespace="com.example.web.project.mapper.ProjectCreateMapper">

    <insert id="insertProject">
        insert into project (
            project_name,
            project_type,
            project_class,
            organization_id,
            client_id,
            project_manager,
            project_leader,
            project_start_date,
            project_end_date,
            sales,
            note,
            version_no
        ) values (
            #{projectName},
            #{projectType},
            #{projectClass},
            #{organizationId},
            #{clientId},
            #{projectManager},
            #{projectLeader},
            #{projectStartDate},
            #{projectEndDate},
            #{sales},
            #{note},
            #{versionNo}
        )
    </insert>

</mapper>
```

---

**以上、開発エージェント機能設計書（Claude Skills版）**
