package com.example.web.api.project.response;

/**
 * プロジェクトアップロード開始レスポンス
 */
public class ProjectUploadBeginResponse {

    /** トランザクショントークン */
    private String transactionToken;

    public ProjectUploadBeginResponse(String transactionToken) {
        this.transactionToken = transactionToken;
    }

    public String getTransactionToken() {
        return transactionToken;
    }

    public void setTransactionToken(String transactionToken) {
        this.transactionToken = transactionToken;
    }
}
