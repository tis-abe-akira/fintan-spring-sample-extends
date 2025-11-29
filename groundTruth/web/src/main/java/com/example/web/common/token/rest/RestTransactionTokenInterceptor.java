package com.example.web.common.token.rest;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * REST API用トランザクショントークンインターセプター
 *
 * @RestTransactionTokenCheckアノテーションが付与されたメソッドに対して、
 * トークンの検証を行う
 */
@Component
public class RestTransactionTokenInterceptor implements HandlerInterceptor {

    private static final String TOKEN_HEADER = "X-Transaction-Token";

    private final RestTransactionTokenManager tokenManager;

    public RestTransactionTokenInterceptor(RestTransactionTokenManager tokenManager) {
        this.tokenManager = tokenManager;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        // HandlerMethodでない場合はスキップ
        if (!(handler instanceof HandlerMethod)) {
            return true;
        }

        HandlerMethod handlerMethod = (HandlerMethod) handler;

        // @RestTransactionTokenCheckアノテーションがある場合のみ検証
        RestTransactionTokenCheck annotation = handlerMethod.getMethodAnnotation(RestTransactionTokenCheck.class);
        if (annotation == null) {
            return true;
        }

        // トークンを取得
        String tokenString = request.getHeader(TOKEN_HEADER);
        if (tokenString == null || tokenString.isEmpty()) {
            throw new TransactionTokenException("トランザクショントークンが指定されていません。");
        }

        // トークンを検証
        tokenManager.validateToken(tokenString);

        // 検証成功後、使用済みとしてマーク
        tokenManager.markAsUsed(tokenString);

        return true;
    }
}
