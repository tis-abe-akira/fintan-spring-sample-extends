# Controller-Skill実装の設計

## 1. 設計概要

### 1.1 アプローチ
- **Phase 1（今回）**: テンプレートベース + 文字列置換
- **理由**: シンプルなダミー実装のため、複雑なロジック不要
- **将来拡張**: Phase 2で本格実装テンプレートを追加

### 1.2 重要な設計決定
- **Service層は呼ばない** - ダミー実装のため
- **固定レスポンス** - JSON文字列またはvoid
- **必ず200番台** - 200 OK, 201 CREATED, 204 NO_CONTENT
- **Swagger annotations** - ドキュメント生成のため含める

## 2. コンポーネント設計

### 2.1 Controller Skill
**ファイル**: `.claude/skills/controller-skill/SKILL.md`

**責務**:
- ユーザーからのパラメータ受け取り（entity_name, domain, endpoints）
- Controllerファイル生成
- ディレクトリ構造作成
- 検証（mvn compile）

**許可ツール**:
- `Write`: Controllerファイル書き込み
- `Bash`: ディレクトリ作成、Maven実行

**処理フロー**:
```mermaid
flowchart TB
    A[Start: controller-skill] --> B[Parse parameters]
    B --> C{Validate parameters}
    C -->|Invalid| D[Report error]
    C -->|Valid| E[Create directory]

    E --> F[Generate Controller code]
    F --> G[Apply template]
    G --> H[Replace placeholders]

    H --> I[Write Controller file]
    I --> J[Verify: mvn compile]
    J --> K{BUILD SUCCESS?}
    K -->|Yes| L[Report success]
    K -->|No| M[Report error]

    style A fill:#e1f5ff
    style F fill:#fff4e1
    style G fill:#ffecb3
    style H fill:#ffecb3
    style I fill:#fff4e1
    style J fill:#fce4ec
    style L fill:#c8e6c9
    style M fill:#ffcdd2
```

## 3. テンプレート設計

### 3.1 Controllerテンプレート

```java
package com.example.web.api.{{DOMAIN}}.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * {{ENTITY}}のREST APIコントローラー（ダミー実装）
 */
@Tag(name = "{{ENTITY}}管理", description = "{{ENTITY}}管理API")
@RestController
@RequestMapping("/api/{{ENTITIES_PATH}}")
public class {{ENTITY}}Controller {

{{ENDPOINTS}}
}
```

### 3.2 エンドポイントテンプレート

#### 3.2.1 LISTエンドポイント（GET /api/{entities}）

```java
    /**
     * {{ENTITY}}一覧取得（ダミー）
     */
    @Operation(summary = "{{ENTITY}}一覧取得", description = "{{ENTITY}}の一覧を取得します（ダミー実装）")
    @GetMapping
    public ResponseEntity<String> list() {
        return ResponseEntity.ok("{\"message\": \"dummy list\", \"data\": []}");
    }
```

#### 3.2.2 GETエンドポイント（GET /api/{entities}/{id}）

```java
    /**
     * {{ENTITY}}詳細取得（ダミー）
     */
    @Operation(summary = "{{ENTITY}}詳細取得", description = "{{ENTITY}}の詳細を取得します（ダミー実装）")
    @GetMapping("/{id}")
    public ResponseEntity<String> get(@PathVariable Long id) {
        return ResponseEntity.ok("{\"message\": \"dummy detail\", \"id\": " + id + "}");
    }
```

#### 3.2.3 CREATEエンドポイント（POST /api/{entities}）

```java
    /**
     * {{ENTITY}}作成（ダミー）
     */
    @Operation(summary = "{{ENTITY}}作成", description = "新しい{{ENTITY}}を作成します（ダミー実装）")
    @PostMapping
    public ResponseEntity<Void> create(@RequestBody String request) {
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
```

#### 3.2.4 UPDATEエンドポイント（PUT /api/{entities}/{id}）

```java
    /**
     * {{ENTITY}}更新（ダミー）
     */
    @Operation(summary = "{{ENTITY}}更新", description = "{{ENTITY}}を更新します（ダミー実装）")
    @PutMapping("/{id}")
    public ResponseEntity<Void> update(@PathVariable Long id, @RequestBody String request) {
        return ResponseEntity.ok().build();
    }
```

#### 3.2.5 DELETEエンドポイント（DELETE /api/{entities}/{id}）

```java
    /**
     * {{ENTITY}}削除（ダミー）
     */
    @Operation(summary = "{{ENTITY}}削除", description = "{{ENTITY}}を削除します（ダミー実装）")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return ResponseEntity.noContent().build();
    }
```

## 4. パラメータ設計

### 4.1 入力パラメータ

| パラメータ | 型 | 必須 | 説明 | 例 |
|-----------|---|------|------|-----|
| entity_name | String | ✅ | エンティティ名（PascalCase） | `Client`, `Project` |
| domain | String | ✅ | ドメイン名（小文字） | `client`, `project` |
| endpoints | List[String] | ❌ | 生成するエンドポイント（デフォルト: all） | `["list", "get", "create"]` |

