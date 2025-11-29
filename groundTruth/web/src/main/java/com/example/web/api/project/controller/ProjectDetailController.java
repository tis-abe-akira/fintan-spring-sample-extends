package com.example.web.api.project.controller;

import com.example.common.exception.DataNotFoundException;
import com.example.web.project.dto.detail.ProjectDto;
import com.example.web.project.service.ProjectDetailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * プロジェクト詳細REST APIコントローラー
 */
@Tag(name = "プロジェクト詳細", description = "プロジェクト詳細API")
@RestController("apiProjectDetailController")
@RequestMapping("/api/projects")
public class ProjectDetailController {

    private final ProjectDetailService projectDetailService;

    public ProjectDetailController(ProjectDetailService projectDetailService) {
        this.projectDetailService = projectDetailService;
    }

    /**
     * プロジェクト詳細取得
     *
     * @param projectId プロジェクトID
     * @return プロジェクト詳細
     */
    @Operation(summary = "プロジェクト詳細取得", description = "指定されたプロジェクトIDの詳細情報を取得します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "取得成功",
                    content = @Content(schema = @Schema(implementation = ProjectDto.class))),
            @ApiResponse(responseCode = "400", description = "リクエストパラメータが不正"),
            @ApiResponse(responseCode = "401", description = "認証エラー"),
            @ApiResponse(responseCode = "404", description = "プロジェクトが見つかりません")
    })
    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectDto> getProjectDetail(@PathVariable Integer projectId) {
        ProjectDto project = projectDetailService.findProjectById(projectId);

        if (project == null) {
            throw new DataNotFoundException();
        }

        return ResponseEntity.ok(project);
    }
}
