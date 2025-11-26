/**
 * プロジェクト関連の型定義
 */

export interface Project {
  projectId: number;
  projectName: string;
  projectType: string;
  projectClass: string;
  projectStartDate: string;
  projectEndDate: string;
  organizationId: number;
  clientId: number;
  projectManager: string;
  projectLeader: string;
  note: string | null;
  sales: number | null;
  versionNo: number;
  // 関連データ
  divisionName?: string;
  organizationName?: string;
  clientName?: string;
}

export interface ProjectSearchRequest {
  projectName?: string;
  projectTypes?: string[];
  projectClasses?: string[];
  projectStartDateFrom?: string;
  projectStartDateTo?: string;
  projectEndDateFrom?: string;
  projectEndDateTo?: string;
  divisionId?: number;
  organizationId?: number;
  clientId?: number;
  projectManager?: string;
  projectLeader?: string;
  salesFrom?: number;
  salesTo?: number;
  pageNumber?: number;
  sortKey?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProjectSearchResponse {
  projects: Project[];
  currentPage: number;
  totalElements: number;
  totalPages: number;
}

// Note: ProjectCreateRequest, ProjectUpdateRequest,
// ProjectCreateBeginResponse, and ProjectUpdateEditResponse
// are now defined in projectCreate.ts and projectUpdate.ts respectively

export interface Client {
  clientId: number;
  clientName: string;
}

export interface ClientSearchRequest {
  clientName?: string;
  page?: number;
  pageSize?: number;
}

export interface ClientSearchResponse {
  clients: Client[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
