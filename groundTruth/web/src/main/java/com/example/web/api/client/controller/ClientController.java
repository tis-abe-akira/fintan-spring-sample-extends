package com.example.web.api.client.controller;

import com.example.common.generated.model.Client;
import com.example.web.api.client.response.ClientSearchResponse;
import com.example.web.api.client.service.ClientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 顧客検索REST APIコントローラー
 */
@Tag(name = "顧客検索", description = "顧客検索API")
@RestController("apiClientController")
@RequestMapping("/api")
public class ClientController {

    @Autowired
    private ClientService clientService;

    /**
     * 顧客検索
     *
     * @param clientName 顧客名（部分一致、任意）
     * @param industryCode 業種コード（任意）
     * @return 検索結果
     */
    @Operation(summary = "顧客検索", description = "顧客名と業種コードで顧客を検索します")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "成功",
                    content = @Content(schema = @Schema(implementation = ClientSearchResponse.class))),
            @ApiResponse(responseCode = "401", description = "認証エラー")
    })
    @GetMapping("/clients")
    public ResponseEntity<ClientSearchResponse> searchClients(
            @RequestParam(required = false) String clientName,
            @RequestParam(required = false) String industryCode) {
        List<Client> clients = clientService.searchClients(clientName, industryCode);
        ClientSearchResponse response = ClientSearchResponse.fromClientList(clients);
        return ResponseEntity.ok(response);
    }
}
