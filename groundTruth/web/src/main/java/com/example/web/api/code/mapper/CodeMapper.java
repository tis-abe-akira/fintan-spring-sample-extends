package com.example.web.api.code.mapper;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import com.example.common.generated.model.Organization;

/**
 * コードマスタのMapper。
 */
@Mapper
public interface CodeMapper {

    /**
     * 指定されたコードIDのコード値を取得する。
     *
     * @param codeIds コードIDのリスト
     * @return コード値のリスト
     */
    List<CodeValue> selectCodesByCodeIds(@Param("codeIds") List<String> codeIds);

    /**
     * すべての組織を取得する（事業部と部門の両方）。
     *
     * @return すべての組織
     */
    List<Organization> selectAllOrganizations();

    /**
     * コード値を表すクラス。
     */
    public static class CodeValue {
        private String codeId;
        private String value;
        private String label;
        private Integer sortOrder;

        public String getCodeId() {
            return codeId;
        }

        public void setCodeId(String codeId) {
            this.codeId = codeId;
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

        public void setSortOrder(String sortOrder) {
            try {
                this.sortOrder = Integer.parseInt(sortOrder);
            } catch (NumberFormatException e) {
                this.sortOrder = 0;
            }
        }
    }
}
