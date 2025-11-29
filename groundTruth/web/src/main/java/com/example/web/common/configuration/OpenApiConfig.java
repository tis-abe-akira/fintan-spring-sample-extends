package com.example.web.common.configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI (Swagger) 設定
 */
@Configuration
public class OpenApiConfig {

    /**
     * OpenAPI設定
     *
     * @return OpenAPI設定
     */
    @Bean
    public OpenAPI customOpenAPI() {
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                // API情報
                .info(new Info()
                        .title("Sample Project REST API")
                        .description("Spring BootベースのサンプルプロジェクトREST API仕様書")
                        .version("2.0.0"))
                // セキュリティスキーム設定（JWT Bearer認証）
                .addSecurityItem(new SecurityRequirement()
                        .addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName, new SecurityScheme()
                                .name(securitySchemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT認証トークンを入力してください（Bearerプレフィックスは不要）")));
    }
}
