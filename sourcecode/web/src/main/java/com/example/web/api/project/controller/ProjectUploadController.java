package com.example.web.api.project.controller;

import com.example.web.api.project.response.ProjectUploadBeginResponse;
import com.example.web.common.token.rest.RestTransactionToken;
import com.example.web.common.token.rest.RestTransactionTokenCheck;
import com.example.web.common.token.rest.RestTransactionTokenManager;
import com.example.web.project.configuration.ProjectUploadProperties;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * プロジェクトアップロードREST APIコントローラー
 */
@Tag(name = "ファイルアップロード", description = "プロジェクト一括登録（CSVファイルアップロード）")
@RestController("apiProjectUploadController")
@RequestMapping("/api/projects/upload")
public class ProjectUploadController {

    private final RestTransactionTokenManager tokenManager;
    private final ProjectUploadProperties properties;

    public ProjectUploadController(RestTransactionTokenManager tokenManager,
                                    ProjectUploadProperties properties) {
        this.tokenManager = tokenManager;
        this.properties = properties;
    }

    /**
     * アップロード開始
     * トランザクショントークンを発行
     *
     * @return トランザクショントークン
     */
    @Operation(summary = "アップロード開始", description = "トランザクショントークンを発行")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "成功",
                    content = @Content(schema = @Schema(implementation = ProjectUploadBeginResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "403", description = "権限エラー（プロジェクトマネージャー権限が必要）")
    })
    @GetMapping("/begin")
    public ResponseEntity<ProjectUploadBeginResponse> begin() {
        RestTransactionToken token = tokenManager.generateToken();
        return ResponseEntity.ok(new ProjectUploadBeginResponse(token.getTokenString()));
    }

    /**
     * ファイルアップロード
     * CSVファイルを直接アップロード（512KB制限）
     *
     * @param transactionToken トランザクショントークン
     * @param file アップロードファイル
     * @return アップロード結果
     */
    @Operation(summary = "ファイルアップロード", description = "CSVファイルをアップロード（512KB制限）")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "アップロード成功"),
            @ApiResponse(responseCode = "400", description = "バリデーションエラーまたはトランザクショントークンエラー"),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "403", description = "権限エラー（プロジェクトマネージャー権限が必要）")
    })
    @PostMapping
    @RestTransactionTokenCheck
    public ResponseEntity<Void> upload(
            @Parameter(name = "X-Transaction-Token", description = "トランザクショントークン（/beginで取得）",
                       required = true, in = ParameterIn.HEADER)
            @RequestHeader("X-Transaction-Token") String transactionToken,
            @RequestPart("file") MultipartFile file) {

        // バリデーション
        validateFile(file);

        // ファイル保存（一時保存なし、直接最終保存先へ）
        saveFile(file);

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * ファイルバリデーション
     *
     * @param file アップロードファイル
     */
    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("ファイルが指定されていません。");
        }
        if (file.getSize() > 512000) { // 512KB
            throw new IllegalArgumentException("ファイルサイズが512KBを超えています。");
        }
        if (file.getOriginalFilename() == null || file.getOriginalFilename().isBlank()) {
            throw new IllegalArgumentException("ファイル名が無効です。");
        }
    }

    /**
     * ファイル保存
     *
     * @param file アップロードファイル
     */
    private void saveFile(MultipartFile file) {
        String filename = generateFilename();
        // アップロードディレクトリのパスを絶対パスに解決
        Path uploadDir = Paths.get(properties.getDir()).toAbsolutePath().normalize();
        Path destinationPath = uploadDir.resolve(filename);

        try {
            // アップロードディレクトリを作成（既に存在する場合は何もしない）
            Files.createDirectories(uploadDir);
            file.transferTo(destinationPath.toFile());
        } catch (IOException e) {
            throw new RuntimeException("ファイル保存に失敗しました。", e);
        }
    }

    /**
     * ファイル名生成
     *
     * @return 生成されたファイル名
     */
    private String generateFilename() {
        String timestamp = DateTimeFormatter.ofPattern("uuuuMMddHHmmss")
                .format(LocalDateTime.now());
        String randomSuffix = RandomStringUtils.randomAlphanumeric(4);
        return "uploaded-projects_" + timestamp + "_" + randomSuffix + ".csv";
    }
}
