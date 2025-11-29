package com.example.web.common.token.rest;

import com.example.web.common.jwt.JwtProperties;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.UUID;

/**
 * REST API用トランザクショントークンマネージャー
 *
 * トークンの生成、検証、使用済みマークを管理
 */
@Component
public class RestTransactionTokenManager {

    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private final TransactionTokenStore tokenStore;
    private final JwtProperties jwtProperties;

    public RestTransactionTokenManager(TransactionTokenStore tokenStore, JwtProperties jwtProperties) {
        this.tokenStore = tokenStore;
        this.jwtProperties = jwtProperties;
    }

    /**
     * 新しいトランザクショントークンを生成
     *
     * @return 生成されたトークン
     */
    public RestTransactionToken generateToken() {
        String tokenId = UUID.randomUUID().toString();
        long timestamp = System.currentTimeMillis();
        String signature = generateSignature(tokenId, timestamp);

        RestTransactionToken token = new RestTransactionToken(tokenId, timestamp, signature);
        tokenStore.store(tokenId);

        return token;
    }

    /**
     * トークンの検証
     *
     * @param tokenString トークン文字列
     * @throws TransactionTokenException 検証エラーの場合
     */
    public void validateToken(String tokenString) {
        // トークンのパース
        RestTransactionToken token = RestTransactionToken.parse(tokenString);

        // 署名の検証
        String expectedSignature = generateSignature(token.getTokenId(), token.getTimestamp());
        if (!expectedSignature.equals(token.getSignature())) {
            throw new TransactionTokenException("トークンの署名が不正です。");
        }

        // ストアに存在するか確認
        if (!tokenStore.exists(token.getTokenId())) {
            throw new TransactionTokenException("トークンが存在しないか、既に使用済みです。");
        }
    }

    /**
     * トークンを使用済みとしてマーク
     *
     * @param tokenString トークン文字列
     */
    public void markAsUsed(String tokenString) {
        RestTransactionToken token = RestTransactionToken.parse(tokenString);
        tokenStore.markAsUsed(token.getTokenId());
    }

    /**
     * HMAC-SHA256署名を生成
     *
     * @param tokenId トークンID
     * @param timestamp タイムスタンプ
     * @return 署名（Base64エンコード）
     */
    private String generateSignature(String tokenId, long timestamp) {
        try {
            String data = tokenId + "." + timestamp;
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                    jwtProperties.getSecret().getBytes(StandardCharsets.UTF_8),
                    HMAC_ALGORITHM
            );
            mac.init(secretKeySpec);
            byte[] signatureBytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(signatureBytes);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new TransactionTokenException("トークンの署名生成に失敗しました。", e);
        }
    }
}
