package com.example.web.api.project.request;

import com.example.web.common.validation.ArrayDomain;
import com.example.web.project.model.search.ProjectSearchCriteria;
import jakarta.validation.constraints.AssertTrue;
import nablarch.core.validation.ee.Domain;
import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/**
 * プロジェクト検索リクエスト
 */
public class ProjectSearchRequest {

    /** 事業部 */
    @Domain("organizationId")
    private Integer divisionId;

    /** 部門 */
    @Domain("organizationId")
    private Integer organizationId;

    /** プロジェクト種別 */
    @ArrayDomain("projectType")
    private String[] projectTypes = {};

    /** プロジェクト分類 */
    @ArrayDomain("projectClass")
    private String[] projectClasses = {};

    /** 売上高_実績_FROM */
    @Domain("amountOfMoney")
    private Integer salesFrom;

    /** 売上高_実績_TO */
    @Domain("amountOfMoney")
    private Integer salesTo;

    /** 開始日_FROM */
    @DateTimeFormat(pattern = "uuuu-MM-dd")
    private LocalDate projectStartDateFrom;

    /** 開始日_TO */
    @DateTimeFormat(pattern = "uuuu-MM-dd")
    private LocalDate projectStartDateTo;

    /** 終了日_FROM */
    @DateTimeFormat(pattern = "uuuu-MM-dd")
    private LocalDate projectEndDateFrom;

    /** 終了日_TO */
    @DateTimeFormat(pattern = "uuuu-MM-dd")
    private LocalDate projectEndDateTo;

    /** プロジェクト名 */
    @Domain("projectName")
    private String projectName;

    /** ページNo */
    @Domain("pageNumber")
    private Integer pageNumber;

    // Getters and Setters

    public Integer getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Integer divisionId) {
        this.divisionId = divisionId;
    }

    public Integer getOrganizationId() {
        return organizationId;
    }

    public void setOrganizationId(Integer organizationId) {
        this.organizationId = organizationId;
    }

    public String[] getProjectTypes() {
        return projectTypes;
    }

    public void setProjectTypes(String[] projectTypes) {
        this.projectTypes = projectTypes;
    }

    public String[] getProjectClasses() {
        return projectClasses;
    }

    public void setProjectClasses(String[] projectClasses) {
        this.projectClasses = projectClasses;
    }

    public Integer getSalesFrom() {
        return salesFrom;
    }

    public void setSalesFrom(Integer salesFrom) {
        this.salesFrom = salesFrom;
    }

    public Integer getSalesTo() {
        return salesTo;
    }

    public void setSalesTo(Integer salesTo) {
        this.salesTo = salesTo;
    }

    public LocalDate getProjectStartDateFrom() {
        return projectStartDateFrom;
    }

    public void setProjectStartDateFrom(LocalDate projectStartDateFrom) {
        this.projectStartDateFrom = projectStartDateFrom;
    }

    public LocalDate getProjectStartDateTo() {
        return projectStartDateTo;
    }

    public void setProjectStartDateTo(LocalDate projectStartDateTo) {
        this.projectStartDateTo = projectStartDateTo;
    }

    public LocalDate getProjectEndDateFrom() {
        return projectEndDateFrom;
    }

    public void setProjectEndDateFrom(LocalDate projectEndDateFrom) {
        this.projectEndDateFrom = projectEndDateFrom;
    }

    public LocalDate getProjectEndDateTo() {
        return projectEndDateTo;
    }

    public void setProjectEndDateTo(LocalDate projectEndDateTo) {
        this.projectEndDateTo = projectEndDateTo;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public Integer getPageNumber() {
        return pageNumber;
    }

    public void setPageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    // Validation

    @AssertTrue(message = "{validator.priceRange.message}")
    public boolean isSalesFromLessThanSalesTo() {
        if (salesFrom == null || salesTo == null) {
            return true;
        }
        return salesFrom <= salesTo;
    }

    @AssertTrue(message = "{validator.dateRange.message}")
    public boolean isStartDateFromBeforeToDate() {
        if (projectStartDateFrom == null || projectStartDateTo == null) {
            return true;
        }
        return !projectStartDateFrom.isAfter(projectStartDateTo);
    }

    @AssertTrue(message = "{validator.dateRange.message}")
    public boolean isEndDateFromBeforeToDate() {
        if (projectEndDateFrom == null || projectEndDateTo == null) {
            return true;
        }
        return !projectEndDateFrom.isAfter(projectEndDateTo);
    }

    /**
     * ProjectSearchCriteriaに変換
     *
     * @param size ページサイズ
     * @return ProjectSearchCriteria
     */
    public ProjectSearchCriteria toProjectSearchCriteria(int size) {
        ProjectSearchCriteria criteria = new ProjectSearchCriteria();
        BeanUtils.copyProperties(this, criteria);

        Pageable pageable = PageRequest.of(pageNumber != null ? pageNumber : 0, size);
        criteria.setPageable(pageable);

        return criteria;
    }
}
