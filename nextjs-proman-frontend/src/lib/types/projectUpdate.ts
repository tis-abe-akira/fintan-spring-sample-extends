/**
 * プロジェクト更新関連の型定義
 */

import type { Organization } from './projectCreate';

export interface ProjectDetail {
  projectId: number;
  projectName: string;
  projectType: string;
  projectClass: string;
  projectStartDate: string; // YYYY-MM-DD format from LocalDate
  projectEndDate: string; // YYYY-MM-DD format from LocalDate
  clientId: number;
  clientName?: string; // Optional - may be included if backend joins client table
  projectManager: string;
  projectLeader: string;
  note: string;
  sales: number | null;
  versionNo: number; // Long from backend -> number in TS
  organizationId: number;
  divisionId: number;
}

export interface ProjectUpdateEditResponse {
  transactionToken: string;
  project: ProjectDetail;
  divisions: Organization[];
  departments: Organization[];
}

export interface ProjectUpdateRequest {
  projectId: number;
  projectName: string;
  projectType: string;
  projectClass: string;
  projectStartDate: string; // YYYY-MM-DD format
  projectEndDate: string; // YYYY-MM-DD format
  clientId: number;
  projectManager: string;
  projectLeader: string;
  note?: string;
  sales?: number;
  organizationId: number;
  versionNo: number; // Required for optimistic locking
}

export interface ProjectUpdateFormData {
  projectId: number;
  projectName: string;
  projectType: string;
  projectClass: string;
  projectStartDate: string;
  projectEndDate: string;
  clientId: string; // Form uses string
  clientName: string; // Display only
  projectManager: string;
  projectLeader: string;
  note: string;
  sales: string; // Form uses string
  divisionId: string; // Form uses string
  organizationId: string; // Form uses string
  versionNo: number; // Hidden field, kept as number
}
