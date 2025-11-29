package com.example.web.project.model.detail;

import com.example.common.generated.model.Project;

/**
 * クエリの結果を投入するModel。
 * 
 * @author sample
 */
public class ProjectView extends Project {

    /** 組織名 */
    private String organizationName;

    /** 上位組織名 */
    private String divisionName;

    /** 顧客名 */
    private String clientName;

    /**
     * 組織名を取得する。
     *
     * @return 組織名
     */
    public String getOrganizationName() {
        return organizationName;
    }

    /**
     * 組織名を設定する。
     *
     * @param organizationName 組織名
     */
    public void setOrganizationName(String organizationName) {
        this.organizationName = organizationName;
    }

    /**
     * 上位組織名を取得する。
     *
     * @return 上位組織名ID
     */
    public String getDivisionName() {
        return divisionName;
    }

    /**
     * 上位組織名を設定する。
     *
     * @param divisionName 上位組織名
     */
    public void setDivisionName(String divisionName) {
        this.divisionName = divisionName;
    }

    /**
     * 顧客名を取得する。
     *
     * @return 顧客名
     */
    public String getClientName() {
        return clientName;
    }

    /**
     * 顧客名を設定する。
     *
     * @param clientName 顧客名
     */
    public void setClientName(String clientName) {
        this.clientName = clientName;
    }
}