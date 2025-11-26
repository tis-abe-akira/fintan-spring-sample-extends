package com.example.web.common.token.rest;

/**
 * トランザクショントークンの保存・取得を行うインターフェース
 *
 * Spring Session抽象化により、実装を切り替え可能
 * - テスト/開発: セッションベース（Tomcat）
 * - 本番: Redis
 */
public interface TransactionTokenStore {

    /**
     * トークンを保存
     *
     * @param tokenId トークンID
     */
    void store(String tokenId);

    /**
     * トークンが存在するか確認
     *
     * @param tokenId トークンID
     * @return 存在する場合true
     */
    boolean exists(String tokenId);

    /**
     * トークンを使用済みとしてマーク（削除）
     *
     * @param tokenId トークンID
     */
    void markAsUsed(String tokenId);

    /**
     * すべてのトークンをクリア
     */
    void clear();
}
