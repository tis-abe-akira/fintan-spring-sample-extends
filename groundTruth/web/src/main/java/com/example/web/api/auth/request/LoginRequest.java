package com.example.web.api.auth.request;

import nablarch.core.validation.ee.Required;

/**
 * ログインリクエスト
 */
public class LoginRequest {

    @Required
    private String loginId;

    @Required
    private String userPassword;

    public String getLoginId() {
        return loginId;
    }

    public void setLoginId(String loginId) {
        this.loginId = loginId;
    }

    public String getUserPassword() {
        return userPassword;
    }

    public void setUserPassword(String userPassword) {
        this.userPassword = userPassword;
    }
}
