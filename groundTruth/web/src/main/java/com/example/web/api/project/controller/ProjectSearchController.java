package com.example.web.api.project.controller;

import com.example.web.api.project.request.ProjectSearchRequest;
import com.example.web.api.project.response.OrganizationsResponse;
import com.example.web.api.project.response.ProjectSearchResponse;
import com.example.web.project.dto.search.OrganizationDto;
import com.example.web.project.dto.search.ProjectDto;
import com.example.web.project.model.search.ProjectSearchCriteria;
import com.example.web.project.service.ProjectSearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * プロジェクト検索REST APIコントローラー
 */
@Tag(name = "プロジェクト検索", description = "プロジェクト検索API")
@RestController("apiProjectSearchController")
@RequestMapping("/api/projects")
public class ProjectSearchController {

    private static final int PAGE_SIZE = 20;

    private final ProjectSearchService projectSearchService;

    public ProjectSearchController(ProjectSearchService projectSearchService) {
        this.projectSearchService = projectSearchService;
    }

    /**
     * プロジェクト検索
     *
     * @param request 検索条件
     * @return 検索結果
     */
    @Operation(summary = "プロジェクト検索", description = "検索条件に基づいてプロジェクトを検索します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "検索成功",
                    content = @Content(schema = @Schema(implementation = ProjectSearchResponse.class))),
            @ApiResponse(responseCode = "400", description = "バリデーションエラー"),
            @ApiResponse(responseCode = "401", description = "認証エラー")
    })
    @GetMapping
    public ResponseEntity<ProjectSearchResponse> searchProjects(
            @ModelAttribute @Validated ProjectSearchRequest request) {

        // 検索条件をCriteriaに変換
        ProjectSearchCriteria criteria = request.toProjectSearchCriteria(PAGE_SIZE);

        // プロジェクト検索
        Page<ProjectDto> projectPage = projectSearchService.selectProjectes(criteria);

        // レスポンス作成
        ProjectSearchResponse response = new ProjectSearchResponse(
                projectPage.getContent(),
                projectPage.getTotalElements(),
                projectPage.getTotalPages(),
                projectPage.getNumber(),
                request
        );

        return ResponseEntity.ok(response);
    }

    /**
     * 組織リスト取得
     *
     * @return 組織リスト（事業部・部門）
     */
    @Operation(summary = "組織リスト取得", description = "すべての事業部と部門のリストを取得します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "取得成功",
                    content = @Content(schema = @Schema(implementation = OrganizationsResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー")
    })
    @GetMapping("/organizations")
    public ResponseEntity<OrganizationsResponse> getOrganizations() {
        List<OrganizationDto> divisions = projectSearchService.selectAllDivision();
        List<OrganizationDto> departments = projectSearchService.selectAllDepartment();

        OrganizationsResponse response = new OrganizationsResponse(divisions, departments);
        return ResponseEntity.ok(response);
    }
}
