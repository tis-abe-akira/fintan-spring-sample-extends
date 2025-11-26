package com.example.web.common.security;

import com.example.web.common.jwt.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationEventPublisher;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * セキュリティに関する設定（REST API用）
 *
 * @author sample
 */
@Configuration
public class WebSecurityConfig {

    @Autowired
    private UserDetailsService userDetailsService;
    @Autowired
    private AuthenticationEventPublisher eventPublisher;
    @Autowired
    private MessageSource messageSource;
    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    /**
     * 認可の設定（REST API用）
     *
     * @param http Spring Securityでセキュリティの設定を構築するためのクラス
     * @return セキュリティの設定がされた{@link SecurityFilterChain}
     * @throws Exception Spring Securityがスローする
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // CSRF無効化（REST APIではステートレスのため不要）
                .csrf(AbstractHttpConfigurer::disable)

                // CORS有効化
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // 認可の設定
                .authorizeHttpRequests(c -> c
                        // 認証エンドポイントは誰でもアクセス可能
                        .requestMatchers("/api/auth/**").permitAll()
                        // Swagger UI とAPI Docsは誰でもアクセス可能（開発用）
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/api-docs/**", "/v3/api-docs/**").permitAll()
                        // エラー画面は誰でも見られる
                        .requestMatchers("/error").permitAll()
                        // ヘルスチェックのエンドポイントは認証しない
                        .requestMatchers("/actuator/health").permitAll()
                        // プロジェクト作成・更新・アップロードはプロジェクトマネージャーのみ
                        .requestMatchers("/api/projects/create/**", "/api/projects/*/edit", "/api/projects/upload/**").hasAuthority("PROJECT_MANAGER")
                        // プロジェクトダウンロードは認証ユーザーのみ
                        .requestMatchers("/api/projects/download/**").authenticated()
                        // 上記以外のAPIエンドポイントは認証が必要
                        .requestMatchers("/api/**").authenticated()
                        // その他のリクエストは認証が必要
                        .anyRequest().authenticated())

                // セッション管理（ステートレス）
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // JWT認証フィルターを追加
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)

                .authenticationManager(authenticationManager())

                .headers(c -> c
                        // Referrer-Policyレスポンスヘッダの設定
                        .referrerPolicy(policy -> policy
                                .policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN)))
                .build();
    }

    /**
     * CORS設定
     *
     * @return CORS設定ソース
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        // Next.js開発サーバーからのリクエストを許可
        configuration.setAllowedOrigins(List.of("http://localhost:3000"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("X-Transaction-Token"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /**
     * PBKDF2でパスワードをハッシュ化するパスワードエンコーダーを生成する。
     * 
     * @return パスワードエンコーダー
     */
    @Bean
    public Pbkdf2PasswordEncoder passwordEncoder() {
        String secret = "";
        int saltLength = 16;
        int iterations = 10000;
        int hashWidth = 256;
        Pbkdf2PasswordEncoder passwordEncoder = new Pbkdf2PasswordEncoder(secret, saltLength, iterations, hashWidth);
        passwordEncoder.setEncodeHashAsBase64(true);
        return passwordEncoder;
    }

    /**
     * {@link AuthenticationManager}のインスタンスを生成する。
     * 
     * @return {@link AuthenticationManager}のインスタンス
     */
    @Bean
    public ProviderManager authenticationManager() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        // ここでMessageSourceを設定するため、明示的にDaoAuthenticationProviderを構築している。
        // ※MessageSourceを除けば自動で設定されるため、Spring Securityがデフォルトで用意している
        // メッセージで事足りるなら明示的にDaoAuthenticationProviderを構築しなくてよい。
        provider.setMessageSource(messageSource);

        ProviderManager providerManager = new ProviderManager(provider);
        providerManager.setAuthenticationEventPublisher(eventPublisher);
        return providerManager;
    }
}
