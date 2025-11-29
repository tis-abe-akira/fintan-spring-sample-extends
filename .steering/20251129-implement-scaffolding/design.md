# Scaffolding実装の設計

## 1. 設計概要

### 1.1 アプローチ
- **Phase 1（今回）**: テンプレート不使用、直接コピー＋relativePath修正
- **理由**: テンプレート化すべき箇所が少ない（親POMのrelativePathのみ）
- **将来拡張**: Phase 2でテンプレート化（DB接続情報等のプレースホルダー化）

### 1.2 重要な設計決定（ユーザー承認済み）
- **`sourcecode/parent/` と `sourcecode/common/` は作らない**
- **`groundTruth/parent/` と `groundTruth/common/` を相対パスで参照する**
- Maven の `<relativePath>` 機能を使用

## 2. コンポーネント設計

### 2.1 Slash Command
**ファイル**: `.claude/commands/rest-api-project-scaffolding.md`

**責務**:
- ユーザーからのコマンド受付
- `scaffolding-skill` の起動

**実装内容**:
```markdown
---
name: rest-api-project-scaffolding
description: Spring Boot REST APIプロジェクトの骨格を生成する
---

# REST API Project Scaffolding

プロジェクトの初期構造を生成します。

## 実行内容
1. `sourcecode/web/pom.xml` を生成
2. `sourcecode/web/src/main/resources/application.properties` を生成
3. ディレクトリ構造を作成

## 実行方法
```
/rest-api-project-scaffolding
```

## 生成後の確認
```
cd sourcecode/web
mvn compile
```
```

### 2.2 Scaffolding Skill
**ファイル**: `.claude/skills/scaffolding-skill/SKILL.md`

**責務**:
- `groundTruth/` 配下のファイルを読み取り
- `sourcecode/web/` 配下にファイル生成
- ディレクトリ構造作成
- 検証（mvn compile）

**許可ツール**:
- `Read`: groundTruthファイル読み取り
- `Write`: sourcecode配下にファイル書き込み
- `Bash`: ディレクトリ作成、Maven実行

**処理フロー**:
```mermaid
flowchart TB
    A[Start: /rest-api-project-scaffolding] --> B[Read groundTruth/parent/pom.xml]
    B --> C[Read groundTruth/web/pom.xml]
    C --> D[Read groundTruth/web/.../application.properties]

    D --> E[Generate sourcecode/web/pom.xml]
    E --> F[Modify <relativePath> element]

    F --> G[Copy application.properties]

    G --> H[Create directory structure]
    H --> I[mkdir -p src/main/java/com/example/web/api]
    I --> J[mkdir -p src/main/java/com/example/web/common]
    J --> K[mkdir -p src/test/java/com/example/web]

    K --> L[Verify: mvn compile]
    L --> M{BUILD SUCCESS?}
    M -->|Yes| N[Report success]
    M -->|No| O[Report error]

    style A fill:#e1f5ff
    style E fill:#fff4e1
    style F fill:#ffecb3
    style G fill:#fff4e1
    style H fill:#e8f5e9
    style L fill:#fce4ec
    style N fill:#c8e6c9
    style O fill:#ffcdd2
```

## 3. データ構造設計

### 3.1 生成する pom.xml の構造

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <!-- 重要: 相対パスで親POMを参照 -->
    <parent>
        <groupId>com.example</groupId>
        <artifactId>sample-project-parent</artifactId>
        <version>2.0.0</version>
        <relativePath>../../groundTruth/parent/pom.xml</relativePath>
    </parent>

    <artifactId>sample-project-web</artifactId>
    <name>sample-project-web</name>
    <description>Sample Spring Boot Web Application</description>

    <dependencies>
        <!-- 共通モジュール参照 -->
        <dependency>
            <groupId>com.example</groupId>
            <artifactId>sample-project-common</artifactId>
        </dependency>

        <!-- groundTruth/web/pom.xml の他の依存関係をコピー -->
        <!-- Spring Boot Starter Web -->
        <!-- MyBatis Spring Boot Starter -->
        <!-- PostgreSQL Driver -->
        <!-- Spring Security -->
        <!-- JWT -->
        <!-- etc... -->
    </dependencies>

    <build>
        <plugins>
            <!-- Spring Boot Maven Plugin -->
        </plugins>
    </build>
