# 開発ガイドライン

## 1. 概要

### 1.1 本ドキュメントの目的

本ドキュメントは、開発時に遵守すべきコーディング規約、命名規則、テスト規約、Git規約を定義する。

**主要目的**:
- コードの一貫性と可読性を保証する
- 開発エージェント（Claude Code）が生成するコードの品質基準を明確化する
- チーム開発時の規約統一を図る
- セキュリティベストプラクティスを徹底する

### 1.2 前提ドキュメント

本ドキュメントは、以下のドキュメントを前提とする：

- **glossary.md**: ユビキタス言語定義（用語統一）
- **architecture.md**: 技術仕様書（テクノロジースタック、アーキテクチャパターン）
- **repository-structure.md**: リポジトリ構造定義書（ファイル配置ルール、命名規則）

### 1.3 適用範囲

**対象コード**:
- `groundTruth/` - Ground Truth（参照実装）
- `sourcecode/` - 開発エージェントが生成するコード
- `.claude/skills/` - 開発エージェントのPythonスクリプト

**対象ドキュメント**:
- `docs/` - 永続的ドキュメント
- `.steering/` - 作業単位のドキュメント

---

## 2. Javaコーディング規約

### 2.1 基本原則

| 原則 | 説明 |
|------|------|
| **可読性優先** | 短いコードより読みやすいコードを優先 |
| **SOLID原則** | 単一責任原則、開放閉鎖原則、リスコフの置換原則、インターフェース分離原則、依存性逆転原則 |
| **DRY原則** | Don't Repeat Yourself（重複排除） |
| **YAGNI原則** | You Aren't Gonna Need It（不要な実装を避ける） |

### 2.2 命名規則

#### 2.2.1 クラス・インターフェース

| 種類 | 命名規則 | 例 |
|------|---------|-----|
| **クラス** | PascalCase（名詞） | `ProjectCreateService`, `UserDto` |
| **抽象クラス** | `Abstract` プレフィックス | `AbstractController`, `AbstractService` |
| **インターフェース** | PascalCase（名詞または形容詞） | `Mapper`, `Serializable` |
| **Controller** | `{Entity}{Operation}Controller` | `ProjectCreateController` |
| **Service** | `{Entity}{Operation}Service` | `ProjectCreateService` |
| **Mapper** | `{Entity}{Operation}Mapper` | `ProjectCreateMapper` |
| **DTO（Request）** | `{Entity}{Operation}Request` | `ProjectCreateRequest` |
| **DTO（Response）** | `{Entity}{Operation}Response` | `ProjectCreateBeginResponse` |
| **Entity** | エンティティ名（PascalCase） | `Project`, `Client`, `Organization` |

#### 2.2.2 メソッド

| 種類 | 命名規則 | 例 |
|------|---------|-----|
| **メソッド** | camelCase（動詞 + 名詞） | `createProject`, `findById` |
| **取得系** | `get`, `find`, `search` | `getProject`, `findProjectById`, `searchProjects` |
| **登録系** | `insert`, `create`, `register` | `insertProject`, `createProject` |
| **更新系** | `update`, `modify` | `updateProject`, `modifyStatus` |
| **削除系** | `delete`, `remove` | `deleteProject`, `removeClient` |
| **真偽値** | `is`, `has`, `can` | `isValid`, `hasPermission`, `canUpdate` |
| **テストメソッド** | `test{対象メソッド}_{条件}` | `testCreateProject_Success`, `testValidate_WhenInvalidInput` |

#### 2.2.3 変数

