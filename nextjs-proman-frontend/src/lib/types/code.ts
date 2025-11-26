/**
 * コード管理関連の型定義
 */

export interface CodeValue {
  value: string;
  label: string;
  sortOrder?: number;
}

export interface CodeListResponse {
  codes: {
    [codeId: string]: CodeValue[];
  };
}

export interface Organization {
  divisionId: string;
  divisionName: string;
  organizationId: string;
  organizationName: string;
}

export interface OrganizationListResponse {
  organizations: Organization[];
}

// コードID定義
export const CODE_IDS = {
  PROJECT_TYPE: 'C0300001',      // プロジェクト種別
  PROJECT_CLASS: 'C0200001',     // プロジェクト分類
  INDUSTRY: 'C0100001',          // 業種
} as const;
