package com.example.web.api.project.controller;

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
     * Project作成（ダミー）
     */
    @Operation(summary = "Project作成", description = "新しいProjectを作成します（ダミー実装）")
    @PostMapping
    public ResponseEntity<Void> create(@RequestBody String request) {
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