| 種類 | 命名規則 | 例 |
|------|---------|-----|
| **変数** | camelCase（名詞） | `projectName`, `userId` |
| **定数** | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT`, `DEFAULT_PAGE_SIZE` |
| **privateフィールド** | camelCase | `projectCreateService`, `mapper` |
| **ループ変数** | 短縮形可（意味が明確な場合） | `i`, `j`, `index` |
| **コレクション** | 複数形 | `projects`, `users`, `clientIds` |

#### 2.2.4 パッケージ

| パッケージ種類 | 命名規則 | 例 |
|-------------|---------|-----|
| **基本** | 小文字、ドット区切り | `com.example.web` |
| **Controller層** | `{module}.api.{entity}.controller` | `com.example.web.api.project.controller` |
| **Request/Response** | `{module}.api.{entity}.request/response` | `com.example.web.api.project.request` |
| **Service層** | `{module}.{entity}.service` | `com.example.web.project.service` |
| **Mapper層** | `{module}.{entity}.mapper` | `com.example.web.project.mapper` |
| **共通機能** | `{module}.common.{機能名}` | `com.example.web.common.jwt` |

### 2.3 コードフォーマット

#### 2.3.1 インデント

```java
// ✅ 良い例: 4スペースインデント
public class ProjectCreateService {
    private final ProjectCreateMapper mapper;

    public void createProject(ProjectCreateRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Request cannot be null");
        }
        // ...
    }
}

// ❌ 悪い例: タブやスペース2個
public class ProjectCreateService {
  private final ProjectCreateMapper mapper;
	public void createProject(ProjectCreateRequest request) {
	  // ...
	}
}
```

**ルール**:
- インデント: **4スペース**（タブ禁止）
- case文: インデントなし（Checkstyle設定に従う）

#### 2.3.2 行の長さ

```java
// ✅ 良い例: 120文字以内
public ResponseEntity<ProjectCreateBeginResponse> begin() {
    RestTransactionToken token = tokenManager.generateToken();
    return ResponseEntity.ok(new ProjectCreateBeginResponse(token.getTokenString()));
}

// ❌ 悪い例: 120文字超過
public ResponseEntity<ProjectCreateBeginResponse> begin() {
    RestTransactionToken token = tokenManager.generateToken();
    return ResponseEntity.ok(new ProjectCreateBeginResponse(token.getTokenString(), additionalData, extraInfo, someOtherLongParameter));
}

// ✅ 改行して対応
public ResponseEntity<ProjectCreateBeginResponse> begin() {
    RestTransactionToken token = tokenManager.generateToken();
    return ResponseEntity.ok(
        new ProjectCreateBeginResponse(
            token.getTokenString(),
            additionalData,
            extraInfo,
            someOtherLongParameter
        )
    );
}
```

**ルール**: 1行 **120文字以内**

#### 2.3.3 括弧の配置

```java
// ✅ 良い例: K&Rスタイル（左括弧は同じ行）
public class ProjectCreateService {
    public void createProject(ProjectCreateRequest request) {
        if (request.isValid()) {
            // ...
        } else {
            // ...
        }
    }
}

// ❌ 悪い例: 左括弧が次の行
public class ProjectCreateService
{
    public void createProject(ProjectCreateRequest request)
    {
        if (request.isValid())
        {
            // ...
        }
    }
}
```

**ルール**: **K&Rスタイル**（左括弧は同じ行）

#### 2.3.4 import順序

```java
// ✅ 良い例: グループごとに空行で区切る
// 1. java.*
import java.time.LocalDate;
import java.util.List;

// 2. javax.*
import javax.validation.constraints.NotNull;

// 3. com.*
import com.example.common.generated.model.Project;
import com.example.web.project.mapper.ProjectCreateMapper;

