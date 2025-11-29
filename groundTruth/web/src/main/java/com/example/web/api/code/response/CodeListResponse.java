package com.example.web.api.code.response;

import java.util.List;
import java.util.Map;

/**
 * コード一覧レスポンス
 */
public class CodeListResponse {

    private Map<String, List<CodeValue>> codes;

    public CodeListResponse() {
    }

    public CodeListResponse(Map<String, List<CodeValue>> codes) {
        this.codes = codes;
    }

    public Map<String, List<CodeValue>> getCodes() {
        return codes;
    }

    public void setCodes(Map<String, List<CodeValue>> codes) {
        this.codes = codes;
    }

    public static class CodeValue {
        private String value;
        private String label;
        private Integer sortOrder;

        public CodeValue() {
        }

        public CodeValue(String value, String label, Integer sortOrder) {
            this.value = value;
            this.label = label;
            this.sortOrder = sortOrder;
        }

        public String getValue() {
            return value;
        }

        public void setValue(String value) {
            this.value = value;
        }

        public String getLabel() {
            return label;
        }

        public void setLabel(String label) {
            this.label = label;
        }

        public Integer getSortOrder() {
            return sortOrder;
        }

        public void setSortOrder(Integer sortOrder) {
            this.sortOrder = sortOrder;
        }
    }
}
