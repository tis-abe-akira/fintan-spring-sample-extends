# Retrospective: scaffolding-skill Phase 2 Migration

## 📅 作業期間
- 開始: 2025-11-29
- 完了: 2025-11-29

## ✅ うまくいったこと（Good）

### テンプレート・スクリプト分離
- SKILL.mdからテンプレートを分離し、`.claude/skills/scaffolding-skill/templates/` に配置
- Pythonスクリプト（`generate.py`）で生成ロジックを管理
- Jinja2テンプレートエンジンで柔軟なパラメータ置換を実現

### パッケージ名カスタマイズ
- `--package-name` 引数でパッケージ名を自由に指定可能
- `com.example.web` から `com.example.ai_agent.rest_api` など柔軟に対応
- pom.xml、application.properties、App.java、SecurityConfig.java すべてで一貫したパッケージ名

### スクリプト単体テスト
- Claude Codeツールに依存せず、スクリプト単体で実行・検証可能
- 開発・デバッグが高速化
- パラメータを変えて何度もテスト実行できた

### 段階的な問題解決
- Phase 1でSKILL.md内に埋め込み実装 → 動作確認
- Phase 2でテンプレート・スクリプト分離 → 保守性向上
- 段階的アプローチで安全に移行完了

## ❌ 問題だったこと（Bad）

### 相対パスの計算ミス
- 初回実装時、`--base-dir` のデフォルト値が `../../../` で1階層足りなかった
- 生成先が `.claude/sourcecode/web/` になってしまった
- `../../../../` に修正して解決

### SecurityConfig.javaの追加が後から
- 最初はApp.javaのみで実装
- Spring Security 401/403エラーで追加対応が必要になった
- 最初から認証周りを考慮すべきだった

## 💡 学んだこと（Learned）

### Phase 2アーキテクチャの効果は絶大
- **コンテキスト消費削減**: 300行 → 170行（50%削減）
- SKILL.mdが読みやすく、理解しやすくなった
- テンプレート修正がSKILL.mdに影響しない
- Git diffが明確（Javaコード変更が独立したファイルに）

### テンプレート分離の判断基準
以下の条件を**1つでも**満たすなら、即Phase 2にすべき：
- SKILL.mdが200行を超える見込み
- 生成ファイルが複数（2ファイル以上）
- テンプレートが合計200行を超える
- パラメータ化が必要
- 将来的な拡張予定がある

### Jinja2テンプレートの威力
- `{{ package_name }}`, `{{ package_name_path }}` で一括置換
- テンプレートファイルが直感的で読みやすい
- Pythonエコシステムで標準的な技術

### スクリプト単体実行の重要性
- Claude Codeなしでテスト可能
- デバッグが高速（print()で即確認）
- パラメータを変えて反復テスト可能
- CI/CDにも組み込める（将来）

## 🎯 次に活かすこと（Action）

### 他のスキルもPhase 2化
- controller-skillも同様にPhase 2アーキテクチャに移行
- 今後作成するスキルは最初からPhase 2で実装

### テンプレート設計のベストプラクティス確立
- 1テンプレート = 1ファイル生成
- プレースホルダー命名規則の統一
- テンプレート間で共通のプレースホルダー（`package_name`, `group_id`等）

### スクリプトのエラーハンドリング強化
- ファイル存在確認
- パラメータバリデーション
- わかりやすいエラーメッセージ
- 進捗表示（✓ Generated xxx）

### ドキュメント構造の改善
- CLAUDE.mdに原則だけ記載（簡潔に）
- 各ステアリングディレクトリに `retrospective.md` で詳細記録
- アジャイルのレトロスペクティブ文化の確立

## 📊 定量的データ

### コンテキスト削減
- **Phase 1想定**: 570行（実行手順100行 + テンプレート埋め込み470行）
- **Phase 2実績**: 170行（実行手順のみ）
- **削減量**: 400行（70%削減）

### ファイル構成
- **テンプレートファイル**: 4ファイル
  - `App.java.template` (23行)
  - `SecurityConfig.java.template` (52行)
  - `pom.xml.template` (150行)
  - `application.properties.template` (106行)
- **スクリプト**: `generate.py` (150行)

### ビルド・テスト
- Maven compile: **BUILD SUCCESS** (1.264秒)
- 生成されたパッケージ: `com.example.ai_agent.rest_api`
- 生成ファイル数: 4ファイル + 5ディレクトリ

### 開発時間
- Phase 1実装: 約30分
- Phase 2移行: 約20分
- **合計**: 約50分

## 📝 参考リンク

- コミット: `38a9fad` - refactor: Migrate scaffolding-skill to Phase 2 architecture
- SKILL.md: `.claude/skills/scaffolding-skill/SKILL.md`
- スクリプト: `.claude/skills/scaffolding-skill/scripts/generate.py`
