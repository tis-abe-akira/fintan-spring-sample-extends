# Scaffolding実装の要求内容

## 1. 概要

開発エージェント（Claude Code）の最初のスキルとして、Spring Boot REST APIプロジェクトの骨格を生成する scaffolding 機能を実装する。

## 2. 背景・目的

### 2.1 背景
- Phase 2で6つの永続的ドキュメント（docs/）を作成完了
- Phase 3として、開発エージェントの実装を開始
- controller-skill、service-skill、mapper-skill等の後続スキルを実装する前に、プロジェクト骨格が必要
- 骨格がなければ、後続スキルの動作確認ができない

### 2.2 目的
- `sourcecode/web/` ディレクトリにSpring Boot Mavenプロジェクトの骨格を生成
- 既存の `groundTruth/parent/` と `groundTruth/common/` を相対パスで参照
- `mvn compile` が成功する最小限の構成を提供

## 3. ユーザーストーリー

**As a** 開発者
**I want** プロジェクト初期構築を自動化したい
**So that** 手動でのpom.xml作成やディレクトリ構造作成の手間を省ける

## 4. 受け入れ条件

### 4.1 必須要件
- [ ] `/rest-api-project-scaffolding` スラッシュコマンドを実行できる
- [ ] `sourcecode/web/pom.xml` が生成される
- [ ] `sourcecode/web/src/main/resources/application.properties` が生成される
- [ ] 必要なディレクトリ構造が作成される
- [ ] `cd sourcecode/web && mvn compile` が成功する（BUILD SUCCESS）

### 4.2 生成されるファイル・ディレクトリ
- `sourcecode/web/pom.xml`
  - `<parent>` で `groundTruth/parent/pom.xml` を相対パス参照
  - `<dependency>` で `sample-project-common` を参照
  - artifactId: `sample-project-web`
- `sourcecode/web/src/main/resources/application.properties`
  - `groundTruth/web/src/main/resources/application.properties` をそのままコピー
- `sourcecode/web/src/main/java/com/example/web/api/` （空）
- `sourcecode/web/src/main/java/com/example/web/common/` （空）
- `sourcecode/web/src/test/java/com/example/web/` （空）

### 4.3 生成されないもの
- `sourcecode/parent/` - groundTruth/parent/ を参照するため不要
- `sourcecode/common/` - groundTruth/common/ を参照するため不要

## 5. 制約事項

### 5.1 技術的制約
- Maven 3.8+ が必要
- Java 17が必要
- `groundTruth/parent/pom.xml` と `groundTruth/common/` が存在していることが前提

### 5.2 実装方針
- **Phase 1（今回）**: テンプレート不使用、直接コピー＋relativePath修正のみ
- **Phase 2（将来）**: テンプレート化（pom.xml.template、application.properties.template）

## 6. 非機能要件

### 6.1 パフォーマンス
- 実行時間: 5秒以内で完了すること

### 6.2 可用性
- 複数回実行しても問題ないこと（べき等性）
- エラー時には明確なエラーメッセージを出力すること

### 6.3 保守性
- 将来的にテンプレート化できる設計にすること
- 生成ロジックはスキル内に集約すること

## 7. 影響範囲

### 7.1 新規作成ファイル
- `.claude/commands/rest-api-project-scaffolding.md`
- `.claude/skills/scaffolding-skill/SKILL.md`
- `sourcecode/web/pom.xml`
- `sourcecode/web/src/main/resources/application.properties`
- ディレクトリ構造

### 7.2 既存ファイルへの影響
- なし（読み取りのみ）

## 8. 参照ドキュメント

- `docs/product-requirements.md` - Section 4.2（Scaffolding Phase）
- `docs/functional-design.md` - Section 3（scaffolding-skill）
- `docs/architecture.md` - Section 3.1.2（Mavenマルチモジュール構成）
- `docs/repository-structure.md` - Section 3.4、3.5（sourcecode/、.claude/構造）
- `docs/development-guidelines.md` - Section 2（Javaコーディング規約）
- `/Users/akiraabe/.claude/plans/lazy-purring-ocean.md` - scaffolding実装計画
