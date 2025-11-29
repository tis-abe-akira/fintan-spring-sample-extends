package com.example.web.api.code.controller;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.web.api.code.response.CodeListResponse;
import com.example.web.api.code.response.OrganizationListResponse;
import com.example.web.api.code.service.CodeService;

/**
 * コードマスタのREST APIコントローラ。
 */
@RestController
@RequestMapping("/api")
public class CodeController {

    @Autowired
    private CodeService codeService;

    /**
     * 指定されたコードIDのコード値を取得する。
     *
     * @param codeIds コードIDのカンマ区切り文字列
     * @return コード値のマップ
     */
    @GetMapping("/codes")
    public ResponseEntity<CodeListResponse> getCodes(@RequestParam String codeIds) {
        List<String> codeIdList = Arrays.asList(codeIds.split(","));
        CodeListResponse response = codeService.getCodesByCodeIds(codeIdList);
        return ResponseEntity.ok(response);
    }

    /**
     * すべての組織を取得する。
     *
     * @return 組織一覧
     */
    @GetMapping("/organizations")
    public ResponseEntity<OrganizationListResponse> getOrganizations() {
        OrganizationListResponse response = codeService.getAllOrganizations();
        return ResponseEntity.ok(response);
    }
}
