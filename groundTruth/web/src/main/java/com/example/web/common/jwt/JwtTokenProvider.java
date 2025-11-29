package com.example.web.common.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * JWTトークンの生成と検証を行うプロバイダー
 */
@Component
public class JwtTokenProvider {

    private final JwtProperties jwtProperties;
    private final SecretKey secretKey;

    public JwtTokenProvider(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
        // HMAC署名用の秘密鍵を生成
        this.secretKey = Keys.hmacShaKeyFor(jwtProperties.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    /**
     * アクセストークンを生成
     *
     * @param userDetails ユーザー詳細情報
     * @return JWTアクセストークン
     */
    public String generateAccessToken(UserDetails userDetails) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("authorities", userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));

        return generateToken(claims, userDetails.getUsername(), jwtProperties.getAccessTokenExpiration());
    }

    /**
     * リフレッシュトークンを生成
     *
     * @param username ユーザー名（loginId）
     * @return JWTリフレッシュトークン
     */
    public String generateRefreshToken(String username) {
        return generateToken(new HashMap<>(), username, jwtProperties.getRefreshTokenExpiration());
    }

    /**
     * JWTトークンを生成
     *
     * @param claims          カスタムクレーム
     * @param subject         サブジェクト（ユーザー名）
     * @param expirationTime  有効期限（ミリ秒）
     * @return JWTトークン
     */
    private String generateToken(Map<String, Object> claims, String subject, long expirationTime) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationTime);

        return Jwts.builder()
                .claims(claims)
                .subject(subject)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(secretKey)
                .compact();
    }

    /**
     * JWTトークンからユーザー名を抽出
     *
     * @param token JWTトークン
     * @return ユーザー名
     */
    public String getUsernameFromToken(String token) {
        return getClaims(token).getSubject();
    }

    /**
     * JWTトークンの有効性を検証
     *
     * @param token       JWTトークン
     * @param userDetails ユーザー詳細情報
     * @return 有効な場合true
     */
    public boolean validateToken(String token, UserDetails userDetails) {
        try {
            final String username = getUsernameFromToken(token);
            return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * JWTトークンが期限切れかどうかを確認
     *
     * @param token JWTトークン
     * @return 期限切れの場合true
     */
    private boolean isTokenExpired(String token) {
        return getClaims(token).getExpiration().before(new Date());
    }

    /**
     * JWTトークンからクレームを取得
     *
     * @param token JWTトークン
     * @return クレーム
     */
    private Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
