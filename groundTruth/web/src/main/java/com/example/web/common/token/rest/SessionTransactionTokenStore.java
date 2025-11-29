package com.example.web.common.token.rest;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

/**
 * トランザクショントークンのメモリベース実装
 *
 * ユーザーごとにトークンを管理
 * ※本番環境ではRedis実装に切り替えることを推奨
 */
@Component
public class SessionTransactionTokenStore implements TransactionTokenStore {

    /** ユーザーID → トークンIDのセット */
    private final Map<String, Set<String>> userTokens = new ConcurrentHashMap<>();

    @Override
    public void store(String tokenId) {
        String userId = getCurrentUserId();
        userTokens.computeIfAbsent(userId, k -> new CopyOnWriteArraySet<>()).add(tokenId);
    }

    @Override
    public boolean exists(String tokenId) {
        String userId = getCurrentUserId();
        Set<String> tokens = userTokens.get(userId);
        return tokens != null && tokens.contains(tokenId);
    }

    @Override
    public void markAsUsed(String tokenId) {
        String userId = getCurrentUserId();
        Set<String> tokens = userTokens.get(userId);
        if (tokens != null) {
            tokens.remove(tokenId);
        }
    }

    @Override
    public void clear() {
        String userId = getCurrentUserId();
        userTokens.remove(userId);
    }

    /**
     * 現在認証されているユーザーIDを取得
     *
     * @return ユーザーID
     */
    private String getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new TransactionTokenException("認証されていません。");
        }
        return authentication.getName();
    }
}
