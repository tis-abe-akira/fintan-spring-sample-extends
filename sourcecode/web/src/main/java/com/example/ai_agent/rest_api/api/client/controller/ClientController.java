package com.example.ai_agent.rest_api.api.client.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * ClientのREST APIコントローラー（ダミー実装）
 */
@Tag(name = "Client管理", description = "Client管理API")
@RestController
@RequestMapping("/api/clients")
public class ClientController {

    /**
     * Client一覧取得（ダミー）
     */
    @Operation(summary = "Client一覧取得", description = "Clientの一覧を取得します（ダミー実装）")
    @GetMapping
    public ResponseEntity<String> list() {
        return ResponseEntity.ok("{\"message\": \"dummy list\", \"data\": []}");
    }
    /**
     * Client詳細取得（ダミー）
     */
    @Operation(summary = "Client詳細取得", description = "Clientの詳細を取得します（ダミー実装）")
    @GetMapping("/{id}")
    public ResponseEntity<String> get(@PathVariable Long id) {
        return ResponseEntity.ok("{\"message\": \"dummy detail\", \"id\": " + id + "}");
    }
    /**
     * Client作成（ダミー）
     */
    @Operation(summary = "Client作成", description = "新しいClientを作成します（ダミー実装）")
    @PostMapping
    public ResponseEntity<Void> create(@RequestBody String request) {
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
    /**
     * Client更新（ダミー）
     */
    @Operation(summary = "Client更新", description = "Clientを更新します（ダミー実装）")
    @PutMapping("/{id}")
    public ResponseEntity<Void> update(@PathVariable Long id, @RequestBody String request) {
        return ResponseEntity.ok().build();
    }
    /**
     * Client削除（ダミー）
     */
    @Operation(summary = "Client削除", description = "Clientを削除します（ダミー実装）")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return ResponseEntity.noContent().build();
    }
}