package com.example.ai_agent.rest_api.api.project.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * ProjectのREST APIコントローラー（ダミー実装）
 */
@Tag(name = "Project管理", description = "Project管理API")
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    /**
     * Project一覧取得（ダミー）
     */
    @Operation(summary = "Project一覧取得", description = "Projectの一覧を取得します（ダミー実装）")
    @GetMapping
    public ResponseEntity<String> list() {
        return ResponseEntity.ok("{\"message\": \"dummy list\", \"data\": []}");
    }
    /**
     * Project詳細取得（ダミー）
     */
    @Operation(summary = "Project詳細取得", description = "Projectの詳細を取得します（ダミー実装）")
    @GetMapping("/{id}")
    public ResponseEntity<String> get(@PathVariable Long id) {
        return ResponseEntity.ok("{\"message\": \"dummy detail\", \"id\": " + id + "}");
    }
    /**
     * Project作成（ダミー）
     */
    @Operation(summary = "Project作成", description = "新しいProjectを作成します（ダミー実装）")
    @PostMapping
    public ResponseEntity<Void> create(@RequestBody String request) {
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}