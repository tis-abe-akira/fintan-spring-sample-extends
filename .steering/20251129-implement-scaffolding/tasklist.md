# Scaffolding実装のタスクリスト

## 1. 準備フェーズ ✅

- [x] ステアリングディレクトリ作成 (`.steering/20251129-implement-scaffolding/`)
- [x] requirements.md 作成
- [x] design.md 作成
- [x] tasklist.md 作成（本ファイル）

## 2. Slash Command実装 ⏳

### 2.1 ディレクトリ確認
- [ ] `.claude/commands/` ディレクトリが存在することを確認

### 2.2 Slash Command作成
- [ ] `.claude/commands/rest-api-project-scaffolding.md` を作成
  - [ ] YAML frontmatter（name, description）
  - [ ] 実行内容の説明
  - [ ] 実行方法の記載
  - [ ] 生成後の確認コマンド記載

## 3. Scaffolding Skill実装 ⏳

### 3.1 ディレクトリ作成
- [ ] `.claude/skills/scaffolding-skill/` ディレクトリを作成

### 3.2 SKILL.md作成
- [ ] `.claude/skills/scaffolding-skill/SKILL.md` を作成
  - [ ] YAML frontmatter（name, description, allowed-tools）
  - [ ] 実行手順の記載
  - [ ] 生成ルールの記載
  - [ ] 参照ファイルの記載

### 3.3 Skill実装内容（SKILL.mdに記述する処理）
以下の処理をSKILL.md内に記述する：

#### Step 1: groundTruthファイル読み取り
- [ ] `groundTruth/parent/pom.xml` を読み取る
- [ ] `groundTruth/web/pom.xml` を読み取る
- [ ] `groundTruth/web/src/main/resources/application.properties` を読み取る

#### Step 2: pom.xml生成
- [ ] `groundTruth/web/pom.xml` の内容をベースに作成
- [ ] `<relativePath>` 要素を `../../groundTruth/parent/pom.xml` に変更
- [ ] `sourcecode/web/pom.xml` に書き込み

#### Step 3: application.properties生成
- [ ] groundTruthから読み取った内容をそのままコピー
- [ ] `sourcecode/web/src/main/resources/application.properties` に書き込み

#### Step 4: ディレクトリ構造作成
- [ ] `sourcecode/web/src/main/java/com/example/web/api/` 作成
- [ ] `sourcecode/web/src/main/java/com/example/web/common/` 作成
- [ ] `sourcecode/web/src/main/resources/` 作成（既存の場合はスキップ）
- [ ] `sourcecode/web/src/test/java/com/example/web/` 作成

#### Step 5: 検証
- [ ] `cd sourcecode/web && mvn compile` を実行
- [ ] BUILD SUCCESS を確認
- [ ] エラー時はエラーメッセージを出力

## 4. テスト・検証フェーズ ⏳

### 4.1 動作確認
- [ ] `/rest-api-project-scaffolding` コマンドを実行
- [ ] エラーなく実行完了することを確認

### 4.2 生成物確認
- [ ] `sourcecode/web/pom.xml` が生成されていることを確認
- [ ] pom.xml に `<relativePath>../../groundTruth/parent/pom.xml</relativePath>` が含まれることを確認
- [ ] `sourcecode/web/src/main/resources/application.properties` が生成されていることを確認
- [ ] ディレクトリ構造が正しく作成されていることを確認

### 4.3 Maven検証
- [ ] `cd sourcecode/web` に移動
- [ ] `mvn compile` を実行
- [ ] BUILD SUCCESS を確認
- [ ] `target/classes/` ディレクトリが作成されることを確認

## 5. ドキュメント更新フェーズ ⏳

### 5.1 README更新（オプション）
- [ ] `sourcecode/web/README.md` を作成（必要に応じて）
- [ ] 使用方法、ビルド方法を記載

### 5.2 永続的ドキュメント確認
- [ ] `docs/functional-design.md` Section 3 と整合性確認
- [ ] `docs/architecture.md` Section 3.1.2 と整合性確認

## 6. コミット・完了フェーズ ⏳

### 6.1 Git コミット
- [ ] ステアリングファイルをコミット
  - [ ] `.steering/20251129-implement-scaffolding/requirements.md`
  - [ ] `.steering/20251129-implement-scaffolding/design.md`
  - [ ] `.steering/20251129-implement-scaffolding/tasklist.md`
- [ ] Slash Commandをコミット
  - [ ] `.claude/commands/rest-api-project-scaffolding.md`
- [ ] Skillをコミット
  - [ ] `.claude/skills/scaffolding-skill/SKILL.md`
- [ ] 生成物をコミット（オプション）
  - [ ] `sourcecode/web/pom.xml`
  - [ ] `sourcecode/web/src/main/resources/application.properties`

### 6.2 コミットメッセージ
```
feat: Add scaffolding slash command and skill

Implement /rest-api-project-scaffolding command to generate
Spring Boot REST API project skeleton.

- Add slash command: .claude/commands/rest-api-project-scaffolding.md
- Add scaffolding-skill: .claude/skills/scaffolding-skill/SKILL.md
- Generate sourcecode/web/pom.xml with relativePath to groundTruth/parent
- Generate sourcecode/web/src/main/resources/application.properties
- Create directory structure (api, common, test)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
```

## 7. 次のタスク（別ステアリング）

scaffolding実装完了後、次のステアリングディレクトリを作成して以下を実装：

- [ ] `.steering/YYYYMMDD-implement-controller-skill/`
  - [ ] controller-skill 実装
  - [ ] Controller.java.template 作成
- [ ] `.steering/YYYYMMDD-implement-mapper-skill/`
  - [ ] mapper-skill 実装
  - [ ] Mapper.java.template 作成
  - [ ] Mapper.xml.template 作成
- [ ] `.steering/YYYYMMDD-implement-service-skill/`
  - [ ] service-skill 実装
  - [ ] SimpleCrudService.java.template 作成
  - [ ] ComplexService.java.template 作成

---

## 進捗状況

- **Phase 1 (準備)**: ✅ 完了
- **Phase 2 (Slash Command)**: ⏳ 実装中
- **Phase 3 (Skill)**: ⏳ 未着手
- **Phase 4 (テスト・検証)**: ⏳ 未着手
- **Phase 5 (ドキュメント更新)**: ⏳ 未着手
- **Phase 6 (コミット)**: ⏳ 未着手
