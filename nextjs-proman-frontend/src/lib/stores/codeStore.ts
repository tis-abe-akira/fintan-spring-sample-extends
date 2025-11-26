/**
 * コード管理Zustandストア
 */

import { create } from 'zustand';
import type { CodeValue, Organization } from '../types';
import * as codeApi from '../api/codes';
import { CODE_IDS } from '../types/code';

interface CodeStore {
  codes: Record<string, CodeValue[]>;
  organizations: Organization[];
  isLoading: boolean;
  error: string | null;
  fetchCodes: (codeIds: string[]) => Promise<void>;
  fetchOrganizations: () => Promise<void>;
  getCodeLabel: (codeId: string, value: string) => string;
  getDivisionName: (divisionId: string) => string;
  getOrganizationName: (organizationId: string) => string;
  getOrganizationsByDivision: (divisionId: string) => Organization[];
}

export const useCodeStore = create<CodeStore>((set, get) => ({
  codes: {},
  organizations: [],
  isLoading: false,
  error: null,

  /**
   * コード一覧取得
   */
  fetchCodes: async (codeIds: string[]) => {
    set({ isLoading: true, error: null });
    try {
      const response = await codeApi.getCodes(codeIds);
      set({ codes: response, isLoading: false });
    } catch (error) {
      set({ error: 'コード取得に失敗しました', isLoading: false });
      console.error('Failed to fetch codes:', error);
    }
  },

  /**
   * 組織一覧取得
   */
  fetchOrganizations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await codeApi.getOrganizations();
      set({ organizations: response.organizations, isLoading: false });
    } catch (error) {
      set({ error: '組織情報取得に失敗しました', isLoading: false });
      console.error('Failed to fetch organizations:', error);
    }
  },

  /**
   * コード値からラベルを取得
   */
  getCodeLabel: (codeId: string, value: string): string => {
    const state = get();
    const codeList = state.codes[codeId];
    if (!codeList) return value;

    const code = codeList.find((c) => c.value === value);
    return code?.label || value;
  },

  /**
   * 事業部IDから事業部名を取得
   */
  getDivisionName: (divisionId: string): string => {
    const state = get();
    const org = state.organizations.find((o) => o.divisionId === divisionId);
    return org?.divisionName || divisionId;
  },

  /**
   * 部門IDから部門名を取得
   */
  getOrganizationName: (organizationId: string): string => {
    const state = get();
    const org = state.organizations.find((o) => o.organizationId === organizationId);
    return org?.organizationName || organizationId;
  },

  /**
   * 事業部IDに紐づく部門一覧を取得
   */
  getOrganizationsByDivision: (divisionId: string): Organization[] => {
    const state = get();
    return state.organizations.filter((o) => o.divisionId === divisionId);
  },
}));

/**
 * 初期データロード用フック
 */
export function useInitializeCodes() {
  const fetchCodes = useCodeStore((state) => state.fetchCodes);
  const fetchOrganizations = useCodeStore((state) => state.fetchOrganizations);

  const initialize = async () => {
    await Promise.all([
      fetchCodes([CODE_IDS.PROJECT_TYPE, CODE_IDS.PROJECT_CLASS, CODE_IDS.INDUSTRY]),
      fetchOrganizations(),
    ]);
  };

  return { initialize };
}
