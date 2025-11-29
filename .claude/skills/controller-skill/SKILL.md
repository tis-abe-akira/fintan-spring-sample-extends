---
name: controller-skill
description: Spring Boot REST API Controllerのダミー実装を生成する。Pythonスクリプトとテンプレートを使用し、パッケージ名を自動検出。必ず200番台のステータスコードを返すControllerを作成。
allowed-tools: Bash, Read
---

# Controller Skill (Phase 2)

このスキルは、Spring Boot REST API Controllerのダミー実装を生成します。

## 特徴

- ✅ **テンプレートベース**: `.claude/skills/controller-skill/templates/` に分離
- ✅ **Pythonスクリプト**: `.claude/skills/controller-skill/scripts/generate_controller.py` で生成
- ✅ **パッケージ名自動検出**: `App.java` から自動的にパッケージ名を検出
- ✅ **エンドポイント選択可能**: 必要なエンドポイントのみ生成
- ✅ **ダミー実装**: Service層を呼ばず、必ず200番台を返す
- ✅ **Swagger対応**: Swagger annotations含む

## 実行手順

### 必要な準備

Pythonの`jinja2`パッケージが必要です：

```bash
pip install jinja2
```

### 基本実行（全エンドポイント生成）

```bash
cd .claude/skills/controller-skill/scripts
python generate_controller.py \
  --entity-name Client \
  --domain client
```

### エンドポイント選択

```bash
cd .claude/skills/controller-skill/scripts
python generate_controller.py \
  --entity-name Project \
  --domain project \
  --endpoints list,get,create
```

### すべてのオプション

```bash
python generate_controller.py \
  --entity-name Client \
  --domain client \
  --endpoints all \
  --base-dir ../../../../sourcecode/web \
  --output-dir /path/to/output
```

## パラメータ

| パラメータ | 必須 | デフォルト | 説明 |
|-----------|------|-----------|------|
| `--entity-name` | ✅ | なし | エンティティ名（PascalCase）<br>例: `Client`, `Project` |
| `--domain` | ✅ | なし | ドメイン名（小文字）<br>例: `client`, `project` |
| `--endpoints` | ❌ | `all` | 生成するエンドポイント（カンマ区切り）<br>例: `list,get,create`<br>選択肢: `list`, `get`, `create`, `update`, `delete`, `all` |
| `--base-dir` | ❌ | `../../../../sourcecode/web` | プロジェクトのベースディレクトリ |
| `--output-dir` | ❌ | 自動検出 | 出力先ディレクトリ（通常は自動検出で十分） |

## 生成されるファイル

```
sourcecode/web/src/main/java/{package_path}/api/{domain}/controller/
└── {EntityName}Controller.java
```

**例**: `--entity-name Client --domain client` の場合
- パッケージ名が `com.example.ai_agent.rest_api` なら
- `src/main/java/com/example/ai_agent/rest_api/api/client/controller/ClientController.java`

## 生成されるエンドポイント

### list（GET /api/{domain}s）
- 一覧取得
- レスポンス: 200 OK + ダミーJSON

### get（GET /api/{domain}s/{id}）
- 詳細取得
- レスポンス: 200 OK + ダミーJSON

### create（POST /api/{domain}s）
- 新規作成
- レスポンス: 201 CREATED

### update（PUT /api/{domain}s/{id}）
- 更新
- レスポンス: 200 OK

### delete（DELETE /api/{domain}s/{id}）
- 削除
- レスポンス: 204 NO_CONTENT

## パッケージ名自動検出

スクリプトは `App.java` のパッケージ宣言から自動的にパッケージ名を検出します。

**検索パス**: `{base-dir}/src/main/java/**/App.java`

**検出例**:
```java
package com.example.ai_agent.rest_api;  // ← この行から検出
```

## テンプレートファイル

テンプレートは `.claude/skills/controller-skill/templates/` に配置：

- `controller_base.java.template` - Controllerクラスの全体構造
- `method_list.java.template` - GETリスト
- `method_get.java.template` - GET詳細
- `method_create.java.template` - POST作成
- `method_update.java.template` - PUT更新
- `method_delete.java.template` - DELETE削除

Jinja2形式で、以下のプレースホルダーを使用：

- `{{ package_name }}` - Javaパッケージ名（例: `com.example.ai_agent.rest_api`）
- `{{ entity_name }}` - エンティティ名（例: `Client`）
- `{{ domain }}` - ドメイン名（例: `client`）
- `{{ entities_path }}` - エンティティパス（例: `clients`、単純に's'を追加）
- `{{ methods }}` - 選択されたメソッドの集合

## 検証

生成後、以下のコマンドで動作確認：

```bash
cd sourcecode/web
mvn compile
mvn spring-boot:run
```

Swagger UI確認：
```
http://localhost:8081/swagger-ui.html
```

エンドポイント動作確認：
```bash
# 認証が必要な場合
curl -u admin:password http://localhost:8081/api/clients
curl -u admin:password http://localhost:8081/api/clients/1
curl -u admin:password -X POST http://localhost:8081/api/clients \
  -H "Content-Type: application/json" \
  -d '{"name": "test"}'
```

## 成功条件

- [ ] `{EntityName}Controller.java` が生成される
- [ ] パッケージ名が自動検出される
- [ ] `@RestController`, `@RequestMapping`, `@Tag` が含まれる
- [ ] 指定したエンドポイントのみが生成される
- [ ] `mvn compile` が成功する（BUILD SUCCESS）
- [ ] Spring Boot起動時にエンドポイントが認識される
- [ ] すべてのエンドポイントが200番台を返す
- [ ] Swagger UIでエンドポイントが表示される

## Phase 1 との違い

| 項目 | Phase 1 | Phase 2 |
|------|---------|---------|
| テンプレート | SKILL.md内に埋め込み | 独立したファイル |
| 生成ロジック | 手動実行 | Pythonスクリプト |
| パッケージ名 | 固定（`com.example.web`） | 自動検出 |
| コンテキスト消費 | 大（329行） | 小（150行程度） |
| 保守性 | 低 | 高 |
| テスト | 困難 | スクリプト単体でテスト可能 |

## トラブルシューティング

### jinja2が見つからない

```bash
pip install jinja2
```

### App.javaが見つからない

- `sourcecode/web/src/main/java/**/App.java` が存在するか確認
- scaffolding-skillを先に実行してApp.javaを生成

### コンパイルエラー

- パッケージ名が正しいか確認
- `mvn clean compile` で再コンパイル
- 生成されたファイルの内容を確認

### エンドポイントが認識されない

- Spring Boot起動ログで `Mapped "GET /api/..."` が出力されているか確認
- `@RestController` と `@RequestMapping` が正しく付与されているか確認

## 参照ファイル

groundTruth内の実装例：
- `groundTruth/web/src/main/java/com/example/web/api/code/controller/CodeController.java`
- `groundTruth/web/src/main/java/com/example/web/api/project/controller/ProjectCreateController.java`
- `groundTruth/web/src/main/java/com/example/web/api/client/controller/ClientController.java`