### 4.2 プレースホルダー

| プレースホルダー | 説明 | 例 |
|----------------|------|-----|
| `{{ENTITY}}` | エンティティ名（PascalCase） | `Client` |
| `{{DOMAIN}}` | ドメイン名（小文字） | `client` |
| `{{ENTITIES_PATH}}` | REST APIパス（複数形、小文字） | `clients` |
| `{{ENDPOINTS}}` | 生成するエンドポイントコード | `(list + get + create + ...)` |

### 4.3 プレースホルダー変換ルール

```python
# 入力
entity_name = "Client"
domain = "client"

# 変換
ENTITY = entity_name  # "Client"
DOMAIN = domain  # "client"
ENTITIES_PATH = domain + "s"  # "clients" (単純に's'を追加)
```

**注意**: 英語の複数形ルール（不規則変化）は今回は考慮しない。単純に's'を追加する。

## 5. ディレクトリ構造

### 5.1 生成前
```
sourcecode/web/src/main/java/com/example/web/api/
└── (empty or other controllers)
```

### 5.2 生成後
```
sourcecode/web/src/main/java/com/example/web/api/
└── {domain}/
    └── controller/
        └── {Entity}Controller.java
```

**例**:
```
sourcecode/web/src/main/java/com/example/web/api/
└── client/
    └── controller/
        └── ClientController.java
```

## 6. 実装手順

### 6.1 Phase 1: Skill Definition作成
1. `.claude/skills/controller-skill/` ディレクトリを作成
2. `SKILL.md` を作成（YAML frontmatter + Markdown instructions）

### 6.2 Phase 2: Skill実装内容
スキルが実行する処理（SKILL.md に記述）：

1. **パラメータ検証**
   - `entity_name` が存在するか
   - `domain` が存在するか
   - `endpoints` が有効なリストか（省略可）

2. **ディレクトリ作成**
   ```bash
   mkdir -p sourcecode/web/src/main/java/com/example/web/api/{domain}/controller
   ```

3. **Controllerコード生成**
   - テンプレートを読み込み
   - プレースホルダーを置換
   - エンドポイントコードを生成

4. **ファイル書き込み**
   - Write tool で `{Entity}Controller.java` に書き込み

5. **検証**
   ```bash
   cd sourcecode/web
   mvn compile
   ```

## 7. エラーハンドリング

### 7.1 想定されるエラー
| エラー | 原因 | 対処 |
|-------|------|------|
| `entity_name is required` | パラメータ不足 | エラーメッセージ出力、実行中断 |
| `domain is required` | パラメータ不足 | エラーメッセージ出力、実行中断 |
| `Invalid endpoint type` | 不正なendpoint指定 | エラーメッセージ出力、実行中断 |
| `mvn compile failed` | Javaコードの記述ミス | エラーログを表示、手動修正を促す |
| `Controller already exists` | 既に生成済み | 上書き確認、またはスキップ |

### 7.2 べき等性保証
- 複数回実行しても同じ結果になるように実装
- 既存ファイルがある場合は上書き（または確認）

## 8. テスト方針

### 8.1 検証項目
- [ ] controller-skillが実行できる
- [ ] `{Entity}Controller.java` が生成される
- [ ] Controllerに `@RestController`, `@RequestMapping` が含まれる
- [ ] Swagger annotations が含まれる
- [ ] 指定したエンドポイントが生成される
- [ ] `mvn compile` が成功する
- [ ] Spring Boot起動時にエンドポイントが認識される

### 8.2 検証コマンド
```bash
cd sourcecode/web
mvn compile
mvn spring-boot:run

# 別ターミナルで
curl http://localhost:8081/api/clients
```

## 9. 将来拡張（Phase 2）

### 9.1 本格実装テンプレート
- Service層を呼ぶ
- Request/Response DTOを使う
- Validation annotations（`@Valid`, `@NotNull` etc.）
- エラーハンドリング（`@ExceptionHandler`）

### 9.2 パラメータ拡張
- `package_name`: カスタムパッケージ名
- `base_path`: カスタムベースパス
- `authentication`: 認証設定（有無）
- `transaction_token`: トランザクショントークン設定（有無）

### 9.3 テンプレートファイル化
- `.claude/skills/controller-skill/templates/Controller.java.template` 作成
- Pythonスクリプトで置換

## 10. 参照ファイル

- `groundTruth/web/src/main/java/com/example/web/api/code/controller/CodeController.java` - シンプルなGET Controller
- `groundTruth/web/src/main/java/com/example/web/api/project/controller/ProjectCreateController.java` - POST Controllerの例
- `groundTruth/web/src/main/java/com/example/web/api/client/controller/ClientController.java` - Swagger annotations付きController
- `docs/functional-design.md` - Section 3（controller-skill仕様）
- `docs/architecture.md` - Section 3.2.1（Controller層の設計）
