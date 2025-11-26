package com.example.web.api.project.response;

import java.time.LocalDateTime;

/**
 * プロジェクトダウンロード開始レスポンス
 */
public class ProjectDownloadBeginResponse {

    /** トランザクショントークン */
    private String transactionToken;

    /** ダウンロード可能かどうか */
    private boolean canDownload;

    /** ステータス */
    private String status;

    /** 要求日時 */
    private LocalDateTime requestDatetime;

    public ProjectDownloadBeginResponse(String transactionToken, boolean canDownload,
                                         String status, LocalDateTime requestDatetime) {
        this.transactionToken = transactionToken;
        this.canDownload = canDownload;
        this.status = status;
        this.requestDatetime = requestDatetime;
    }

    public String getTransactionToken() {
        return transactionToken;
    }

    public void setTransactionToken(String transactionToken) {
        this.transactionToken = transactionToken;
    }

    public boolean isCanDownload() {
        return canDownload;
    }

    public void setCanDownload(boolean canDownload) {
        this.canDownload = canDownload;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getRequestDatetime() {
        return requestDatetime;
    }

    public void setRequestDatetime(LocalDateTime requestDatetime) {
        this.requestDatetime = requestDatetime;
    }
}
