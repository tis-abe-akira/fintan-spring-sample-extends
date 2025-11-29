---
name: scaffolding-skill
description: Spring Boot REST APIプロジェクトの骨格を生成する。groundTruth/parent/とgroundTruth/common/を相対パスで参照する形でpom.xmlを生成し、application.propertiesとディレクトリ構造を作成する。
allowed-tools: Read, Write, Bash
---

# Scaffolding Skill

このスキルは、Spring Boot REST APIプロジェクトの初期骨格（pom.xml、application.properties、ディレクトリ構造）を生成します。

## 重要な設計決定

- **`sourcecode/parent/` と `sourcecode/common/` は作らない**
- **`groundTruth/parent/` と `groundTruth/common/` を相対パスで参照する**
- `sourcecode/web/` のみを生成する

## 実行手順

### Step 1: groundTruthファイル読み取り

以下のファイルを読み取ります：

1. `groundTruth/parent/pom.xml` - 親POM情報を取得
2. `groundTruth/web/pom.xml` - Web module構成を取得
3. `groundTruth/web/src/main/resources/application.properties` - 設定情報を取得

### Step 2: sourcecode/web/pom.xml 生成

`groundTruth/web/pom.xml` をベースに、以下の変更を加えて `sourcecode/web/pom.xml` を生成します：

**重要な変更点**：
- `<parent>` セクションの `<relativePath>` を `../../groundTruth/parent/pom.xml` に変更
- その他の内容（dependencies、build等）は `groundTruth/web/pom.xml` と同じ

**生成するpom.xmlの構造**：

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

        <!-- groundTruth/web/pom.xml の他の依存関係をすべてコピー -->
    </dependencies>

    <build>
        <!-- groundTruth/web/pom.xml のbuildセクションをコピー -->
    </build>
</project>
```

**実装のポイント**：
- `groundTruth/web/pom.xml` から `<relativePath>` 要素以外をコピー
- `<relativePath>` 要素を `../../groundTruth/parent/pom.xml` に置き換える
- または、`<parent>` セクション全体を新しく書き直す

### Step 3: application.properties 生成

`groundTruth/web/src/main/resources/application.properties` をそのまま `sourcecode/web/src/main/resources/application.properties` にコピーします。

**プレースホルダー置換は行いません**（Phase 1のシンプル実装のため）。

### Step 4: ディレクトリ構造作成

以下のディレクトリを作成します：

```bash
mkdir -p sourcecode/web/src/main/java/com/example/web/api
mkdir -p sourcecode/web/src/main/java/com/example/web/common
mkdir -p sourcecode/web/src/main/resources
mkdir -p sourcecode/web/src/test/java/com/example/web
```

### Step 5: 検証

生成したファイルが正しくコンパイルできることを確認します：

```bash
cd sourcecode/web
mvn compile
```

**期待結果**：
- `BUILD SUCCESS` が表示される
- `target/classes/` ディレクトリが作成される
- コンパイルエラーが発生しない

**エラー時の対処**：
- エラーメッセージを出力
- pom.xmlの記述を確認
- relativePath が正しく設定されているか確認

## 生成ルール

### pom.xml
- **parent参照**: `<relativePath>../../groundTruth/parent/pom.xml</relativePath>`
- **artifactId**: `sample-project-web`（固定）
- **dependencies**: groundTruth/web/pom.xml と同じ内容をコピー
- **build**: groundTruth/web/pom.xml と同じ内容をコピー

### application.properties
- groundTruth/web/src/main/resources/application.properties を**そのままコピー**
- プレースホルダー置換なし（Phase 1）
- 将来的に Phase 2 でプレースホルダー化を検討

### ディレクトリ構造
- `src/main/java/com/example/web/api/` - Controller層（空）
- `src/main/java/com/example/web/common/` - 共通機能（空）
- `src/test/java/com/example/web/` - テストコード（空）

## エラーハンドリング

### groundTruthファイルが存在しない場合
- エラーメッセージを出力
- `groundTruth/parent/pom.xml`, `groundTruth/web/pom.xml`, `groundTruth/web/src/main/resources/application.properties` が存在することを確認

### mvn compile が失敗した場合
- エラーログを表示
- 手動修正を促すメッセージを出力
- よくあるエラー：
  - relativePath が正しく設定されていない
  - 依存関係の記述ミス

### 既存ファイルがある場合
- 上書きして良いか確認（またはスキップ）
- べき等性を保つ（複数回実行しても同じ結果）

## 参照ファイル

1. `groundTruth/parent/pom.xml` - 親POM情報（groupId, artifactId, version）
2. `groundTruth/web/pom.xml` - Web module構成（dependencies, build）
3. `groundTruth/web/src/main/resources/application.properties` - 設定ファイル

## 実装方針

### Phase 1（今回）
- テンプレート不使用
- groundTruth/web/pom.xml の内容をほぼそのままコピー
- `<relativePath>` だけを修正
- application.properties はそのままコピー

**理由**: テンプレート化すべき箇所が少ない（親POMのrelativePathのみ）

### Phase 2（将来）
- pom.xml.template 作成
- application.properties.template 作成
- Pythonスクリプトでプレースホルダー置換

## 成功条件

- [ ] `sourcecode/web/pom.xml` が生成される
- [ ] pom.xml に `<relativePath>../../groundTruth/parent/pom.xml</relativePath>` が含まれる
- [ ] `sourcecode/web/src/main/resources/application.properties` が生成される
- [ ] ディレクトリ構造が作成される
- [ ] `mvn compile` が成功する（BUILD SUCCESS）
