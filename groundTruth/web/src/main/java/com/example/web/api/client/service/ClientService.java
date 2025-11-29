package com.example.web.api.client.service;

import com.example.common.generated.model.Client;
import com.example.web.api.client.mapper.ClientMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 顧客検索サービス
 */
@Service
@Transactional
public class ClientService {

    @Autowired
    private ClientMapper mapper;

    /**
     * 顧客を検索する
     *
     * @param clientName 顧客名（部分一致、任意）
     * @param industryCode 業種コード（任意）
     * @return 検索結果のリスト
     */
    @Transactional(readOnly = true)
    public List<Client> searchClients(String clientName, String industryCode) {
        return mapper.selectClients(clientName, industryCode);
    }
}
