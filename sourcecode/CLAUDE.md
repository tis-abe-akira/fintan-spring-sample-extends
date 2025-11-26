# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Spring BootベースのサンプルプロジェクトでNablarchライブラリを統合しています。
ドメインバリデーション、コード管理、業務日付管理などの機能でNablarchの高品質な成果物を再利用しています。

## プロジェクト構成

マルチモジュールMavenプロジェクトで構成:

- **parent**: すべてのモジュールの親POM。依存ライブラリとプラグインのバージョンを一元管理
- **common**: 共通機能とNablarchとSpring Bootの統合設定。web/api/batchから依存される
- **web**: Spring Web MVCとThymeleafを使用したWebアプリケーション (ポート:8080)
- **api**: REST APIプロジェクト (ポート:8090)
- **batch**: Spring Batchを使用したバッチ処理プロジェクト

## 技術スタック

- Java 17
- Spring Boot 3.2.0
- Nablarch 6
- MyBatis 3.0.3
- PostgreSQL 14.2
- Database Rider (テスト用)
- ArchUnit (アーキテクチャテスト用)
- JaCoCo (カバレッジ)
- Checkstyle + SpotBugs (静的解析)

## 開発の準備

### 1. データベース起動

```bash
docker compose up -d
```

PostgreSQL 14.2がポート5432で起動します。

### 2. parentモジュールのインストール

```bash
cd parent
mvn install
cd ..
```

### 3. commonモジュールのセットアップ

```bash
cd common

# DBセットアップ(初回またはDB洗い替え時)
mvn -P gsp generate-resources

# MyBatis用Model自動生成
mvn mybatis-generator:generate

# commonモジュールをローカルリポジトリへインストール
mvn install -DskipTests

cd ..
```

**重要**: commonモジュールはweb/api/batchから依存されるため、最初に必ずインストールが必要です。

## ビルドとテスト

### 各モジュールのビルド

```bash
# 特定のモジュールでビルド
cd <module-name>  # web, api, batch, common
mvn clean package

# テストスキップでビルド
mvn clean package -DskipTests
```

### テスト実行

```bash
# すべてのテストを実行
mvn test

# 特定のテストクラスを実行
mvn test -Dtest=TestClassName

# 特定のテストメソッドを実行
mvn test -Dtest=TestClassName#methodName
```

### 静的解析

```bash
# CheckstyleとSpotBugsを実行
mvn verify

# Checkstyleのみ
mvn checkstyle:check

# SpotBugsのみ
mvn spotbugs:check
```

静的解析の設定ファイルは`static-analysis/`ディレクトリに格納されています。

### カバレッジレポート

```bash
mvn verify
# target/site/jacoco/index.html にレポートが生成される
```

## アプリケーション起動

### Web (ポート:8080)

```bash
cd web
mvn spring-boot:run
```

ブラウザで http://localhost:8080 にアクセス。

**注意**: webの一部機能はapiのエンドポイントを参照するため、apiも同時に起動しておく必要があります。

**ログイン情報**:
- ログインID: `10000001`〜`10000005`
- パスワード: `pass123-`
- プロジェクトマネージャ権限: `10000001`, `10000002`

### API (ポート:8090)

```bash
cd api
mvn spring-boot:run
```

動作確認:
```bash
curl http://localhost:8090/clients
```

### Batch

バッチはジョブ名を指定して起動します:

```bash
cd batch

# プロジェクト一括登録(CSVからワークテーブルへ)
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.batch.job.name=BA1060201

# プロジェクト一括登録(ワークから本テーブルへ)
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.batch.job.name=BA1060202

# 期間内プロジェクト一括出力
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.batch.job.name=BA1060101

# 常駐バッチ(ユーザ別従事プロジェクト抽出)
mvn spring-boot:run -Dspring-boot.run.arguments="--resident-batch.enabled=true --resident-batch.job-id=BA1060301 --resident-batch.spring-batch-job-name=BA1060301 --spring.batch.job.enabled=false"

# 業務日付更新バッチ
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.batch.job.name=BA1070101 --project.update-business-date.segment-id=00"
```

## アーキテクチャ

### レイヤー構成

- **Controller**: HTTPリクエストを処理し、ServiceまたはMapperを呼び出す
- **Service**: ビジネスロジックを実装
- **Mapper**: MyBatisマッパーインターフェース。SQLはXMLファイルに記述
- **DTO**: データ転送オブジェクト
- **Model**: MyBatis Generatorで自動生成されるテーブル対応クラス(`common/src/main/java/com/example/common/generated/model/`)

### Nablarch統合

`common`モジュールの`com.example.common.nablarch`パッケージにNablarchとSpring Bootの統合設定があります:

- **validation**: ドメインバリデーション
- **code**: コード管理
- **date**: 業務日付管理
- **mail**: メール送信機能
- **db**: データベース関連ユーティリティ

### MyBatis設定

- **Modelの自動生成**: `mvn mybatis-generator:generate`で`common/src/main/resources/entity/data-model.edm`から生成
- **Mapperインターフェース**: 各モジュールの`mapper`パッケージに配置
- **Mapper XML**: `src/main/resources/com/example/<module-name>/<feature>/mapper/`に配置
- **注意**: MyBatis Generatorは楽観排他制御に対応していないため、Modelのみを生成し、Mapperは手動で作成

## データベース操作

### DBのリセット

```bash
cd common
mvn -P gsp generate-resources
```

これによりデータベースが洗い替えされ初期状態に戻ります。

### Modelの再生成

テーブル構造を変更した場合:

1. `common/src/main/resources/entity/data-model.edm`を編集
2. DBをセットアップ: `mvn -P gsp generate-resources`
3. Modelを再生成: `mvn mybatis-generator:generate`
4. commonを再インストール: `mvn install -DskipTests`

## コンテナイメージ生成

```bash
cd <web または api>
mvn spring-boot:build-image -DskipTests
```

## 参考情報

このサンプルは[Springアプリ開発ノウハウ集](https://fintan-contents.github.io/spring-crib-notes/latest/html/index.html)のノウハウを使用しています:

- 二重送信防止
- SpringからNablarchの機能を利用する際のノウハウ
