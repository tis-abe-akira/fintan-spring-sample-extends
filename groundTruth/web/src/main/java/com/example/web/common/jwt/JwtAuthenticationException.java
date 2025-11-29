package com.example.web.common.jwt;

import org.springframework.security.core.AuthenticationException;

/**
 * JWT認証失敗時にスローされる例外
 */
public class JwtAuthenticationException extends AuthenticationException {

    public JwtAuthenticationException(String msg) {
        super(msg);
    }

    public JwtAuthenticationException(String msg, Throwable cause) {
        super(msg, cause);
    }
}