</project>
```

**変更点**:
- `<relativePath>` を `../../groundTruth/parent/pom.xml` に変更
- その他は `groundTruth/web/pom.xml` と同じ

### 3.2 application.properties

**方針**: `groundTruth/web/src/main/resources/application.properties` をそのままコピー

**理由**:
- Phase 1ではテンプレート化しない
- DB接続情報等は開発環境と同じ設定で問題ない
- Phase 2で必要に応じてプレースホルダー化

## 4. ディレクトリ構造

### 4.1 生成前
```
sourcecode/
├── api/target/       # 既存
├── batch/target/     # 既存
├── common/target/    # 既存
└── web/target/       # 既存
```

### 4.2 生成後
```
sourcecode/
└── web/
    ├── pom.xml                                    # ✅ 生成
    ├── src/
    │   ├── main/
    │   │   ├── java/com/example/web/             # ✅ 生成
    │   │   │   ├── api/                          # 空ディレクトリ
    │   │   │   └── common/                       # 空ディレクトリ
    │   │   └── resources/
    │   │       └── application.properties        # ✅ 生成
    │   └── test/
    │       └── java/com/example/web/             # ✅ 生成（空）
    └── target/                                    # 既存
```

## 5. 実装手順

### 5.1 Phase 1: Slash Command作成
1. `.claude/commands/` ディレクトリが存在することを確認
2. `rest-api-project-scaffolding.md` を作成

### 5.2 Phase 2: Skill Definition作成
1. `.claude/skills/scaffolding-skill/` ディレクトリを作成
2. `SKILL.md` を作成（YAML frontmatter + Markdown instructions）

### 5.3 Phase 3: Skill実装内容
スキルが実行する処理（SKILL.md に記述）：

1. **groundTruthファイル読み取り**
   ```bash
   Read groundTruth/parent/pom.xml
   Read groundTruth/web/pom.xml
   Read groundTruth/web/src/main/resources/application.properties
   ```

2. **pom.xml生成**
   - `groundTruth/web/pom.xml` をベースに作成
   - `<relativePath>` 要素を `../../groundTruth/parent/pom.xml` に変更
   - Write tool で `sourcecode/web/pom.xml` に書き込み

3. **application.properties生成**
   - Read tool で読み取った内容をそのまま Write
   - `sourcecode/web/src/main/resources/application.properties` に書き込み

4. **ディレクトリ構造作成**
   ```bash
   mkdir -p sourcecode/web/src/main/java/com/example/web/api
   mkdir -p sourcecode/web/src/main/java/com/example/web/common
   mkdir -p sourcecode/web/src/main/resources
   mkdir -p sourcecode/web/src/test/java/com/example/web
   ```

5. **検証**
   ```bash
   cd sourcecode/web
   mvn compile
   ```
   - 期待結果: `BUILD SUCCESS`
   - エラー時: エラーメッセージを出力

## 6. エラーハンドリング

### 6.1 想定されるエラー
| エラー | 原因 | 対処 |
|-------|------|------|
| `groundTruth/parent/pom.xml not found` | groundTruthディレクトリが存在しない | エラーメッセージ出力、実行中断 |
| `mvn compile failed` | pom.xmlの記述ミス | エラーログを表示、手動修正を促す |
| `sourcecode/web/ already exists` | 既に生成済み | 上書き確認、またはスキップ |

### 6.2 べき等性保証
- 複数回実行しても同じ結果になるように実装
- 既存ファイルがある場合は上書き（または確認）

## 7. テスト方針

### 7.1 検証項目
- [ ] `/rest-api-project-scaffolding` コマンドが実行できる
- [ ] `sourcecode/web/pom.xml` が生成される
- [ ] pom.xml に `<relativePath>../../groundTruth/parent/pom.xml</relativePath>` が含まれる
- [ ] `application.properties` が生成される
- [ ] ディレクトリ構造が作成される
- [ ] `mvn compile` が成功する

### 7.2 検証コマンド
```bash
cd sourcecode/web
mvn compile
```

期待結果:
```
[INFO] BUILD SUCCESS
[INFO] Total time:  X.XXX s
[INFO] Finished at: YYYY-MM-DDTHH:MM:SS+09:00
```

## 8. 将来拡張（Phase 2）

### 8.1 テンプレート化
- `pom.xml.template` 作成
- `application.properties.template` 作成
- Pythonスクリプトでプレースホルダー置換

### 8.2 プレースホルダー例
```properties
# application.properties.template
spring.datasource.url={{DB_URL}}
spring.datasource.username={{DB_USERNAME}}
spring.datasource.password={{DB_PASSWORD}}
```

### 8.3 パラメータ化
- プロジェクト名、パッケージ名をパラメータ化
- `-p project_name=myapp` のようにコマンドライン引数で指定

## 9. 参照ファイル

- `groundTruth/parent/pom.xml` - 親POM情報
- `groundTruth/web/pom.xml` - Web module構成
- `groundTruth/web/src/main/resources/application.properties` - 設定ファイル
- `docs/functional-design.md` - Section 3（scaffolding-skill仕様）
- `docs/architecture.md` - Section 3.1.2（Mavenマルチモジュール構成）
