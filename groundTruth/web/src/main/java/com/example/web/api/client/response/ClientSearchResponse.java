package com.example.web.api.client.response;

import com.example.common.generated.model.Client;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 顧客検索レスポンス
 */
public class ClientSearchResponse {

    /** 顧客一覧 */
    private List<ClientDto> clients;

    public ClientSearchResponse() {
    }

    public ClientSearchResponse(List<ClientDto> clients) {
        this.clients = clients;
    }

    public List<ClientDto> getClients() {
        return clients;
    }

    public void setClients(List<ClientDto> clients) {
        this.clients = clients;
    }

    /**
     * Clientモデルのリストからレスポンスを生成する
     *
     * @param clientList Clientモデルのリスト
     * @return ClientSearchResponse
     */
    public static ClientSearchResponse fromClientList(List<Client> clientList) {
        List<ClientDto> clientDtos = clientList.stream()
                .map(ClientDto::fromClient)
                .collect(Collectors.toList());
        return new ClientSearchResponse(clientDtos);
    }

    /**
     * 顧客DTO
     */
    public static class ClientDto {
        private Integer clientId;
        private String clientName;
        private String industryCode;

        public ClientDto() {
        }

        public ClientDto(Integer clientId, String clientName, String industryCode) {
            this.clientId = clientId;
            this.clientName = clientName;
            this.industryCode = industryCode;
        }

        public Integer getClientId() {
            return clientId;
        }

        public void setClientId(Integer clientId) {
            this.clientId = clientId;
        }

        public String getClientName() {
            return clientName;
        }

        public void setClientName(String clientName) {
            this.clientName = clientName;
        }

        public String getIndustryCode() {
            return industryCode;
        }

        public void setIndustryCode(String industryCode) {
            this.industryCode = industryCode;
        }

        /**
         * ClientモデルからDTOを生成する
         *
         * @param client Clientモデル
         * @return ClientDto
         */
        public static ClientDto fromClient(Client client) {
            return new ClientDto(
                    client.getClientId(),
                    client.getClientName(),
                    client.getIndustryCode()
            );
        }
    }
}
