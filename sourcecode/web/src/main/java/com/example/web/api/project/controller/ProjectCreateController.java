package com.example.web.api.project.controller;

import com.example.web.api.project.request.ProjectCreateRequest;
import com.example.web.api.project.response.ProjectCreateBeginResponse;
import com.example.web.common.token.rest.RestTransactionToken;
import com.example.web.common.token.rest.RestTransactionTokenCheck;
import com.example.web.common.token.rest.RestTransactionTokenManager;
import com.example.web.project.dto.create.OrganizationDto;
import com.example.web.project.dto.create.ProjectDto;
import com.example.web.project.service.ProjectCreateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * プロジェクト作成REST APIコントローラー
 */
@Tag(name = "プロジェクト作成", description = "プロジェクト作成API")
@RestController("apiProjectCreateController")
@RequestMapping("/api/projects")
public class ProjectCreateController {

    private final ProjectCreateService projectCreateService;
    private final RestTransactionTokenManager tokenManager;

    public ProjectCreateController(ProjectCreateService projectCreateService,
                                    RestTransactionTokenManager tokenManager) {
        this.projectCreateService = projectCreateService;
        this.tokenManager = tokenManager;
    }

    /**
     * プロジェクト作成開始
     * トランザクショントークンを発行し、組織リストを取得
     *
     * @return トランザクショントークンと組織リスト
     */
    @Operation(summary = "プロジェクト作成開始", description = "トランザクショントークンを発行し、組織リストを取得します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "成功",
                    content = @Content(schema = @Schema(implementation = ProjectCreateBeginResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "403", description = "権限エラー（プロジェクトマネージャー権限が必要）")
    })
    @GetMapping("/create/begin")
    public ResponseEntity<ProjectCreateBeginResponse> begin() {
        // トランザクショントークン生成
        RestTransactionToken token = tokenManager.generateToken();

        // 組織リスト取得
        List<OrganizationDto> divisions = projectCreateService.selectAllDivision();
        List<OrganizationDto> departments = projectCreateService.selectAllDepartment();

        ProjectCreateBeginResponse response = new ProjectCreateBeginResponse(
                token.getTokenString(),
                divisions,
                departments
        );

        return ResponseEntity.ok(response);
    }

    /**
     * プロジェクト作成
     *
     * @param request プロジェクト作成リクエスト
     * @return 作成結果
     */
    @Operation(summary = "プロジェクト作成", description = "新しいプロジェクトを作成します（トランザクショントークン必須）")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "作成成功"),
            @ApiResponse(responseCode = "400", description = "バリデーションエラーまたはトランザクショントークンエラー"),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "403", description = "権限エラー（プロジェクトマネージャー権限が必要）")
    })
    @PostMapping
    @RestTransactionTokenCheck
    public ResponseEntity<Void> create(
            @Parameter(name = "X-Transaction-Token", description = "トランザクショントークン（/create/beginで取得）",
                       required = true, in = ParameterIn.HEADER)
            @RequestHeader("X-Transaction-Token") String transactionToken,
            @RequestBody @Validated ProjectCreateRequest request) {
        // DTOに変換
        ProjectDto projectDto = request.toProjectDto();

        // プロジェクト登録
        projectCreateService.insertProject(projectDto);

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
