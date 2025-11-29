package com.example.web.common.token.rest;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * REST API用トランザクショントークンチェックアノテーション
 *
 * このアノテーションを付与したメソッドは、
 * リクエストヘッダー「X-Transaction-Token」の検証を行います
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RestTransactionTokenCheck {
}
