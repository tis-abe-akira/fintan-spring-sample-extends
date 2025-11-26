package com.example.web.common.token.rest;

/**
 * トランザクショントークンに関する例外
 */
public class TransactionTokenException extends RuntimeException {

    /**
     * コンストラクタ
     *
     * @param message エラーメッセージ
     */
    public TransactionTokenException(String message) {
        super(message);
    }

    /**
     * コンストラクタ
     *
     * @param message エラーメッセージ
     * @param cause 原因となった例外
     */
    public TransactionTokenException(String message, Throwable cause) {
        super(message, cause);
    }
}
