---
name: scaffolding-skill
description: Spring Boot REST APIプロジェクトの骨格を生成する。Pythonスクリプトとテンプレートを使用し、パッケージ名をカスタマイズ可能。
allowed-tools: Bash, Read
---

# Scaffolding Skill (Phase 2)

このスキルは、Spring Boot REST APIプロジェクトの初期骨格を生成します。

## 特徴

- ✅ **テンプレートベース**: `.claude/skills/scaffolding-skill/templates/` に分離
- ✅ **Pythonスクリプト**: `.claude/skills/scaffolding-skill/scripts/generate.py` で生成ロジックを管理
- ✅ **パッケージ名カスタマイズ可能**: `com.example.web` や `com.example.ai_agent.rest_api` など
- ✅ **保守性向上**: テンプレートとロジックが分離され、コンテキスト消費を削減

## 実行手順

### 必要な準備

Pythonの`jinja2`パッケージが必要です：

```bash
pip install jinja2
```

### 基本実行（デフォルトパッケージ名: com.example.web）

```bash
cd .claude/skills/scaffolding-skill/scripts
python generate.py
```

### カスタムパッケージ名で実行

```bash
cd .claude/skills/scaffolding-skill/scripts
python generate.py --package-name com.example.ai_agent.rest_api
```

### すべてのオプション

```bash
python generate.py \
  --package-name com.example.ai_agent.rest_api \
  --group-id com.example \
  --artifact-id sample-project-web \
  --version 2.0.0 \
  --base-dir ../../../sourcecode/web
```

## 生成されるファイル

```
sourcecode/web/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/{package_path}/
│   │   │   ├── App.java
│   │   │   ├── api/                    (空)
│   │   │   └── common/config/
│   │   │       └── SecurityConfig.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/{package_path}/        (空)
```

**例**: `--package-name com.example.ai_agent.rest_api` の場合
- `src/main/java/com/example/ai_agent/rest_api/App.java`
- `src/main/java/com/example/ai_agent/rest_api/common/config/SecurityConfig.java`

## 生成されるファイルの内容

### App.java
- Spring Bootメインクラス
- `@SpringBootApplication` アノテーション

### SecurityConfig.java
- Spring Security設定（開発用）
- CSRF無効化
- Basic認証（`admin` / `password`）
- Swagger UI認証免除

### pom.xml
- 親POM参照（`../../groundTruth/parent/pom.xml`）
- 共通モジュール依存
- Spring Boot、MyBatis、PostgreSQL等の依存関係

### application.properties
- Spring Security設定（`admin` / `password`）
- データベース接続情報
- MyBatis設定
- Swagger設定（パッケージスキャン対応）

## 検証

生成後、以下のコマンドで動作確認：

```bash
cd sourcecode/web
mvn compile
mvn spring-boot:run
```

認証テスト：
```bash
curl -u admin:password http://localhost:8081/actuator/health
```

## テンプレートファイル

テンプレートは `.claude/skills/scaffolding-skill/templates/` に配置：

- `App.java.template`
- `SecurityConfig.java.template`
- `pom.xml.template`
- `application.properties.template`

Jinja2形式で、以下のプレースホルダーを使用：

- `{{ package_name }}` - Javaパッケージ名（例: `com.example.web`）
- `{{ package_name_path }}` - ファイルパス形式（例: `com/example/web`）
- `{{ group_id }}` - Maven group ID
- `{{ artifact_id }}` - Maven artifact ID
- `{{ version }}` - プロジェクトバージョン

## 成功条件

- [ ] `sourcecode/web/pom.xml` が生成される
- [ ] pom.xml に `<relativePath>../../groundTruth/parent/pom.xml</relativePath>` が含まれる
- [ ] `App.java` が指定したパッケージに生成される
- [ ] `SecurityConfig.java` が生成される
- [ ] `application.properties` が生成される
- [ ] `mvn compile` が成功する（BUILD SUCCESS）
- [ ] `mvn spring-boot:run` が成功する
- [ ] `curl -u admin:password` で認証が通る

## Phase 1 との違い

| 項目 | Phase 1 | Phase 2 |
|------|---------|---------|
| テンプレート | SKILL.md内に埋め込み | 独立したファイル |
| 生成ロジック | 手動実行 | Pythonスクリプト |
| パッケージ名 | 固定（`com.example.web`） | カスタマイズ可能 |
| コンテキスト消費 | 大（数百行） | 小（数十行） |
| 保守性 | 低 | 高 |

## トラブルシューティング

### jinja2が見つからない

```bash
pip install jinja2
```

### 生成されたファイルがコンパイルエラー

- パッケージ名が正しいか確認
- `groundTruth/parent/pom.xml` が存在するか確認
- `mvn clean compile` で再コンパイル

### Spring Boot起動失敗

- `App.java` が生成されているか確認
- `SecurityConfig.java` が生成されているか確認
