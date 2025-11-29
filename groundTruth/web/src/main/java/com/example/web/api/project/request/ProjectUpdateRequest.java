package com.example.web.api.project.request;

import com.example.web.project.dto.update.ProjectDto;
import nablarch.core.validation.ee.Domain;
import nablarch.core.validation.ee.Required;
import org.springframework.beans.BeanUtils;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * プロジェクト更新リクエスト
 */
public class ProjectUpdateRequest {

    /** プロジェクトID */
    @Required
    @Domain("projectId")
    private Integer projectId;

    /** プロジェクト名 */
    @Required
    @Domain("projectName")
    private String projectName;

    /** プロジェクト種別 */
    @Required
    @Domain("projectType")
    private String projectType;

    /** プロジェクト分類 */
    @Required
    @Domain("projectClass")
    private String projectClass;

    /** プロジェクト開始日付 */
    @Required
    @DateTimeFormat(pattern = "uuuu-MM-dd")
    private LocalDate projectStartDate;

    /** プロジェクト終了日付 */
    @Required
    @DateTimeFormat(pattern = "uuuu-MM-dd")
    private LocalDate projectEndDate;

    /** 顧客ID */
    @Domain("clientId")
    private Integer clientId;

    /** プロジェクトマネージャー */
    @Required
    @Domain("userName")
    private String projectManager;

    /** プロジェクトリーダー */
    @Domain("userName")
    private String projectLeader;

    /** 備考 */
    @Domain("note")
    private String note;

    /** 売上高 */
    @Domain("amountOfMoney")
    private Integer sales;

    /** バージョン番号（楽観ロック） */
    @Required
    private Long versionNo;

    /** 組織ID */
    @Required
    @Domain("organizationId")
    private Integer organizationId;

    // Getters and Setters

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public String getProjectType() {
        return projectType;
    }

    public void setProjectType(String projectType) {
        this.projectType = projectType;
    }

    public String getProjectClass() {
        return projectClass;
    }

    public void setProjectClass(String projectClass) {
        this.projectClass = projectClass;
    }

    public LocalDate getProjectStartDate() {
        return projectStartDate;
    }

    public void setProjectStartDate(LocalDate projectStartDate) {
        this.projectStartDate = projectStartDate;
    }

    public LocalDate getProjectEndDate() {
        return projectEndDate;
    }

    public void setProjectEndDate(LocalDate projectEndDate) {
        this.projectEndDate = projectEndDate;
    }

    public Integer getClientId() {
        return clientId;
    }

    public void setClientId(Integer clientId) {
        this.clientId = clientId;
    }

    public String getProjectManager() {
        return projectManager;
    }

    public void setProjectManager(String projectManager) {
        this.projectManager = projectManager;
    }

    public String getProjectLeader() {
        return projectLeader;
    }

    public void setProjectLeader(String projectLeader) {
        this.projectLeader = projectLeader;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public Integer getSales() {
        return sales;
    }

    public void setSales(Integer sales) {
        this.sales = sales;
    }

    public Long getVersionNo() {
        return versionNo;
    }

    public void setVersionNo(Long versionNo) {
        this.versionNo = versionNo;
    }

    public Integer getOrganizationId() {
        return organizationId;
    }

    public void setOrganizationId(Integer organizationId) {
        this.organizationId = organizationId;
    }

    /**
     * ProjectDtoに変換
     *
     * @return ProjectDto
     */
    public ProjectDto toProjectDto() {
        ProjectDto dto = new ProjectDto();
        BeanUtils.copyProperties(this, dto);
        return dto;
    }
}
