/**
 * 顧客関連の型定義
 */

export interface Client {
  clientId: number;
  clientName: string;
  industryCode: string;
}

export interface ClientSearchRequest {
  clientName?: string;
  industryCode?: string;
}

export interface ClientSearchResponse {
  clients: Client[];
}
