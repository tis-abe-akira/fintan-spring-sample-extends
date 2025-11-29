# ユビキタス言語定義 (Glossary)

## メタレベル用語（開発エージェント関連）

### 開発エージェント (Development Agent)
このリポジトリで構築するAIエージェント（Claude Code）。
ドキュメントを読み取り、ターゲットアプリを段階的に構築する役割を持つ。

**英語**: Development Agent
**日本語**: 開発エージェント
**文脈**: エージェントのワークフロー、プロセス設計、ドキュメント生成ロジックなど

**関連用語**:
- AIビルダー
- 構築エージェント
- Claude Code

---

### ターゲットアプリ (Target Application)
開発エージェントが構築する成果物であるSpring Boot REST APIアプリケーション。
`groundTruth/`ディレクトリに正解実装が格納されている。

**英語**: Target Application
**日本語**: ターゲットアプリ、ターゲットアプリケーション
**文脈**: アプリケーションのアーキテクチャ、レイヤー構造、ドメイン設計など

**関連用語**:
- RestAPI成果物
- アプリケーション本体
- 成果物アプリ

---

### Ground Truth
ターゲットアプリの正解実装。`groundTruth/`ディレクトリに格納されている。
開発エージェントの出力品質を評価するための基準となる。

**英語**: Ground Truth
**日本語**: グラウンドトゥルース、正解実装、基準実装
**文脈**: ベンチマーク、品質評価、実装比較

---

## アプリケーションレベル用語（ターゲットアプリ関連）

### 永続的ドキュメント (Persistent Documents)
`docs/`ディレクトリに配置される、ターゲットアプリ全体の設計を定義するドキュメント。
アプリケーションの基本設計や方針が変わらない限り更新されない。

**英語**: Persistent Documents
**日本語**: 永続的ドキュメント
**配置**: `docs/`

**含まれるドキュメント**:
- product-requirements.md
- functional-design.md
- architecture.md
- repository-structure.md
- development-guidelines.md
- glossary.md

---

### 作業単位のドキュメント (Steering Documents)
`.steering/[YYYYMMDD]-[開発タイトル]/`ディレクトリに配置される、特定の開発作業における要求・設計を定義するドキュメント。
作業完了後は参照用として保持されるが、新しい作業では新しいディレクトリを作成する。

**英語**: Steering Documents, Work Unit Documents
**日本語**: 作業単位のドキュメント、ステアリングドキュメント
**配置**: `.steering/[YYYYMMDD]-[開発タイトル]/`

**含まれるドキュメント**:
- requirements.md
- design.md
- tasklist.md

---

## ドメイン用語（今後追加予定）

（ターゲットアプリのドメイン用語はここに追加）

---

## 技術用語

### Mermaid記法
Markdown内に直接記述できるダイアグラム記法。
図表のバージョン管理が容易で、ツール不要で編集可能。

**英語**: Mermaid Syntax
**日本語**: Mermaid記法
**用途**: フローチャート、ER図、シーケンス図など

---

## 命名規則

### ステアリングディレクトリ
**形式**: `.steering/[YYYYMMDD]-[開発タイトル]/`
**例**:
- `.steering/20250103-initial-implementation/`
- `.steering/20250115-add-tag-feature/`
- `.steering/20250120-fix-filter-bug/`

**ルール**:
- 日付は YYYYMMDD 形式
- 開発タイトルはケバブケース（小文字、ハイフン区切り）
- 簡潔で内容を表す名前
