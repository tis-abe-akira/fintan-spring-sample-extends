package com.example.web.api.auth.request;

import nablarch.core.validation.ee.Required;

/**
 * リフレッシュトークンリクエスト
 */
public class RefreshTokenRequest {

    @Required
    private String refreshToken;

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }
}
