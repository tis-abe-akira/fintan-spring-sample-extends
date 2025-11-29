# Controller-Skill実装のタスクリスト

## 1. 準備フェーズ ✅

- [x] ステアリングディレクトリ作成 (`.steering/20251129-implement-controller-skill/`)
- [x] requirements.md 作成
- [x] design.md 作成
- [x] tasklist.md 作成（本ファイル）
- [x] groundTruth/web/src/main/java/com/example/web/api/ 配下のControllerサンプルを確認

## 2. Skill実装 ⏳

### 2.1 ディレクトリ作成
- [ ] `.claude/skills/controller-skill/` ディレクトリを作成

### 2.2 SKILL.md作成
- [ ] `.claude/skills/controller-skill/SKILL.md` を作成
  - [ ] YAML frontmatter（name, description, allowed-tools）
  - [ ] 実行手順の記載
  - [ ] テンプレート構造の記載
  - [ ] パラメータ仕様の記載
  - [ ] エンドポイント生成ルールの記載

### 2.3 Skill実装内容（SKILL.mdに記述する処理）
以下の処理をSKILL.md内に記述する：

#### Step 1: パラメータ検証
- [ ] `entity_name` パラメータの存在確認
- [ ] `domain` パラメータの存在確認
- [ ] `endpoints` パラメータのバリデーション（省略時はall）

#### Step 2: プレースホルダー生成
- [ ] `{{ENTITY}}` = `entity_name`
- [ ] `{{DOMAIN}}` = `domain`
- [ ] `{{ENTITIES_PATH}}` = `domain + "s"` (複数形)

#### Step 3: エンドポイントコード生成
- [ ] `list` エンドポイント（GET /api/{entities}）
- [ ] `get` エンドポイント（GET /api/{entities}/{id}）
- [ ] `create` エンドポイント（POST /api/{entities}）
- [ ] `update` エンドポイント（PUT /api/{entities}/{id}）
- [ ] `delete` エンドポイント（DELETE /api/{entities}/{id}）

#### Step 4: Controllerファイル生成
- [ ] ディレクトリ作成 `sourcecode/web/src/main/java/com/example/web/api/{domain}/controller/`
- [ ] テンプレートにプレースホルダーを適用
- [ ] エンドポイントコードを挿入
- [ ] `{Entity}Controller.java` に書き込み

#### Step 5: 検証
- [ ] `cd sourcecode/web && mvn compile` を実行
- [ ] BUILD SUCCESS を確認
- [ ] エラー時はエラーメッセージを出力

## 3. テスト・検証フェーズ ⏳

### 3.1 動作確認（Clientエンティティで試す）
- [ ] controller-skillを実行（entity_name="Client", domain="client"）
- [ ] エラーなく実行完了することを確認

### 3.2 生成物確認
- [ ] `sourcecode/web/src/main/java/com/example/web/api/client/controller/ClientController.java` が生成されていることを確認
- [ ] Controllerに `@RestController`, `@RequestMapping("/api/clients")` が含まれることを確認
- [ ] Swagger annotations（`@Tag`, `@Operation`）が含まれることを確認
- [ ] 5つのエンドポイント（list, get, create, update, delete）が含まれることを確認

### 3.3 Maven検証
- [ ] `cd sourcecode/web` に移動
- [ ] `mvn compile` を実行
- [ ] BUILD SUCCESS を確認

### 3.4 Spring Boot起動確認
- [ ] Spring Boot Applicationクラス（`App.java`）が存在することを確認（なければ作成）
- [ ] `mvn spring-boot:run` を実行
- [ ] エンドポイントが認識されることを確認（ログを確認）

### 3.5 Swagger UI確認
- [ ] ブラウザで `http://localhost:8081/swagger-ui.html` を開く
- [ ] `Client管理` タグが表示されることを確認
- [ ] 5つのエンドポイントが表示されることを確認

### 3.6 エンドポイント動作確認
- [ ] `curl http://localhost:8081/api/clients` でGET リクエスト
  - [ ] 200 OK が返ることを確認
  - [ ] `{"message": "dummy list", "data": []}` が返ることを確認
- [ ] `curl http://localhost:8081/api/clients/1` でGET リクエスト
  - [ ] 200 OK が返ることを確認
- [ ] `curl -X POST http://localhost:8081/api/clients -H "Content-Type: application/json" -d '{"name": "test"}'`
  - [ ] 201 CREATED が返ることを確認
- [ ] `curl -X PUT http://localhost:8081/api/clients/1 -H "Content-Type: application/json" -d '{"name": "test"}'`
  - [ ] 200 OK が返ることを確認
- [ ] `curl -X DELETE http://localhost:8081/api/clients/1`
  - [ ] 204 NO_CONTENT が返ることを確認

## 4. Spring Boot Application作成フェーズ ⏳

### 4.1 App.java作成（必要な場合）
- [ ] `sourcecode/web/src/main/java/com/example/web/App.java` を作成
- [ ] `@SpringBootApplication` アノテーション付与
- [ ] `main` メソッド実装

**App.java サンプル**:
```java
package com.example.web;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class App {
    public static void main(String[] args) {
        SpringApplication.run(App.class, args);
    }
}
```

## 5. ドキュメント更新フェーズ ⏳

### 5.1 永続的ドキュメント確認
- [ ] `docs/functional-design.md` Section 3 と整合性確認
- [ ] `docs/architecture.md` Section 3.2.1 と整合性確認

## 6. コミット・完了フェーズ ⏳

### 6.1 Git コミット
- [ ] ステアリングファイルをコミット
  - [ ] `.steering/20251129-implement-controller-skill/requirements.md`
  - [ ] `.steering/20251129-implement-controller-skill/design.md`
  - [ ] `.steering/20251129-implement-controller-skill/tasklist.md`
- [ ] Skillをコミット
  - [ ] `.claude/skills/controller-skill/SKILL.md`
- [ ] 生成物をコミット（動作確認後）
  - [ ] `sourcecode/web/src/main/java/com/example/web/App.java`
  - [ ] `sourcecode/web/src/main/java/com/example/web/api/client/controller/ClientController.java`

### 6.2 コミットメッセージ
```
feat: Add controller-skill for dummy Controller generation

Implement controller-skill to generate dummy REST API Controllers
that always return 2xx status codes.

- Add skill: .claude/skills/controller-skill/SKILL.md
- Generate dummy ClientController as sample
- Add Spring Boot Application class (App.java)
- All endpoints return 2xx (200 OK, 201 CREATED, 204 NO_CONTENT)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
```

## 7. 次のタスク（別ステアリング）

controller-skill実装完了後、次のステアリングディレクトリを作成して以下を実装：

- [ ] `.steering/YYYYMMDD-implement-mapper-skill/`
  - [ ] mapper-skill 実装
  - [ ] Mapper.java.template 作成
  - [ ] Mapper.xml.template 作成
- [ ] `.steering/YYYYMMDD-implement-service-skill/`
  - [ ] service-skill 実装
  - [ ] Service.java.template 作成
- [ ] `.steering/YYYYMMDD-enhance-controller-skill/`
  - [ ] controller-skillをService連携版に拡張
  - [ ] Request/Response DTO連携
  - [ ] Validation追加

---

## 進捗状況

- **Phase 1 (準備)**: ✅ 完了
- **Phase 2 (Skill実装)**: ⏳ 未着手
- **Phase 3 (テスト・検証)**: ⏳ 未着手
- **Phase 4 (App.java作成)**: ⏳ 未着手
- **Phase 5 (ドキュメント更新)**: ⏳ 未着手
- **Phase 6 (コミット)**: ⏳ 未着手
