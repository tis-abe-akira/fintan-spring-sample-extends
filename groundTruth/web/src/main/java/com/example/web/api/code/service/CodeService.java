package com.example.web.api.code.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.common.generated.model.Organization;
import com.example.web.api.code.mapper.CodeMapper;
import com.example.web.api.code.response.CodeListResponse;
import com.example.web.api.code.response.OrganizationListResponse;

/**
 * コードマスタのService。
 */
@Service
@Transactional
public class CodeService {

    @Autowired
    private CodeMapper mapper;

    /**
     * 指定されたコードIDのコード値を取得する。
     *
     * @param codeIds コードIDのリスト
     * @return コード値のマップ
     */
    @Transactional(readOnly = true)
    public CodeListResponse getCodesByCodeIds(List<String> codeIds) {
        List<CodeMapper.CodeValue> codeValues = mapper.selectCodesByCodeIds(codeIds);

        // コードIDごとにグループ化
        Map<String, List<CodeListResponse.CodeValue>> groupedCodes = new HashMap<>();

        for (CodeMapper.CodeValue cv : codeValues) {
            String codeId = cv.getCodeId();
            groupedCodes.putIfAbsent(codeId, new ArrayList<>());

            CodeListResponse.CodeValue responseValue = new CodeListResponse.CodeValue(
                cv.getValue(),
                cv.getLabel(),
                cv.getSortOrder()
            );
            groupedCodes.get(codeId).add(responseValue);
        }

        return new CodeListResponse(groupedCodes);
    }

    /**
     * すべての組織を取得する（事業部と部門の階層構造を含む）。
     *
     * @return 組織一覧
     */
    @Transactional(readOnly = true)
    public OrganizationListResponse getAllOrganizations() {
        List<Organization> orgs = mapper.selectAllOrganizations();

        // 事業部（上位組織がnull）のマップを作成
        Map<Integer, String> divisionMap = orgs.stream()
            .filter(org -> org.getUpperOrganization() == null)
            .filter(org -> org.getOrganizationId() != null && org.getOrganizationName() != null)
            .collect(Collectors.toMap(
                Organization::getOrganizationId,
                Organization::getOrganizationName
            ));

        // レスポンス用のリストを作成
        List<OrganizationListResponse.Organization> responseOrgs = orgs.stream()
            .filter(org -> org.getOrganizationId() != null && org.getOrganizationName() != null)
            .map(org -> {
                String divisionId;
                String divisionName;
                String organizationId = String.valueOf(org.getOrganizationId());
                String organizationName = org.getOrganizationName();

                if (org.getUpperOrganization() == null) {
                    // 事業部の場合
                    divisionId = organizationId;
                    divisionName = organizationName;
                } else {
                    // 部門の場合
                    divisionId = String.valueOf(org.getUpperOrganization());
                    divisionName = divisionMap.getOrDefault(org.getUpperOrganization(), "");
                }

                return new OrganizationListResponse.Organization(
                    divisionId,
                    divisionName,
                    organizationId,
                    organizationName
                );
            })
            .collect(Collectors.toList());

        return new OrganizationListResponse(responseOrgs);
    }
}
