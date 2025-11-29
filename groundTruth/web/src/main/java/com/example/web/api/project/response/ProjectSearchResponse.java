package com.example.web.api.project.response;

import com.example.web.api.project.request.ProjectSearchRequest;
import com.example.web.project.dto.search.ProjectDto;

import java.util.List;

/**
 * プロジェクト検索レスポンス
 */
public class ProjectSearchResponse {

    /** プロジェクトリスト */
    private List<ProjectDto> projects;

    /** 総件数 */
    private long totalElements;

    /** 総ページ数 */
    private int totalPages;

    /** 現在のページ番号 */
    private int currentPage;

    /** 検索条件 */
    private ProjectSearchRequest searchCondition;

    public ProjectSearchResponse() {
    }

    public ProjectSearchResponse(List<ProjectDto> projects, long totalElements, int totalPages,
                                  int currentPage, ProjectSearchRequest searchCondition) {
        this.projects = projects;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.currentPage = currentPage;
        this.searchCondition = searchCondition;
    }

    public List<ProjectDto> getProjects() {
        return projects;
    }

    public void setProjects(List<ProjectDto> projects) {
        this.projects = projects;
    }

    public long getTotalElements() {
        return totalElements;
    }

    public void setTotalElements(long totalElements) {
        this.totalElements = totalElements;
    }

    public int getTotalPages() {
        return totalPages;
    }

    public void setTotalPages(int totalPages) {
        this.totalPages = totalPages;
    }

    public int getCurrentPage() {
        return currentPage;
    }

    public void setCurrentPage(int currentPage) {
        this.currentPage = currentPage;
    }

    public ProjectSearchRequest getSearchCondition() {
        return searchCondition;
    }

    public void setSearchCondition(ProjectSearchRequest searchCondition) {
        this.searchCondition = searchCondition;
    }
}
