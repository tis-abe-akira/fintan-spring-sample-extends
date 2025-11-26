package com.example.web.api.project.controller;

import com.example.common.exception.DataNotFoundException;
import com.example.web.api.project.request.ProjectUpdateRequest;
import com.example.web.api.project.response.ProjectUpdateEditResponse;
import com.example.web.common.token.rest.RestTransactionToken;
import com.example.web.common.token.rest.RestTransactionTokenCheck;
import com.example.web.common.token.rest.RestTransactionTokenManager;
import com.example.web.project.dto.update.OrganizationDto;
import com.example.web.project.dto.update.ProjectDto;
import com.example.web.project.service.ProjectUpdateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * プロジェクト更新REST APIコントローラー
 */
@Tag(name = "プロジェクト更新", description = "プロジェクト更新API")
@RestController("apiProjectUpdateController")
@RequestMapping("/api/projects")
public class ProjectUpdateController {

    private final ProjectUpdateService projectUpdateService;
    private final RestTransactionTokenManager tokenManager;

    public ProjectUpdateController(ProjectUpdateService projectUpdateService,
                                    RestTransactionTokenManager tokenManager) {
        this.projectUpdateService = projectUpdateService;
        this.tokenManager = tokenManager;
    }

    /**
     * プロジェクト編集画面用データ取得
     * トランザクショントークンを発行し、プロジェクト情報と組織リストを取得
     *
     * @param projectId プロジェクトID
     * @return トランザクショントークンとプロジェクト情報、組織リスト
     */
    @Operation(summary = "プロジェクト編集用データ取得",
               description = "トランザクショントークンを発行し、プロジェクト情報と組織リストを取得します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "成功",
                    content = @Content(schema = @Schema(implementation = ProjectUpdateEditResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "403", description = "権限エラー（プロジェクトマネージャー権限が必要）"),
            @ApiResponse(responseCode = "404", description = "プロジェクトが見つかりません")
    })
    @GetMapping("/{projectId}/edit")
    public ResponseEntity<ProjectUpdateEditResponse> edit(@PathVariable Integer projectId) {
        // トランザクショントークン生成
        RestTransactionToken token = tokenManager.generateToken();

        // プロジェクト取得
        ProjectDto project = projectUpdateService.findProjectById(projectId);
        if (project == null) {
            throw new DataNotFoundException();
        }

        // 組織リスト取得
        List<OrganizationDto> divisions = projectUpdateService.selectAllDivision();
        List<OrganizationDto> departments = projectUpdateService.selectAllDepartment();

        ProjectUpdateEditResponse response = new ProjectUpdateEditResponse(
                token.getTokenString(),
                project,
                divisions,
                departments
        );

        return ResponseEntity.ok(response);
    }

    /**
     * プロジェクト更新
     *
     * @param projectId プロジェクトID
     * @param request プロジェクト更新リクエスト
     * @return 更新結果
     */
    @Operation(summary = "プロジェクト更新",
               description = "プロジェクト情報を更新します（トランザクショントークン必須、楽観ロック）")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "更新成功"),
            @ApiResponse(responseCode = "400", description = "バリデーションエラーまたはトランザクショントークンエラー"),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "403", description = "権限エラー（プロジェクトマネージャー権限が必要）"),
            @ApiResponse(responseCode = "404", description = "プロジェクトが見つかりません"),
            @ApiResponse(responseCode = "409", description = "楽観ロックエラー（他のユーザーが更新済み）")
    })
    @PutMapping("/{projectId}")
    @RestTransactionTokenCheck
    public ResponseEntity<Void> update(
            @PathVariable Integer projectId,
            @Parameter(name = "X-Transaction-Token", description = "トランザクショントークン（/{projectId}/editで取得）",
                       required = true, in = ParameterIn.HEADER)
            @RequestHeader("X-Transaction-Token") String transactionToken,
            @RequestBody @Validated ProjectUpdateRequest request) {
        // パスのprojectIdとリクエストのprojectIdが一致するかチェック
        if (!projectId.equals(request.getProjectId())) {
            throw new IllegalArgumentException("プロジェクトIDが一致しません。");
        }

        // DTOに変換
        ProjectDto projectDto = request.toProjectDto();

        // プロジェクト更新（楽観ロック）
        projectUpdateService.updateProject(projectDto);

        return ResponseEntity.ok().build();
    }
}