// 4. org.*
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// ❌ 悪い例: ワイルドカードインポート、順序バラバラ
import org.springframework.stereotype.*;
import com.example.web.project.mapper.*;
import java.util.*;
```

**ルール**:
1. ワイルドカードインポート（`.*`）**禁止**
2. 静的インポート**推奨しない**（定数は明示的にクラス名付きで参照）
3. import順序: `java.*` → `javax.*` → `com.*` → `org.*`
4. 各グループ間に空行を1行挿入

### 2.4 Javadoc

#### 2.4.1 必須箇所

| 対象 | Javadoc | 例外 |
|------|---------|------|
| **publicクラス** | ✅必須 | なし |
| **publicメソッド** | ✅必須 | getter/setterは任意 |
| **privateメソッド** | ✅必須（Checkstyle設定） | なし |
| **定数** | ✅推奨 | 自明な場合は省略可 |
| **フィールド** | ⚠️publicのみ必須 | privateは任意 |

#### 2.4.2 Javadoc形式

```java
/**
 * プロジェクト作成機能のServiceクラス
 * <p>
 * トランザクション境界を管理し、プロジェクトの登録処理を実行する。
 * 楽観的ロック（versionNo）を使用して排他制御を行う。
 * </p>
 */
@Service
@Transactional
public class ProjectCreateService {

    /**
     * プロジェクトを登録する
     *
     * @param request プロジェクト作成リクエスト
     * @throws IllegalArgumentException リクエストがnullの場合
     * @throws OptimisticLockException 楽観的ロック失敗時
     */
    public void createProject(ProjectCreateRequest request) {
        // ...
    }
}
```

**ルール**:
- クラス: 1行目は概要、`<p>`タグで詳細説明
- メソッド: 概要 + `@param`, `@return`, `@throws`
- 日本語で記述（プロジェクト標準）

### 2.5 コード品質

#### 2.5.1 禁止事項

| 禁止事項 | 理由 | 代替案 |
|---------|------|--------|
| **具体的なコレクション型を変数型に使用** | インターフェースに依存すべき | `List`, `Set`, `Map`を使用 |
| **Exception/Throwableの広範囲catch** | エラーハンドリングが不明確 | 具体的な例外をcatch |
| **Exception/Throwableのthrows** | 呼び出し側が適切に処理できない | 具体的な例外をthrows |
| **ユーティリティクラスのpublicコンストラクタ** | インスタンス化を防ぐ | privateコンストラクタ |
| **nullチェック時のnull.equals()** | NullPointerException | `Objects.equals()` |

**コード例**:

```java
// ❌ 悪い例: 具体的な型
private ArrayList<Project> projects;
private HashMap<String, String> map;

// ✅ 良い例: インターフェース型
private List<Project> projects;
private Map<String, String> map;

// ❌ 悪い例: 広範囲catch
try {
    // ...
} catch (Exception e) {  // 禁止
    log.error("Error", e);
}

// ✅ 良い例: 具体的な例外
try {
    // ...
} catch (OptimisticLockException e) {
    log.error("Optimistic lock failed", e);
    throw new BusinessException("データが更新されています", e);
}

// ❌ 悪い例: nullチェック
if (input.equals("expected")) {  // inputがnullの場合NullPointerException
    // ...
}

// ✅ 良い例: null安全
if ("expected".equals(input)) {  // nullセーフ
    // ...
}

// または
if (Objects.equals(input, "expected")) {  // nullセーフ
    // ...
}
```

#### 2.5.2 推奨事項

| 推奨事項 | 理由 | 例 |
|---------|------|-----|
| **finalフィールド** | イミュータブル化 | `private final ProjectMapper mapper;` |
| **メソッドの短縮** | 可読性、テスト容易性 | 1メソッド50行以内（Checkstyle警告） |
| **早期リターン** | ネストの深さを減らす | ガード節を使用 |
| **Optional使用** | null安全 | `Optional<Project> findById(Integer id)` |
| **Stream API** | 関数型プログラミング | `list.stream().filter(...).collect(...)` |

**コード例**:

```java
// ❌ 悪い例: ネストが深い
public void validate(ProjectCreateRequest request) {
    if (request != null) {
        if (request.getProjectName() != null) {
            if (request.getProjectName().length() > 0) {
                // 検証処理
            }
        }
    }
}

