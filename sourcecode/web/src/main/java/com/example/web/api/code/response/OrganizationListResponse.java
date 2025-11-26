package com.example.web.api.code.response;

import java.util.List;

/**
 * 組織一覧レスポンス
 */
public class OrganizationListResponse {

    private List<Organization> organizations;

    public OrganizationListResponse() {
    }

    public OrganizationListResponse(List<Organization> organizations) {
        this.organizations = organizations;
    }

    public List<Organization> getOrganizations() {
        return organizations;
    }

    public void setOrganizations(List<Organization> organizations) {
        this.organizations = organizations;
    }

    public static class Organization {
        private String divisionId;
        private String divisionName;
        private String organizationId;
        private String organizationName;

        public Organization() {
        }

        public Organization(String divisionId, String divisionName, String organizationId, String organizationName) {
            this.divisionId = divisionId;
            this.divisionName = divisionName;
            this.organizationId = organizationId;
            this.organizationName = organizationName;
        }

        public String getDivisionId() {
            return divisionId;
        }

        public void setDivisionId(String divisionId) {
            this.divisionId = divisionId;
        }

        public String getDivisionName() {
            return divisionName;
        }

        public void setDivisionName(String divisionName) {
            this.divisionName = divisionName;
        }

        public String getOrganizationId() {
            return organizationId;
        }

        public void setOrganizationId(String organizationId) {
            this.organizationId = organizationId;
        }

        public String getOrganizationName() {
            return organizationName;
        }

        public void setOrganizationName(String organizationName) {
            this.organizationName = organizationName;
        }
    }
}
