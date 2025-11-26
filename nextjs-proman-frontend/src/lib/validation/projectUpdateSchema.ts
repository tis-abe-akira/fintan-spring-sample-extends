/**
 * プロジェクト更新フォームのバリデーションスキーマ
 */

import { z } from 'zod';
import { projectCreateBaseSchema } from './projectCreateSchema';

/**
 * プロジェクト更新のバリデーションスキーマ
 * プロジェクト作成のベーススキーマを拡張し、projectIdとversionNoを追加
 * 日付バリデーションも適用
 */
export const projectUpdateSchema = projectCreateBaseSchema
  .extend({
    // プロジェクトID（更新時に必要）
    projectId: z.number().int().positive(),

    // バージョン番号（楽観的ロック用、hiddenフィールドとして保持）
    versionNo: z.number().int().min(0),
  })
  .refine(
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

export type ProjectUpdateFormData = z.infer<typeof projectUpdateSchema>;