// ✅ 良い例: 早期リターン（ガード節）
public void validate(ProjectCreateRequest request) {
    if (request == null) {
        throw new IllegalArgumentException("Request is null");
    }
    if (request.getProjectName() == null) {
        throw new IllegalArgumentException("Project name is null");
    }
    if (request.getProjectName().isEmpty()) {
        throw new IllegalArgumentException("Project name is empty");
    }

    // 検証処理
}
```

---

## 3. Spring Bootコーディング規約

### 3.1 アノテーション使用ルール

#### 3.1.1 Controller層

```java
@RestController("apiProjectCreateController")  // Bean名を明示（重複防止）
@RequestMapping("/api/projects")
public class ProjectCreateController {

    @GetMapping("/create/begin")
    public ResponseEntity<ProjectCreateBeginResponse> begin() {
        // ...
    }

    @PostMapping
    @RestTransactionTokenCheck  // トランザクショントークン検証
    public ResponseEntity<Void> create(
            @RequestHeader("X-Transaction-Token") String transactionToken,
            @RequestBody @Validated ProjectCreateRequest request) {  // Bean Validation
        // ...
    }
}
```

**ルール**:
- `@RestController` に**Bean名を明示**（`@RestController("bean名")`）
- `@RequestMapping` でベースパスを定義
- `@Validated` で Bean Validation を有効化
- トランザクショントークンは `@RestTransactionTokenCheck` で検証

#### 3.1.2 Service層

```java
@Service
@Transactional  // デフォルト: readOnly=false
public class ProjectCreateService {

    private final ProjectCreateMapper mapper;

    // コンストラクタインジェクション（推奨）
    public ProjectCreateService(ProjectCreateMapper mapper) {
        this.mapper = mapper;
    }

    public void createProject(ProjectCreateRequest request) {
        // ...
    }
}

@Service
@Transactional(readOnly = true)  // 読み取り専用トランザクション
public class ProjectSearchService {
    // ...
}
```

**ルール**:
- Service層には**必ず `@Transactional`** を付与
- 読み取り専用の場合は `readOnly = true` を明示
- 依存性注入は**コンストラクタインジェクション**を使用（`@Autowired` 不要）

#### 3.1.3 Mapper層

```java
@Mapper
public interface ProjectCreateMapper {

    void insertProject(Project project);

    int updateProject(Project project);

    Project selectProjectById(Integer projectId);

    List<Project> selectProjects(ProjectSearchCondition condition);
}
```

**ルール**:
- `@Mapper` を付与（MyBatis）
- メソッド名は MyBatis XML の `id` と一致させる
- 戻り値: `void`（INSERT）、`int`（UPDATE/DELETE の更新件数）、エンティティ/List（SELECT）

### 3.2 Bean Validation

#### 3.2.1 リクエストDTO

```java
public class ProjectCreateRequest {

    @NotNull
    @Size(max = 128)
    private String projectName;

    @NotNull
    private String projectType;

    @NotNull
    private Integer organizationId;

    @NotNull
    @PastOrPresent  // 現在または過去
    private LocalDate projectStartDate;

    @NotNull
    @Future  // 未来
    private LocalDate projectEndDate;

    // getter/setter
}
```

**主要アノテーション**:

| アノテーション | 用途 | 例 |
|-------------|------|-----|
| `@NotNull` | null不可 | 必須項目 |
| `@NotEmpty` | null・空文字列不可 | `@NotEmpty String name` |
| `@NotBlank` | null・空文字列・空白のみ不可 | `@NotBlank String comment` |
| `@Size(min, max)` | 文字列長・コレクションサイズ | `@Size(max = 128)` |
| `@Min`, `@Max` | 数値範囲 | `@Min(1) @Max(100) Integer value` |
| `@Pattern` | 正規表現 | `@Pattern(regexp = "^[0-9]+$")` |
| `@Email` | メールアドレス形式 | `@Email String email` |

### 3.3 エラーハンドリング

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(OptimisticLockException.class)
    public ResponseEntity<ErrorResponse> handleOptimisticLockException(
            OptimisticLockException e) {
        ErrorResponse error = new ErrorResponse(
            "OPTIMISTIC_LOCK_ERROR",
            "データが更新されています。再度取得してください。"
        );
        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
            MethodArgumentNotValidException e) {
        // バリデーションエラー処理
        return ResponseEntity.badRequest().body(errorResponse);
    }
}
```

