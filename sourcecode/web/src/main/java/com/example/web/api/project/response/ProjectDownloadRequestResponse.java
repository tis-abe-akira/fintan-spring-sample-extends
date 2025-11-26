package com.example.web.api.project.response;

/**
 * プロジェクトダウンロード要求レスポンス
 */
public class ProjectDownloadRequestResponse {

    /** メッセージ */
    private String message;

    public ProjectDownloadRequestResponse(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
