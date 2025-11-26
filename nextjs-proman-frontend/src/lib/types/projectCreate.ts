/**
 * プロジェクト作成関連の型定義
 */

export interface ProjectCreateBeginResponse {
  transactionToken: string;
  divisions: Organization[];
  departments: Organization[];
}

export interface Organization {
  organizationId: number;
  organizationName: string;
}

export interface ProjectCreateRequest {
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
}

export interface ProjectCreateFormData {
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
}