**ルール**:
- `@RestControllerAdvice` でグローバルエラーハンドリング
- ビジネス例外は適切なHTTPステータスコードを返す
- エラーメッセージは日本語（ユーザー向け）

---

## 4. MyBatisコーディング規約

### 4.1 Mapper Interface

```java
@Mapper
public interface ProjectCreateMapper {

    /**
     * プロジェクトを登録する
     *
     * @param project プロジェクトエンティティ
     */
    void insertProject(Project project);
}
```

**ルール**:
- Mapper Interfaceは `@Mapper` アノテーションを付与
- メソッド名は XML の `<insert id="insertProject">` と一致
- Javadocを記述

### 4.2 MyBatis XML

#### 4.2.1 INSERT

```xml
<insert id="insertProject">
    insert into project (
        project_name,
        project_type,
        project_class,
        organization_id,
        client_id,
        version_no
    ) values (
        #{projectName},
        #{projectType},
        #{projectClass},
        #{organizationId},
        #{clientId},
        #{versionNo}
    )
</insert>
```

**ルール**:
- カラム名・値は縦に揃える（可読性）
- カラム名はsnake_case、プレースホルダーはcamelCase

#### 4.2.2 UPDATE（楽観的ロック）

```xml
<update id="updateProject">
    update project
    set
        project_name = #{projectName},
        project_type = #{projectType},
        version_no = version_no + 1
    where
        project_id = #{projectId}
        and version_no = #{versionNo}  <!-- 楽観的ロック条件 -->
</update>
```

**ルール**:
- `version_no` は `WHERE` 句に必ず含める（楽観的ロック）
- `SET` 句で `version_no = version_no + 1` を実行
- 更新件数を返す（戻り値 `int`）

#### 4.2.3 動的SQL

```xml
<select id="selectProjects" resultType="Project">
    select
        project_id,
        project_name,
        project_type,
        version_no
    from
        project
    <where>
        <if test="projectName != null and projectName != ''">
            and project_name like #{projectName} || '%'
        </if>
        <if test="projectType != null">
            and project_type = #{projectType}
        </if>
    </where>
    order by project_id
</select>
```

**ルール**:
- `<where>` タグで自動的に `WHERE` を挿入
- `<if test="...">` で条件分岐
- LIKE検索は `|| '%'`（PostgreSQL）

---

## 5. テスト規約

### 5.1 テスト分類

| テスト種類 | 配置先 | フレームワーク | 実行タイミング |
|----------|--------|--------------|--------------|
| **ユニットテスト** | `src/test/java/.../service/` | JUnit 5 + Mockito | `mvn test` |
| **統合テスト** | `src/test/java/.../integration/` | Spring Boot Test + Database Rider | `mvn verify` |
| **アーキテクチャテスト** | `src/test/java/.../archunit/` | ArchUnit | `mvn test` |

### 5.2 ユニットテスト

#### 5.2.1 命名規則

```java
@ExtendWith(MockitoExtension.class)
public class ProjectCreateServiceTest {

    @Mock
    private ProjectCreateMapper mapper;

    @InjectMocks
    private ProjectCreateService service;

    @Test
    public void testCreateProject_Success() {
        // given
        ProjectCreateRequest request = new ProjectCreateRequest();
        request.setProjectName("Test Project");
        // ...

        // when
        service.createProject(request);

        // then
        verify(mapper, times(1)).insertProject(any(Project.class));
    }

    @Test
    public void testCreateProject_WhenRequestIsNull_ThrowsException() {
        // given
        ProjectCreateRequest request = null;

        // when & then
        assertThrows(IllegalArgumentException.class, () -> {
            service.createProject(request);
        });
    }
}
```

