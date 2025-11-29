package com.example.web.api.project.response;

import com.example.web.project.dto.search.OrganizationDto;

import java.util.List;

/**
 * 組織リストレスポンス
 */
public class OrganizationsResponse {

    /** 事業部リスト */
    private List<OrganizationDto> divisions;

    /** 部門リスト */
    private List<OrganizationDto> departments;

    public OrganizationsResponse() {
    }

    public OrganizationsResponse(List<OrganizationDto> divisions, List<OrganizationDto> departments) {
        this.divisions = divisions;
        this.departments = departments;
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
