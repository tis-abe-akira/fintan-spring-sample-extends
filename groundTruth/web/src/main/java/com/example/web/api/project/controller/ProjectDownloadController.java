package com.example.web.api.project.controller;

import com.example.common.exception.DataNotFoundException;
import com.example.web.api.project.response.ProjectDownloadBeginResponse;
import com.example.web.api.project.response.ProjectDownloadRequestResponse;
import com.example.web.api.project.response.ProjectDownloadStatusResponse;
import com.example.web.common.token.rest.RestTransactionToken;
import com.example.web.common.token.rest.RestTransactionTokenCheck;
import com.example.web.common.token.rest.RestTransactionTokenManager;
import com.example.web.project.configuration.ProjectDownloadProperties;
import com.example.web.project.model.download.ProjectsByUserView;
import com.example.web.project.service.ProjectDownloadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;

/**
 * プロジェクトダウンロードREST APIコントローラー
 */
@Tag(name = "ファイルダウンロード", description = "ユーザー別従事プロジェクト一覧ダウンロード")
@RestController("apiProjectDownloadController")
@RequestMapping("/api/projects/download")
public class ProjectDownloadController {

    private final ProjectDownloadService service;
    private final RestTransactionTokenManager tokenManager;
    private final ProjectDownloadProperties properties;
    private final DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ofPattern("uuuuMMddHHmmss");

    public ProjectDownloadController(ProjectDownloadService service,
                                      RestTransactionTokenManager tokenManager,
                                      ProjectDownloadProperties properties) {
        this.service = service;
        this.tokenManager = tokenManager;
        this.properties = properties;
    }

    /**
     * ダウンロード開始
     * ダウンロード可能状態を確認しトークンを発行
     *
     * @return トランザクショントークンとダウンロード状態
     */
    @Operation(summary = "ダウンロード開始", description = "ダウンロード可能状態を確認しトークンを発行")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "成功",
                    content = @Content(schema = @Schema(implementation = ProjectDownloadBeginResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "404", description = "ユーザー情報が見つかりません")
    })
    @GetMapping("/begin")
    public ResponseEntity<ProjectDownloadBeginResponse> begin() {
        String loginId = SecurityContextHolder.getContext().getAuthentication().getName();

        // ユーザー情報取得
        ProjectsByUserView view = service.selectProjectsByUserByLoginId(loginId);
        if (view == null) {
            throw new DataNotFoundException();
        }

        // ダウンロード可能状態チェック（処理中または未処理でない = ダウンロード可能）
        boolean canDownload = !view.isNotBeAbleToCreateFile();

        // トランザクショントークン発行
        RestTransactionToken token = tokenManager.generateToken();

        ProjectDownloadBeginResponse response = new ProjectDownloadBeginResponse(
            token.getTokenString(),
            canDownload,
            view.getStatus(),
            view.getRequestDatetime()
        );

        return ResponseEntity.ok(response);
    }

    /**
     * ダウンロード要求登録
     * ファイル生成要求を登録（バッチ処理で非同期に生成）
     *
     * @param transactionToken トランザクショントークン
     * @return ダウンロード要求結果
     */
    @Operation(summary = "ダウンロード要求", description = "ファイル生成要求を登録")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "202", description = "要求受付成功",
                    content = @Content(schema = @Schema(implementation = ProjectDownloadRequestResponse.class))),
            @ApiResponse(responseCode = "400", description = "バリデーションエラーまたはトランザクショントークンエラー"),
            @ApiResponse(responseCode = "401", description = "認証エラー")
    })
    @PostMapping("/request")
    @RestTransactionTokenCheck
    public ResponseEntity<ProjectDownloadRequestResponse> request(
            @Parameter(name = "X-Transaction-Token", description = "トランザクショントークン（/beginで取得）",
                       required = true, in = ParameterIn.HEADER)
            @RequestHeader("X-Transaction-Token") String transactionToken) {

        String loginId = SecurityContextHolder.getContext().getAuthentication().getName();

        // リクエスト登録（バッチ処理が検知して実行）
        service.request(loginId);

        ProjectDownloadRequestResponse response = new ProjectDownloadRequestResponse(
            "ダウンロードファイル作成要求を受け付けました。ステータスを確認してください。"
        );

        return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);
    }

    /**
     * 処理状況確認
     * ファイル生成状況を確認（ポーリング用）
     *
     * @return ファイル生成状況
     */
    @Operation(summary = "処理状況確認", description = "ファイル生成状況を確認（ポーリング用、5秒間隔推奨）")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "成功",
                    content = @Content(schema = @Schema(implementation = ProjectDownloadStatusResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "404", description = "ユーザー情報が見つかりません")
    })
    @GetMapping("/status")
    public ResponseEntity<ProjectDownloadStatusResponse> status() {
        String loginId = SecurityContextHolder.getContext().getAuthentication().getName();

        ProjectsByUserView view = service.selectProjectsByUserByLoginId(loginId);
        if (view == null) {
            throw new DataNotFoundException();
        }

        // ファイル準備完了判定（未作成または有効期限切れでない）
        boolean fileReady = !view.isUncreatedOrExpired();

        ProjectDownloadStatusResponse response = new ProjectDownloadStatusResponse(
            view.getStatus(),
            view.getRequestDatetime(),
            view.getCreateDatetime(),
            fileReady
        );

        return ResponseEntity.ok(response);
    }

    /**
     * ファイルダウンロード
     * 生成されたCSVファイルをダウンロード
     *
     * @return CSVファイル
     */
    @Operation(summary = "ファイルダウンロード", description = "生成されたCSVファイルをダウンロード")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "ダウンロード成功"),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "404", description = "ダウンロード可能なファイルがありません")
    })
    @GetMapping("/file")
    public ResponseEntity<Resource> downloadFile() {
        String loginId = SecurityContextHolder.getContext().getAuthentication().getName();

        ProjectsByUserView view = service.selectProjectsByUserByLoginId(loginId);
        if (view == null) {
            throw new DataNotFoundException();
        }

        // ファイル名チェック
        if (view.getFileName() == null) {
            throw new DataNotFoundException();
        }

        // ファイルパス構築
        Path filePath = Paths.get(properties.getDir(), view.getFileName());

        // ファイル存在チェック
        if (!Files.exists(filePath)) {
            throw new DataNotFoundException();
        }

        // 有効期限チェック（expire_datetimeがnullでない場合のみ）
        if (view.getExpireDatetime() != null && view.getExpireDatetime().isBefore(java.time.LocalDateTime.now())) {
            throw new DataNotFoundException();
        }

        // ダウンロードファイル名生成
        String downloadFileName;
        if (view.getCreateDatetime() != null) {
            downloadFileName = "ユーザ別従事プロジェクト_" + view.getCreateDatetime().format(dateTimeFormatter) + ".csv";
        } else {
            downloadFileName = "ユーザ別従事プロジェクト.csv";
        }

        // ResponseEntity<Resource>で返却
        Resource resource = new FileSystemResource(filePath);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + downloadFileName + "\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(resource);
    }
}