**ルール**:
- テストクラス名: `{対象クラス名}Test`
- テストメソッド名: `test{メソッド名}_{条件}`
- given-when-then 構造を使用
- Mockitoで依存性をモック化

#### 5.2.2 カバレッジ目標

| 項目 | 目標値 | 測定ツール |
|------|--------|-----------|
| **行カバレッジ** | 80%以上 | JaCoCo |
| **分岐カバレッジ** | 70%以上 | JaCoCo |

**除外対象**:
- 自動生成コード（`generated/model/`）
- DTOのgetter/setter
- Nablarchドメインビーン

### 5.3 統合テスト

```java
@SpringBootTest
@AutoConfigureMockMvc
@DBRider
@DBUnit(caseInsensitiveStrategy = Orthography.LOWERCASE)
public class ProjectCreateIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DataSet(value = "datasets/project/create/setup.xlsx")
    @ExpectedDataSet(value = "datasets/project/create/expected.xlsx")
    public void testCreateProject_Success() throws Exception {
        mockMvc.perform(post("/api/projects")
                .header("X-Transaction-Token", "test-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"projectName\":\"Test Project\"}"))
            .andExpect(status().isCreated());
    }
}
```

**ルール**:
- `@SpringBootTest` でSpringコンテキストを起動
- Database Rider でテストデータ管理（Excel/JSON）
- `@DataSet` で初期データ投入
- `@ExpectedDataSet` で期待値検証

---

## 6. セキュリティガイドライン

### 6.1 OWASP Top 10 対策

| 脆弱性 | 対策 | 実装例 |
|-------|------|--------|
| **SQL Injection** | MyBatisプレースホルダー使用 | `#{parameter}` (NOT `${parameter}`) |
| **XSS** | 入力値エスケープ | Spring MVCの自動エスケープ |
| **CSRF** | トランザクショントークン | `@RestTransactionTokenCheck` |
| **認証不備** | JWT認証 | `JwtAuthenticationFilter` |
| **機密情報漏洩** | ログ出力禁止 | パスワード、トークンをログに出力しない |

### 6.2 セキュアコーディング

```java
// ✅ 良い例: プレースホルダー
<select id="selectUser">
    select * from users where user_id = #{userId}
</select>

// ❌ 悪い例: 文字列連結（SQL Injection脆弱性）
<select id="selectUser">
    select * from users where user_id = ${userId}
</select>

// ✅ 良い例: パスワードをログ出力しない
log.info("User login attempt: userId={}", userId);  // パスワードは含めない

// ❌ 悪い例: 機密情報をログ出力
log.info("User login: userId={}, password={}", userId, password);  // 禁止
```

### 6.3 SpotBugs + FindSecBugs

**自動検出される脆弱性**:
- SQL Injection
- Path Traversal
- XSS
- 不適切な暗号化
- 弱いハッシュアルゴリズム（MD5, SHA-1）

**実行方法**:
```bash
mvn spotbugs:check
```

---

## 7. Gitコミット規約

### 7.1 コミットメッセージ形式

```
<type>: <subject>

<body>

<footer>
```

#### 7.1.1 type（必須）

| type | 説明 | 例 |
|------|------|-----|
| `feat` | 新機能追加 | `feat: Add project create API` |
| `fix` | バグ修正 | `fix: Fix optimistic lock error handling` |
| `docs` | ドキュメント変更 | `docs: Add architecture.md` |
| `style` | コードフォーマット（機能変更なし） | `style: Fix indentation` |
| `refactor` | リファクタリング | `refactor: Simplify validation logic` |
| `test` | テスト追加・修正 | `test: Add ProjectCreateService test` |
| `chore` | ビルド・設定変更 | `chore: Update Maven dependencies` |

#### 7.1.2 subject（必須）

