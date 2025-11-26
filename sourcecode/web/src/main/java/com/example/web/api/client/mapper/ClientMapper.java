package com.example.web.api.client.mapper;

import com.example.common.generated.model.Client;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 顧客検索用マッパー
 */
@Mapper
public interface ClientMapper {

    /**
     * 顧客を検索する
     *
     * @param clientName 顧客名（部分一致）
     * @param industryCode 業種コード
     * @return 検索結果
     */
    List<Client> selectClients(@Param("clientName") String clientName,
                                @Param("industryCode") String industryCode);
}
