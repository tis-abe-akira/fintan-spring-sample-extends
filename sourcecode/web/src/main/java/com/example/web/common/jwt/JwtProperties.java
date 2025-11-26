package com.example.web.common.jwt;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * JWT設定プロパティ
 */
@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtProperties {

    /**
     * JWT署名用の秘密鍵
     * 本番環境では環境変数JWT_SECRETで上書きすること
     */
    private String secret;

    /**
     * アクセストークンの有効期限（ミリ秒）
     * デフォルト: 3600000 (1時間)
     */
    private long accessTokenExpiration = 3600000L;

    /**
     * リフレッシュトークンの有効期限（ミリ秒）
     * デフォルト: 86400000 (24時間)
     */
    private long refreshTokenExpiration = 86400000L;

    public String getSecret() {
        return secret;
    }

    public void setSecret(String secret) {
        this.secret = secret;
    }

    public long getAccessTokenExpiration() {
        return accessTokenExpiration;
    }

    public void setAccessTokenExpiration(long accessTokenExpiration) {
        this.accessTokenExpiration = accessTokenExpiration;
    }

    public long getRefreshTokenExpiration() {
        return refreshTokenExpiration;
    }

    public void setRefreshTokenExpiration(long refreshTokenExpiration) {
        this.refreshTokenExpiration = refreshTokenExpiration;
    }
}