- **英語**で記述
- **動詞の原形**で始める（Add, Fix, Update）
- **末尾にピリオド不要**
- **50文字以内**

#### 7.1.3 body（任意）

- 変更の理由や背景を記述
- 72文字で折り返し

#### 7.1.4 footer（任意）

- Breaking Changes: `BREAKING CHANGE: ...`
- Issue参照: `Closes #123`

### 7.2 コミット例

```bash
git commit -m "feat: Add JWT authentication filter

Implement JwtAuthenticationFilter to validate access tokens on every request.
- Extract token from Authorization header
- Validate signature and expiration
- Set user info to SecurityContext

Closes #45"
```

### 7.3 ブランチ戦略

```mermaid
gitGraph
    commit id: "Initial commit"
    branch feature/ai-agent-development
    checkout feature/ai-agent-development
    commit id: "Add product-requirements.md"
    commit id: "Add functional-design.md"
    commit id: "Add architecture.md"
    checkout main
    merge feature/ai-agent-development
    branch feature/add-search-api
    checkout feature/add-search-api
    commit id: "Add search API"
    commit id: "Add tests"
    checkout main
    merge feature/add-search-api
```

**ブランチ命名規則**:
- `main` - 本番環境
- `feature/{機能名}` - 機能開発
- `fix/{バグ名}` - バグ修正
- `hotfix/{緊急修正名}` - 本番緊急修正

---

## 8. ドキュメント規約

### 8.1 Markdown規約

#### 8.1.1 見出し

```markdown
# h1 - ドキュメントタイトル（1つのみ）

## h2 - 大見出し

### h3 - 中見出し

#### h4 - 小見出し
```

**ルール**:
- h1は1ドキュメントに1つのみ
- h2-h4を使用（h5, h6は使用しない）

#### 8.1.2 コードブロック

````markdown
```java
public class Example {
    // Javaコード
}
```

```bash
mvn clean install
```
````

**ルール**:
- 言語指定を必ず記述（`java`, `bash`, `yaml`, `xml`）

#### 8.1.3 表

```markdown
| 項目 | 説明 | 例 |
|------|------|-----|
| フィールド1 | 説明1 | 例1 |
| フィールド2 | 説明2 | 例2 |
```

**ルール**:
- 表は `|` で区切る
- 2行目は `|------|` で区切り線

### 8.2 図表規約

#### 8.2.1 Mermaid記法（推奨）

```markdown
```mermaid
graph TB
    A[開始] --> B[処理]
    B --> C[終了]
```
```

**用途**:
- フローチャート
- シーケンス図
- ER図

#### 8.2.2 ASCII Art

```
┌─────────────┐
│   Header    │
└─────────────┘
       │
       ↓
┌─────────────┐
│  Task List  │
└─────────────┘
```

**用途**: シンプルな構造図

---

## 9. Pythonコーディング規約（開発エージェント）

### 9.1 基本規約

| 項目 | 規約 | 例 |
|------|------|-----|
| **インデント** | 4スペース | `def function():` |
| **命名** | snake_case | `generate_controller.py` |
| **関数名** | 動詞 + 名詞 | `load_template()`, `replace_placeholders()` |
| **定数** | UPPER_SNAKE_CASE | `MAX_LENGTH = 100` |

### 9.2 docstring

```python
def generate_controller(spec_path: str, template_dir: str, output_path: str) -> None:
    """
    Controllerを生成する

    Args:
        spec_path: 仕様書YAMLのパス
        template_dir: テンプレートディレクトリ
        output_path: 出力先パス

    Returns:
        None

    Raises:
        FileNotFoundError: テンプレートファイルが存在しない場合
        ValueError: 仕様書が不正な場合
    """
    # ...
```

**ルール**:
- 全ての関数にdocstringを記述
- Google Style推奨

---

## 10. 静的解析ツール

### 10.1 実行コマンド

