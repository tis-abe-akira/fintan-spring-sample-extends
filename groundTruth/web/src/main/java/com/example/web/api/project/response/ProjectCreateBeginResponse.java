package com.example.web.api.project.response;

import com.example.web.project.dto.create.OrganizationDto;

import java.util.List;

/**
 * プロジェクト作成開始レスポンス
 */
public class ProjectCreateBeginResponse {

    /** トランザクショントークン */
    private String transactionToken;

    /** 事業部リスト */
    private List<OrganizationDto> divisions;

    /** 部門リスト */
    private List<OrganizationDto> departments;

    public ProjectCreateBeginResponse() {
    }

    public ProjectCreateBeginResponse(String transactionToken, List<OrganizationDto> divisions,
                                       List<OrganizationDto> departments) {
        this.transactionToken = transactionToken;
        this.divisions = divisions;
        this.departments = departments;
    }

    public String getTransactionToken() {
        return transactionToken;
    }

    public void setTransactionToken(String transactionToken) {
        this.transactionToken = transactionToken;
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
