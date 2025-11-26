package com.example.web.api.auth.controller;

import com.example.web.api.auth.request.LoginRequest;
import com.example.web.api.auth.request.RefreshTokenRequest;
import com.example.web.api.auth.response.LoginResponse;
import com.example.web.api.auth.response.RefreshTokenResponse;
import com.example.web.common.jwt.JwtAuthenticationException;
import com.example.web.common.jwt.JwtProperties;
import com.example.web.common.jwt.JwtTokenProvider;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.stream.Collectors;

/**
 * 認証コントローラー
 */
@Tag(name = "認証", description = "認証API - ログイン、トークンリフレッシュ")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtProperties jwtProperties;
    private final UserDetailsService userDetailsService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtTokenProvider jwtTokenProvider,
                          JwtProperties jwtProperties,
                          UserDetailsService userDetailsService) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.jwtProperties = jwtProperties;
        this.userDetailsService = userDetailsService;
    }

    /**
     * ログイン処理
     *
     * @param request ログインリクエスト
     * @return ログインレスポンス（JWTトークン含む）
     */
    @Operation(summary = "ログイン", description = "ログインIDとパスワードで認証し、JWTトークンを発行します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "ログイン成功",
                    content = @Content(schema = @Schema(implementation = LoginResponse.class))),
            @ApiResponse(responseCode = "400", description = "バリデーションエラー"),
            @ApiResponse(responseCode = "401", description = "認証失敗")
    })
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody @Validated LoginRequest request) {
        try {
            // 認証処理
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getLoginId(),
                            request.getUserPassword()
                    )
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();

            // JWTトークン生成
            String accessToken = jwtTokenProvider.generateAccessToken(userDetails);
            String refreshToken = jwtTokenProvider.generateRefreshToken(userDetails.getUsername());

            // レスポンス作成
            LoginResponse response = new LoginResponse(
                    accessToken,
                    refreshToken,
                    jwtProperties.getAccessTokenExpiration(),
                    userDetails.getUsername(),
                    userDetails.getAuthorities().stream()
                            .map(GrantedAuthority::getAuthority)
                            .collect(Collectors.toList())
            );

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            throw new JwtAuthenticationException("ログインIDまたはパスワードが正しくありません。");
        }
    }

    /**
     * アクセストークンのリフレッシュ
     *
     * @param request リフレッシュトークンリクエスト
     * @return 新しいアクセストークン
     */
    @Operation(summary = "トークンリフレッシュ", description = "リフレッシュトークンを使用して新しいアクセストークンを発行します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "トークンリフレッシュ成功",
                    content = @Content(schema = @Schema(implementation = RefreshTokenResponse.class))),
            @ApiResponse(responseCode = "400", description = "バリデーションエラー"),
            @ApiResponse(responseCode = "401", description = "リフレッシュトークンが無効")
    })
    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refresh(@RequestBody @Validated RefreshTokenRequest request) {
        try {
            // リフレッシュトークンからユーザー名を取得
            String username = jwtTokenProvider.getUsernameFromToken(request.getRefreshToken());

            // ユーザー詳細情報を取得
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            // リフレッシュトークンの有効性を検証
            if (!jwtTokenProvider.validateToken(request.getRefreshToken(), userDetails)) {
                throw new JwtAuthenticationException("リフレッシュトークンが無効です。");
            }

            // 新しいアクセストークンを生成
            String newAccessToken = jwtTokenProvider.generateAccessToken(userDetails);

            // レスポンス作成
            RefreshTokenResponse response = new RefreshTokenResponse(
                    newAccessToken,
                    jwtProperties.getAccessTokenExpiration()
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            throw new JwtAuthenticationException("リフレッシュトークンの検証に失敗しました。", e);
        }
    }
}
