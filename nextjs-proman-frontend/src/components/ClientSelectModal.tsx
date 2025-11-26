'use client';

/**
 * 顧客選択モーダルコンポーネント
 */

import { useState } from 'react';
import { searchClients } from '@/lib/api';
import { handleApiError } from '@/lib/api';
import { CODE_IDS } from '@/lib/types';
import { useCodeStore } from '@/lib/stores';
import type { Client } from '@/lib/types';

interface ClientSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (client: Client) => void;
}

export default function ClientSelectModal({ isOpen, onClose, onSelect }: ClientSelectModalProps) {
  const [clientName, setClientName] = useState('');
  const [industryCode, setIndustryCode] = useState('');
  const [searchResults, setSearchResults] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');

  const codes = useCodeStore((state) => state.codes);
  const industryCodeValues = codes[CODE_IDS.INDUSTRY] || [];

  const handleSearch = async () => {
    setError('');
    setIsSearching(true);
    setHasSearched(true);

    try {
      const response = await searchClients({
        clientName: clientName || undefined,
        industryCode: industryCode || undefined,
      });

      setSearchResults(response.clients);
      setSelectedClientId(null);

      if (response.clients.length === 0) {
        setError('検索条件に一致する顧客が見つかりませんでした。');
      }
    } catch (err) {
      const apiError = handleApiError(err);
      setError(apiError.message || '検索に失敗しました');
    } finally {
      setIsSearching(false);
    }
  };

  const handleApply = () => {
    const selected = searchResults.find((c) => c.clientId === selectedClientId);
    if (selected) {
      onSelect(selected);
      handleClose();
    }
  };

  const handleClose = () => {
    setClientName('');
    setIndustryCode('');
    setSearchResults([]);
    setSelectedClientId(null);
    setHasSearched(false);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        {/* Overlay */}
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={handleClose}></div>

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold">顧客情報を検索</h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <span className="text-2xl">&times;</span>
            </button>
          </div>

          {/* Search Form */}
          <div className="p-6">
            {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

            <div className="grid grid-cols-12 gap-4 mb-4">
              <div className="col-span-5">
                <label htmlFor="selectClientName" className="block text-sm font-medium text-gray-700 mb-1">
                  顧客名
                </label>
                <input
                  type="text"
                  id="selectClientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="顧客名"
                  maxLength={128}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="col-span-5">
                <label htmlFor="industryCode" className="block text-sm font-medium text-gray-700 mb-1">
                  業種
                </label>
                <select
                  id="industryCode"
                  value={industryCode}
                  onChange={(e) => setIndustryCode(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">業種</option>
                  {industryCodeValues.map((code) => (
                    <option key={code.value} value={code.value}>
                      {code.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isSearching ? '検索中...' : '検索'}
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          {hasSearched && searchResults.length > 0 && (
            <div className="p-6 border-t">
              <h4 className="text-lg font-semibold mb-2">顧客情報を選択</h4>
              <div className="mb-3">
                検索結果：<span className="text-lg font-bold">{searchResults.length}</span> 件
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-10">
                  <select
                    id="clientList"
                    value={selectedClientId || ''}
                    onChange={(e) => setSelectedClientId(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    size={Math.min(5, searchResults.length)}
                  >
                    <option value="">検索結果から選択してください。</option>
                    {searchResults.map((client) => (
                      <option key={client.clientId} value={client.clientId}>
                        {client.clientName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <button
                    type="button"
                    onClick={handleApply}
                    disabled={!selectedClientId}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    選択
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
