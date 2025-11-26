package com.example.web.api.project.response;

import java.time.LocalDateTime;

/**
 * プロジェクトダウンロード状況レスポンス
 */
public class ProjectDownloadStatusResponse {

    /** ステータス */
    private String status;

    /** 要求日時 */
    private LocalDateTime requestDatetime;

    /** 作成日時 */
    private LocalDateTime createDatetime;

    /** ファイル準備完了フラグ */
    private boolean fileReady;

    public ProjectDownloadStatusResponse(String status, LocalDateTime requestDatetime,
                                          LocalDateTime createDatetime, boolean fileReady) {
        this.status = status;
        this.requestDatetime = requestDatetime;
        this.createDatetime = createDatetime;
        this.fileReady = fileReady;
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

    public LocalDateTime getCreateDatetime() {
        return createDatetime;
    }

    public void setCreateDatetime(LocalDateTime createDatetime) {
        this.createDatetime = createDatetime;
    }

    public boolean isFileReady() {
        return fileReady;
    }

    public void setFileReady(boolean fileReady) {
        this.fileReady = fileReady;
    }
}
