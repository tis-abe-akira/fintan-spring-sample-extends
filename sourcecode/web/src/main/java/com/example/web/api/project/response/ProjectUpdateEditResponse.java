package com.example.web.api.project.response;

import com.example.web.project.dto.update.OrganizationDto;
import com.example.web.project.dto.update.ProjectDto;

import java.util.List;

/**
 * プロジェクト更新編集レスポンス
 */
public class ProjectUpdateEditResponse {

    /** トランザクショントークン */
    private String transactionToken;

    /** プロジェクト情報 */
    private ProjectDto project;

    /** 事業部リスト */
    private List<OrganizationDto> divisions;

    /** 部門リスト */
    private List<OrganizationDto> departments;

    public ProjectUpdateEditResponse() {
    }

    public ProjectUpdateEditResponse(String transactionToken, ProjectDto project,
                                      List<OrganizationDto> divisions, List<OrganizationDto> departments) {
        this.transactionToken = transactionToken;
        this.project = project;
        this.divisions = divisions;
        this.departments = departments;
    }

    public String getTransactionToken() {
        return transactionToken;
    }

    public void setTransactionToken(String transactionToken) {
        this.transactionToken = transactionToken;
    }

    public ProjectDto getProject() {
        return project;
    }

    public void setProject(ProjectDto project) {
        this.project = project;
    }

    public List<OrganizationDto> getDivisions() {
        return divisions;
    }

    public void setDivisions(List<OrganizationDto> divisions) {
        this.divisions = divisions;
    }

    public List<OrganizationDto> getDepartments() {
        return departments;
    }

    public void setDepartments(List<OrganizationDto> departments) {
        this.departments = departments;
    }
}
