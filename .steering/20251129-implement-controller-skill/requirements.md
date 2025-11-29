# Controller-Skill実装の要求内容

## 1. 概要

開発エージェントの2番目のスキルとして、Spring Boot REST API Controllerのダミー実装を生成する controller-skill を実装する。

**Phase 1（今回）**: 必ず200番台のステータスコードを返すダミー実装を生成
**Phase 2（将来）**: Service層と連携する本格実装を生成

## 2. 背景・目的

### 2.1 背景
- scaffolding-skillでプロジェクト骨格を生成済み
- 次のステップとして、REST APIエンドポイントを段階的に実装
- まずはダミー実装で動作確認できる状態を目指す

### 2.2 目的
- Controller層のJavaコードを自動生成
- 必ず200番台（200 OK, 201 CREATED, 204 NO_CONTENT）を返すダミー実装
- Swagger UI で動作確認可能な状態にする
- 後で本格実装に置き換えやすい構造にする

## 3. ユーザーストーリー

**As a** 開発者
**I want** ControllerのJavaコードを自動生成したい
**So that** 手動でのController作成の手間を省き、動作確認を素早く行える

## 4. 受け入れ条件

### 4.1 必須要件
- [ ] Controller-skillを実行できる
- [ ] `sourcecode/web/src/main/java/com/example/web/api/{domain}/controller/` にControllerファイルが生成される
- [ ] 生成されたControllerが以下を満たす：
  - [ ] `@RestController` アノテーション付き
  - [ ] `@RequestMapping` でベースパス定義
  - [ ] Swagger annotations（`@Tag`, `@Operation`, `@ApiResponses`）付き
  - [ ] GETエンドポイント: `ResponseEntity.ok(response)` を返す（200 OK）
  - [ ] POSTエンドポイント: `ResponseEntity.status(HttpStatus.CREATED).build()` を返す（201 CREATED）
  - [ ] PUTエンドポイント: `ResponseEntity.ok().build()` を返す（200 OK）
  - [ ] DELETEエンドポイント: `ResponseEntity.noContent().build()` を返す（204 NO_CONTENT）
- [ ] `mvn compile` が成功する
- [ ] Spring Boot起動時にエンドポイントが認識される
- [ ] Swagger UI (`http://localhost:8081/swagger-ui.html`) でエンドポイントが表示される

### 4.2 生成するファイル構造

```
sourcecode/web/src/main/java/com/example/web/api/{domain}/controller/
└── {Entity}Controller.java
```

**例**:
- `sourcecode/web/src/main/java/com/example/web/api/client/controller/ClientController.java`
- `sourcecode/web/src/main/java/com/example/web/api/project/controller/ProjectController.java`

### 4.3 生成されるControllerの構造（ダミー実装）

```java
package com.example.web.api.{domain}.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * {Entity}のREST APIコントローラー（ダミー実装）
 */
@Tag(name = "{Entity}管理", description = "{Entity}管理API")
@RestController
@RequestMapping("/api/{entities}")
public class {Entity}Controller {

    /**
     * {Entity}一覧取得（ダミー）
     */
    @Operation(summary = "{Entity}一覧取得", description = "{Entity}の一覧を取得します（ダミー実装）")
    @GetMapping
    public ResponseEntity<String> list() {
        return ResponseEntity.ok("{\"message\": \"dummy list\"}");
    }

    /**
     * {Entity}詳細取得（ダミー）
     */
    @Operation(summary = "{Entity}詳細取得", description = "{Entity}の詳細を取得します（ダミー実装）")
    @GetMapping("/{id}")
    public ResponseEntity<String> get(@PathVariable Long id) {
        return ResponseEntity.ok("{\"message\": \"dummy detail\", \"id\": " + id + "}");
    }

    /**
     * {Entity}作成（ダミー）
     */
    @Operation(summary = "{Entity}作成", description = "新しい{Entity}を作成します（ダミー実装）")
    @PostMapping
    public ResponseEntity<Void> create(@RequestBody String request) {
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * {Entity}更新（ダミー）
     */
    @Operation(summary = "{Entity}更新", description = "{Entity}を更新します（ダミー実装）")
    @PutMapping("/{id}")
    public ResponseEntity<Void> update(@PathVariable Long id, @RequestBody String request) {
        return ResponseEntity.ok().build();
    }

    /**
     * {Entity}削除（ダミー）
     */
    @Operation(summary = "{Entity}削除", description = "{Entity}を削除します（ダミー実装）")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return ResponseEntity.noContent().build();
    }
}
```

### 4.4 入力パラメータ

controller-skillは以下のパラメータを受け取る：
- `entity_name`: エンティティ名（例: `Client`, `Project`）
- `domain`: ドメイン名（例: `client`, `project`）
- `endpoints`: 生成するエンドポイントのリスト（例: `["list", "get", "create", "update", "delete"]`）

**例**:
```
entity_name: Client
domain: client
endpoints: ["list", "get", "create", "update", "delete"]
```

→ `ClientController.java` を `sourcecode/web/src/main/java/com/example/web/api/client/controller/` に生成

## 5. 制約事項

### 5.1 技術的制約
- Java 17
- Spring Boot 3.2.0
- SpringDoc OpenAPI（Swagger）を使用
- ダミー実装のため、Service層は呼ばない
- レスポンスは固定のJSON文字列またはvoid

### 5.2 実装方針
- **Phase 1（今回）**: ダミー実装
  - Service層なし
  - 固定レスポンス
  - 必ず200番台を返す
- **Phase 2（将来）**: 本格実装
  - Service層を呼ぶ
  - Request/Response DTOを使う
  - Validationを追加
  - エラーハンドリングを追加

## 6. 非機能要件

### 6.1 パフォーマンス
- 実行時間: 5秒以内で完了すること

### 6.2 可用性
- 複数回実行しても問題ないこと（べき等性）
- エラー時には明確なエラーメッセージを出力すること

### 6.3 保守性
- 将来的に本格実装に置き換えやすい構造にすること
- テンプレート化しやすい設計にすること

## 7. 影響範囲

### 7.1 新規作成ファイル
- `.claude/skills/controller-skill/SKILL.md`
- `sourcecode/web/src/main/java/com/example/web/api/{domain}/controller/{Entity}Controller.java`

### 7.2 既存ファイルへの影響
- `sourcecode/web/src/main/java/com/example/web/App.java` - Spring Boot起動クラス（必要に応じて作成）

## 8. 検証方法

### 8.1 コンパイル確認
```bash
cd sourcecode/web
mvn compile
```

### 8.2 Spring Boot起動確認
```bash
cd sourcecode/web
mvn spring-boot:run
```

### 8.3 Swagger UI確認
ブラウザで `http://localhost:8081/swagger-ui.html` を開き、生成したエンドポイントが表示されることを確認

### 8.4 エンドポイント動作確認
```bash
# GET リクエスト
curl http://localhost:8081/api/clients

# POST リクエスト
curl -X POST http://localhost:8081/api/clients \
  -H "Content-Type: application/json" \
  -d '{"name": "test"}'
```

## 9. 参照ドキュメント

- `docs/product-requirements.md` - Section 4.3（Controller Generation Phase）
- `docs/functional-design.md` - Section 3（controller-skill）
- `docs/architecture.md` - Section 3.2.1（Controller層の設計）
- `docs/development-guidelines.md` - Section 2（Javaコーディング規約）
- `groundTruth/web/src/main/java/com/example/web/api/code/controller/CodeController.java` - 参照実装
- `groundTruth/web/src/main/java/com/example/web/api/project/controller/ProjectCreateController.java` - 参照実装
