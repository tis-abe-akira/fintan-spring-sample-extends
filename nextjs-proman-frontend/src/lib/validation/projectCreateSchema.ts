/**
 * プロジェクト作成フォームのバリデーションスキーマ
 */

import { z } from 'zod';

/**
 * プロジェクト作成のベーススキーマ（.refine前）
 * projectUpdateSchema で extend するために export
 */
export const projectCreateBaseSchema = z.object({
  projectName: z.string().min(1, 'プロジェクト名は必須です').max(128, 'プロジェクト名は128文字以内で入力してください'),
  projectType: z.string().min(1, 'プロジェクト種別は必須です'),
  projectClass: z.string().min(1, 'プロジェクト分類は必須です'),
  projectStartDate: z.string().min(1, '開始日は必須です'),
  projectEndDate: z.string().min(1, '終了日は必須です'),
  clientId: z.string().min(1, '顧客は必須です'),
  clientName: z.string(), // Display only
  projectManager: z.string().min(1, 'プロジェクトマネージャーは必須です').max(128, 'プロジェクトマネージャーは128文字以内で入力してください'),
  projectLeader: z.string().min(1, 'プロジェクトリーダーは必須です').max(128, 'プロジェクトリーダーは128文字以内で入力してください'),
  note: z.string().max(512, '備考は512文字以内で入力してください').optional(),
  sales: z.string().refine(
    (val) => {
      if (!val || val === '') return true;
      const num = Number(val);
      return !isNaN(num) && num >= 0 && num <= 999999999;
    },
    { message: '売上高は0から999999999の範囲で入力してください' }
  ).optional(),
  divisionId: z.string().min(1, '事業部は必須です'),
  organizationId: z.string().min(1, '部門は必須です'),
});

/**
 * プロジェクト作成スキーマ（日付バリデーション付き）
 */
export const projectCreateSchema = projectCreateBaseSchema.refine(
  (data) => {
    if (data.projectStartDate && data.projectEndDate) {
      return new Date(data.projectStartDate) <= new Date(data.projectEndDate);
    }
    return true;
  },
  {
    message: '開始日は終了日以前である必要があります',
    path: ['projectStartDate'],
  }
);

export type ProjectCreateFormData = z.infer<typeof projectCreateSchema>;
