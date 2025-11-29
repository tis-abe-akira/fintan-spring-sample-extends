package com.example.web.common.token.rest;

import java.util.Objects;

/**
 * REST API用トランザクショントークン
 *
 * トークン形式: {tokenId}.{timestamp}.{signature}
 */
public class RestTransactionToken {

    /** トークンID */
    private final String tokenId;

    /** タイムスタンプ */
    private final long timestamp;

    /** 署名 */
    private final String signature;

    /**
     * コンストラクタ
     *
     * @param tokenId トークンID
     * @param timestamp タイムスタンプ
     * @param signature 署名
     */
    public RestTransactionToken(String tokenId, long timestamp, String signature) {
        this.tokenId = tokenId;
        this.timestamp = timestamp;
        this.signature = signature;
    }

    /**
     * トークンIDを取得
     *
     * @return トークンID
     */
    public String getTokenId() {
        return tokenId;
    }

    /**
     * タイムスタンプを取得
     *
     * @return タイムスタンプ
     */
    public long getTimestamp() {
        return timestamp;
    }

    /**
     * 署名を取得
     *
     * @return 署名
     */
    public String getSignature() {
        return signature;
    }

    /**
     * トークン文字列を生成
     * 形式: {tokenId}.{timestamp}.{signature}
     *
     * @return トークン文字列
     */
    public String getTokenString() {
        return tokenId + "." + timestamp + "." + signature;
    }

    /**
     * トークン文字列からRestTransactionTokenを生成
     *
     * @param tokenString トークン文字列
     * @return RestTransactionToken
     * @throws TransactionTokenException トークン形式が不正な場合
     */
    public static RestTransactionToken parse(String tokenString) {
        if (tokenString == null || tokenString.isEmpty()) {
            throw new TransactionTokenException("トークンが指定されていません。");
        }

        String[] parts = tokenString.split("\\.");
        if (parts.length != 3) {
            throw new TransactionTokenException("トークン形式が不正です。");
        }

        try {
            String tokenId = parts[0];
            long timestamp = Long.parseLong(parts[1]);
            String signature = parts[2];
            return new RestTransactionToken(tokenId, timestamp, signature);
        } catch (NumberFormatException e) {
            throw new TransactionTokenException("トークンのタイムスタンプが不正です。", e);
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        RestTransactionToken that = (RestTransactionToken) o;
        return timestamp == that.timestamp &&
                Objects.equals(tokenId, that.tokenId) &&
                Objects.equals(signature, that.signature);
    }

    @Override
    public int hashCode() {
        return Objects.hash(tokenId, timestamp, signature);
    }

    @Override
    public String toString() {
        return "RestTransactionToken{" +
                "tokenId='" + tokenId + '\'' +
                ", timestamp=" + timestamp +
                ", signature='" + signature + '\'' +
                '}';
    }
}
