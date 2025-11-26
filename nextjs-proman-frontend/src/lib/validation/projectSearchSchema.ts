/**
 * プロジェクト検索フォームのバリデーションスキーマ
 */

import { z } from 'zod';

export const projectSearchSchema = z.object({
  projectName: z.string().optional(),
  projectTypes: z.array(z.string()).optional(),
  projectClasses: z.array(z.string()).optional(),
  projectStartDateFrom: z.string().optional(),
  projectStartDateTo: z.string().optional(),
  projectEndDateFrom: z.string().optional(),
  projectEndDateTo: z.string().optional(),
  divisionId: z.string().optional(),
  organizationId: z.string().optional(),
  salesFrom: z.string().optional(),
  salesTo: z.string().optional(),
}).refine(
  (data) => {
    if (data.projectStartDateFrom && data.projectStartDateTo) {
      return new Date(data.projectStartDateFrom) <= new Date(data.projectStartDateTo);
    }
    return true;
  },
  {
    message: '開始日FROMは開始日TO以前である必要があります',
    path: ['projectStartDateFrom'],
  }
).refine(
  (data) => {
    if (data.projectEndDateFrom && data.projectEndDateTo) {
      return new Date(data.projectEndDateFrom) <= new Date(data.projectEndDateTo);
    }
    return true;
  },
  {
    message: '終了日FROMは終了日TO以前である必要があります',
    path: ['projectEndDateFrom'],
  }
).refine(
  (data) => {
    if (data.salesFrom && data.salesTo) {
      return Number(data.salesFrom) <= Number(data.salesTo);
    }
    return true;
  },
  {
    message: '売上高FROMは売上高TO以下である必要があります',
    path: ['salesFrom'],
  }
);

export type ProjectSearchFormData = z.infer<typeof projectSearchSchema>;
