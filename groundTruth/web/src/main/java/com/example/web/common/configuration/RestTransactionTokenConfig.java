package com.example.web.common.configuration;

import com.example.web.common.token.rest.RestTransactionTokenInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * REST API用トランザクショントークン設定
 */
@Configuration
public class RestTransactionTokenConfig implements WebMvcConfigurer {

    private final RestTransactionTokenInterceptor transactionTokenInterceptor;

    public RestTransactionTokenConfig(RestTransactionTokenInterceptor transactionTokenInterceptor) {
        this.transactionTokenInterceptor = transactionTokenInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(transactionTokenInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns("/api/auth/**"); // 認証エンドポイントは除外
    }
}