| ツール | コマンド | 目的 |
|-------|---------|------|
| **Checkstyle** | `mvn checkstyle:check` | コードスタイル検証 |
| **SpotBugs** | `mvn spotbugs:check` | バグ検出 |
| **ArchUnit** | `mvn test -Dtest=*ArchUnit*` | アーキテクチャ検証 |
| **JaCoCo** | `mvn jacoco:report` | カバレッジ測定 |

### 10.2 品質基準

| 項目 | 基準 | 合否 |
|------|------|------|
| **Checkstyle** | 違反0件 | ❌ 1件でも違反があれば不合格 |
| **SpotBugs** | 重大バグ0件 | ❌ 重大バグがあれば不合格 |
| **ArchUnit** | 全ルール成功 | ❌ 1ルールでも失敗すれば不合格 |
| **JaCoCo** | 行カバレッジ80%以上 | ⚠️ 推奨（必須ではない） |

---

## 11. 開発エージェント生成コードの品質保証

### 11.1 生成コードの検証フロー

```mermaid
flowchart TB
    A[開発エージェント<br/>コード生成] --> B[mvn compile]
    B --> C{コンパイル<br/>成功?}
    C -->|No| D[❌ エラーレポート]
    C -->|Yes| E[mvn test -Dtest=*ArchUnit*]
    E --> F{ArchUnit<br/>成功?}
    F -->|No| D
    F -->|Yes| G[mvn checkstyle:check]
    G --> H{Checkstyle<br/>成功?}
    H -->|No| D
    H -->|Yes| I[mvn test]
    I --> J{テスト<br/>成功?}
    J -->|No| D
    J -->|Yes| K[✅ 品質保証完了]

    style K fill:#c8e6c9
    style D fill:#ffcdd2
```

### 11.2 検証項目

| 検証項目 | 実行コマンド | 合否基準 |
|---------|------------|---------|
| **1. コンパイル** | `mvn compile` | エラー0件 |
| **2. アーキテクチャ** | `mvn test -Dtest=*ArchUnit*` | 全ルール成功 |
| **3. コードスタイル** | `mvn checkstyle:check` | 違反0件 |
| **4. テスト** | `mvn test` | 全テスト成功 |

---

## 付録

### A. Checkstyle主要ルール

| ルール | 内容 | 違反例 |
|-------|------|--------|
| `ConstantName` | 定数は UPPER_SNAKE_CASE | `maxCount` → `MAX_COUNT` |
| `MethodLength` | メソッド長は150行以内 | 200行のメソッド |
| `JavadocType` | クラスにJavadoc必須 | Javadoc未記載 |
| `JavadocMethod` | メソッドにJavadoc必須 | Javadoc未記載 |
| `IllegalType` | 具体的なコレクション型禁止 | `ArrayList<T>` → `List<T>` |
| `AvoidStarImport` | ワイルドカードインポート禁止 | `import java.util.*;` |

### B. SpotBugs主要ルール

| ルール | 内容 | 違反例 |
|-------|------|--------|
| `NP_NULL_ON_SOME_PATH` | NullPointerExceptionの可能性 | null チェック漏れ |
| `SQL_INJECTION` | SQLインジェクション | 文字列連結でSQL生成 |
| `XSS` | クロスサイトスクリプティング | エスケープ漏れ |
| `RCN_REDUNDANT_NULLCHECK_OF_NONNULL_VALUE` | 不要なnullチェック | `@NotNull`なのにnullチェック |

### C. 参考リンク

| ドキュメント | URL |
|------------|-----|
| **Spring Boot 公式** | https://spring.io/projects/spring-boot |
| **Nablarch 公式** | https://nablarch.github.io/docs/LATEST/doc/ |
| **MyBatis 公式** | https://mybatis.org/mybatis-3/ |
| **Checkstyle** | https://checkstyle.org/ |
| **SpotBugs** | https://spotbugs.github.io/ |
| **OWASP Top 10** | https://owasp.org/www-project-top-ten/ |

---

**以上、開発ガイドライン**
