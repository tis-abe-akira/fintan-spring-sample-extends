---
name: controller-skill
description: Spring Boot REST API Controllerのダミー実装を生成する。必ず200番台のステータスコードを返すControllerを作成し、Swagger UIで動作確認可能な状態にする。
allowed-tools: Write, Bash
---

# Controller Skill (Dummy Implementation)

このスキルは、Spring Boot REST API Controllerのダミー実装を生成します。必ず200番台のステータスコードを返します。

## 重要な設計決定

- **Service層は呼ばない** - ダミー実装のため
- **固定レスポンス** - JSON文字列またはvoid
- **必ず200番台** - 200 OK, 201 CREATED, 204 NO_CONTENT
- **Swagger annotations** - ドキュメント生成のため含める

## パラメータ

このスキルは以下のパラメータを受け取ります：

| パラメータ | 型 | 必須 | 説明 | 例 |
|-----------|---|------|------|-----|
| `entity_name` | String | ✅ | エンティティ名（PascalCase） | `Client`, `Project` |
| `domain` | String | ✅ | ドメイン名（小文字） | `client`, `project` |
| `endpoints` | String | ❌ | 生成するエンドポイント（カンマ区切り）<br>デフォルト: `all` | `list,get,create` |

**例**:
```
entity_name: Client
domain: client
endpoints: all
```

## 実行手順

### Step 1: パラメータ検証

以下のパラメータが指定されていることを確認してください：
- `entity_name` が存在すること
- `domain` が存在すること
- `endpoints` が省略されている場合は `all` とみなす

### Step 2: プレースホルダー生成

パラメータから以下のプレースホルダーを生成：

```
ENTITY = entity_name  # 例: "Client"
DOMAIN = domain  # 例: "client"
ENTITIES_PATH = domain + "s"  # 例: "clients" (単純に's'を追加)
```

### Step 3: エンドポイント選択

`endpoints` パラメータに基づいて、生成するエンドポイントを選択：

- `all` または省略: すべてのエンドポイント（list, get, create, update, delete）
- カンマ区切り: 指定されたエンドポイントのみ（例: `list,get,create`）

### Step 4: Controllerコード生成

以下のテンプレートを使用してControllerコードを生成します。

#### 4.1 基本テンプレート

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

#### 4.2 LISTエンドポイント（`list`が含まれる場合）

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

#### 4.3 GETエンドポイント（`get`が含まれる場合）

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

#### 4.4 CREATEエンドポイント（`create`が含まれる場合）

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

#### 4.5 UPDATEエンドポイント（`update`が含まれる場合）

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

#### 4.6 DELETEエンドポイント（`delete`が含まれる場合）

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

### Step 5: ディレクトリ作成

```bash
mkdir -p sourcecode/web/src/main/java/com/example/web/api/{{DOMAIN}}/controller
```

### Step 6: ファイル書き込み

生成したControllerコードを以下のパスに書き込み：

```
sourcecode/web/src/main/java/com/example/web/api/{{DOMAIN}}/controller/{{ENTITY}}Controller.java
```

### Step 7: 検証

```bash
cd sourcecode/web
mvn compile
```

**期待結果**：
- `BUILD SUCCESS` が表示される
- コンパイルエラーが発生しない

**エラー時の対処**：
- エラーメッセージを出力
- 生成したControllerコードを確認
- インポート文が正しいか確認

## 生成例

### 入力
```
entity_name: Client
domain: client
endpoints: all
```

### 出力ファイル
`sourcecode/web/src/main/java/com/example/web/api/client/controller/ClientController.java`

```java
package com.example.web.api.client.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Clientの REST APIコントローラー（ダミー実装）
 */
@Tag(name = "Client管理", description = "Client管理API")
@RestController
@RequestMapping("/api/clients")
public class ClientController {

    /**
     * Client一覧取得（ダミー）
     */
    @Operation(summary = "Client一覧取得", description = "Clientの一覧を取得します（ダミー実装）")
    @GetMapping
    public ResponseEntity<String> list() {
        return ResponseEntity.ok("{\"message\": \"dummy list\", \"data\": []}");
    }

    /**
     * Client詳細取得（ダミー）
     */
    @Operation(summary = "Client詳細取得", description = "Clientの詳細を取得します（ダミー実装）")
    @GetMapping("/{id}")
    public ResponseEntity<String> get(@PathVariable Long id) {
        return ResponseEntity.ok("{\"message\": \"dummy detail\", \"id\": " + id + "}");
    }

    /**
     * Client作成（ダミー）
     */
    @Operation(summary = "Client作成", description = "新しいClientを作成します（ダミー実装）")
    @PostMapping
    public ResponseEntity<Void> create(@RequestBody String request) {
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * Client更新（ダミー）
     */
    @Operation(summary = "Client更新", description = "Clientを更新します（ダミー実装）")
    @PutMapping("/{id}")
    public ResponseEntity<Void> update(@PathVariable Long id, @RequestBody String request) {
        return ResponseEntity.ok().build();
    }

    /**
     * Client削除（ダミー）
     */
    @Operation(summary = "Client削除", description = "Clientを削除します（ダミー実装）")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return ResponseEntity.noContent().build();
    }
}
```

## エラーハンドリング

### パラメータ不足
- `entity_name` が指定されていない場合: エラーメッセージを出力して終了
- `domain` が指定されていない場合: エラーメッセージを出力して終了

### 不正なendpoint指定
- 有効な値: `list`, `get`, `create`, `update`, `delete`, `all`
- 上記以外の値が含まれる場合: エラーメッセージを出力して終了

### ファイル既存
- 既に `{Entity}Controller.java` が存在する場合: 上書き（または確認）

### mvn compile失敗
- エラーログを表示
- 生成したファイルの内容を確認するよう促す

## 動作確認手順

### 1. mvn compileで確認
```bash
cd sourcecode/web
mvn compile
```

### 2. Spring Boot起動
```bash
mvn spring-boot:run
```

### 3. Swagger UI確認
ブラウザで `http://localhost:8081/swagger-ui.html` を開く

### 4. エンドポイント動作確認
```bash
# LIST
curl http://localhost:8081/api/clients

# GET
curl http://localhost:8081/api/clients/1

# POST
curl -X POST http://localhost:8081/api/clients \
  -H "Content-Type: application/json" \
  -d '{"name": "test"}'

# PUT
curl -X PUT http://localhost:8081/api/clients/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "test"}'

# DELETE
curl -X DELETE http://localhost:8081/api/clients/1
```

## 成功条件

- [ ] `{Entity}Controller.java` が生成される
- [ ] `@RestController`, `@RequestMapping` が含まれる
- [ ] Swagger annotations が含まれる
- [ ] 指定したエンドポイントが生成される
- [ ] `mvn compile` が成功する
- [ ] Spring Boot起動時にエンドポイントが認識される
- [ ] すべてのエンドポイントが200番台を返す

## 参照ファイル

- `groundTruth/web/src/main/java/com/example/web/api/code/controller/CodeController.java`
- `groundTruth/web/src/main/java/com/example/web/api/project/controller/ProjectCreateController.java`
- `groundTruth/web/src/main/java/com/example/web/api/client/controller/ClientController.java`
