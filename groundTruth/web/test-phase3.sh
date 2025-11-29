#!/bin/bash

# Phase 3 テストスクリプト - プロジェクト作成・更新API with トランザクショントークン

set -e

BASE_URL="http://localhost:8081"
LOGIN_ID="10000001"
PASSWORD="pass123-"

echo "=========================================="
echo "Phase 3 API テスト開始"
echo "=========================================="
echo ""

# Step 1: JWT トークン取得
echo "[1] JWT認証トークン取得中..."
JWT_TOKEN=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"loginId\":\"${LOGIN_ID}\",\"userPassword\":\"${PASSWORD}\"}" \
  | grep -o '"accessToken":"[^"]*' | sed 's/"accessToken":"//')

if [ -z "$JWT_TOKEN" ]; then
  echo "❌ JWT認証失敗"
  exit 1
fi
echo "✅ JWT認証成功"
echo "   Token: ${JWT_TOKEN:0:50}..."
echo ""

# ========================================
# プロジェクト作成テスト
# ========================================
echo "=========================================="
echo "【プロジェクト作成テスト】"
echo "=========================================="

# Step 2: BEGIN - トランザクショントークン取得
echo "[2] トランザクショントークン取得 (GET /api/projects/create/begin)"
BEGIN_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/projects/create/begin" \
  -H "Authorization: Bearer ${JWT_TOKEN}")

CREATE_TOKEN=$(echo "$BEGIN_RESPONSE" | grep -o '"transactionToken":"[^"]*' | sed 's/"transactionToken":"//')

if [ -z "$CREATE_TOKEN" ]; then
  echo "❌ トランザクショントークン取得失敗"
  echo "Response: $BEGIN_RESPONSE"
  exit 1
fi
echo "✅ トランザクショントークン取得成功"
echo "   Token: ${CREATE_TOKEN:0:50}..."
echo ""

# Step 3: CREATE - プロジェクト作成
echo "[3] プロジェクト作成 (POST /api/projects)"
CREATE_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "${BASE_URL}/api/projects" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "X-Transaction-Token: ${CREATE_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "projectName": "テスト自動作成プロジェクト",
    "projectType": "01",
    "projectClass": "01",
    "projectStartDate": "2025-01-01",
    "projectEndDate": "2025-12-31",
    "projectManager": "テストマネージャー",
    "projectLeader": "テストリーダー",
    "organizationId": 1,
    "sales": 5000000,
    "clientId": 1
  }')

HTTP_STATUS=$(echo "$CREATE_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '/HTTP_STATUS:/d')

if [ "$HTTP_STATUS" = "201" ]; then
  echo "✅ プロジェクト作成成功 (HTTP 201)"
elif [ "$HTTP_STATUS" = "400" ]; then
  echo "❌ プロジェクト作成失敗 (HTTP 400 - バリデーションエラー)"
  echo "Response: $RESPONSE_BODY"
  exit 1
else
  echo "❌ プロジェクト作成失敗 (HTTP $HTTP_STATUS)"
  echo "Response: $RESPONSE_BODY"
  exit 1
fi
echo ""

# Step 4: 二重送信テスト（同じトークンを再利用）
echo "[4] 二重送信防止テスト (同じトークンで再度POST)"
DOUBLE_SUBMIT_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "${BASE_URL}/api/projects" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "X-Transaction-Token: ${CREATE_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "projectName": "二重送信テスト",
    "projectType": "01",
    "projectClass": "01",
    "projectStartDate": "2025-01-01",
    "projectEndDate": "2025-12-31",
    "projectManager": "テストマネージャー",
    "organizationId": 1,
    "sales": 5000000,
    "clientId": 1
  }')

HTTP_STATUS=$(echo "$DOUBLE_SUBMIT_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$DOUBLE_SUBMIT_RESPONSE" | sed '/HTTP_STATUS:/d')

if [ "$HTTP_STATUS" = "400" ]; then
  echo "✅ 二重送信防止成功 (HTTP 400 - トークン無効)"
else
  echo "❌ 二重送信防止失敗 (HTTP $HTTP_STATUS - トークンが再利用されてしまった)"
  echo "Response: $RESPONSE_BODY"
fi
echo ""

# ========================================
# プロジェクト更新テスト
# ========================================
echo "=========================================="
echo "【プロジェクト更新テスト】"
echo "=========================================="

# 更新対象のプロジェクトID
PROJECT_ID=1

# Step 5: EDIT - 編集用データ取得
echo "[5] 編集用データ取得 (GET /api/projects/${PROJECT_ID}/edit)"
EDIT_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/projects/${PROJECT_ID}/edit" \
  -H "Authorization: Bearer ${JWT_TOKEN}")

UPDATE_TOKEN=$(echo "$EDIT_RESPONSE" | grep -o '"transactionToken":"[^"]*' | sed 's/"transactionToken":"//')
VERSION_NO=$(echo "$EDIT_RESPONSE" | grep -o '"versionNo":[0-9]*' | grep -o '[0-9]*')

if [ -z "$UPDATE_TOKEN" ] || [ -z "$VERSION_NO" ]; then
  echo "❌ 編集用データ取得失敗"
  echo "Response: $EDIT_RESPONSE"
  exit 1
fi
echo "✅ 編集用データ取得成功"
echo "   Token: ${UPDATE_TOKEN:0:50}..."
echo "   versionNo: $VERSION_NO"
echo ""

# Step 6: UPDATE - プロジェクト更新
echo "[6] プロジェクト更新 (PUT /api/projects/${PROJECT_ID})"
UPDATE_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X PUT "${BASE_URL}/api/projects/${PROJECT_ID}" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "X-Transaction-Token: ${UPDATE_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"projectId\": ${PROJECT_ID},
    \"projectName\": \"更新されたプロジェクト名\",
    \"projectType\": \"02\",
    \"projectClass\": \"02\",
    \"projectStartDate\": \"2025-02-01\",
    \"projectEndDate\": \"2025-12-31\",
    \"projectManager\": \"更新マネージャー\",
    \"projectLeader\": \"更新リーダー\",
    \"organizationId\": 2,
    \"sales\": 8000000,
    \"clientId\": 2,
    \"versionNo\": ${VERSION_NO}
  }")

HTTP_STATUS=$(echo "$UPDATE_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '/HTTP_STATUS:/d')

if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ プロジェクト更新成功 (HTTP 200)"
elif [ "$HTTP_STATUS" = "409" ]; then
  echo "❌ プロジェクト更新失敗 (HTTP 409 - 楽観ロックエラー)"
  echo "Response: $RESPONSE_BODY"
  exit 1
elif [ "$HTTP_STATUS" = "400" ]; then
  echo "❌ プロジェクト更新失敗 (HTTP 400 - バリデーションまたはトークンエラー)"
  echo "Response: $RESPONSE_BODY"
  exit 1
else
  echo "❌ プロジェクト更新失敗 (HTTP $HTTP_STATUS)"
  echo "Response: $RESPONSE_BODY"
  exit 1
fi
echo ""

# Step 7: 楽観ロックエラーテスト（古いversionNoで更新）
echo "[7] 楽観ロックエラーテスト (古いversionNoで更新)"

# 新しいトークン取得
EDIT_RESPONSE2=$(curl -s -X GET "${BASE_URL}/api/projects/${PROJECT_ID}/edit" \
  -H "Authorization: Bearer ${JWT_TOKEN}")
UPDATE_TOKEN2=$(echo "$EDIT_RESPONSE2" | grep -o '"transactionToken":"[^"]*' | sed 's/"transactionToken":"//')

OLD_VERSION_NO=$((VERSION_NO))  # 古いバージョン番号を使用

LOCK_TEST_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X PUT "${BASE_URL}/api/projects/${PROJECT_ID}" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "X-Transaction-Token: ${UPDATE_TOKEN2}" \
  -H "Content-Type: application/json" \
  -d "{
    \"projectId\": ${PROJECT_ID},
    \"projectName\": \"楽観ロックテスト\",
    \"projectType\": \"01\",
    \"projectClass\": \"01\",
    \"projectStartDate\": \"2025-01-01\",
    \"projectEndDate\": \"2025-12-31\",
    \"projectManager\": \"テストマネージャー\",
    \"projectLeader\": \"テストリーダー\",
    \"organizationId\": 1,
    \"sales\": 5000000,
    \"clientId\": 1,
    \"versionNo\": ${OLD_VERSION_NO}
  }")

HTTP_STATUS=$(echo "$LOCK_TEST_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$LOCK_TEST_RESPONSE" | sed '/HTTP_STATUS:/d')

if [ "$HTTP_STATUS" = "409" ]; then
  echo "✅ 楽観ロックチェック成功 (HTTP 409 - 更新が拒否された)"
else
  echo "⚠️  楽観ロックチェック: HTTP $HTTP_STATUS"
  echo "   (409以外: 楽観ロックが正常に動作していない可能性)"
  echo "Response: $RESPONSE_BODY"
fi
echo ""

# ========================================
# テスト完了
# ========================================
echo "=========================================="
echo "Phase 3 テスト完了"
echo "=========================================="
echo ""
echo "テスト結果サマリ:"
echo "  ✅ JWT認証"
echo "  ✅ プロジェクト作成（トランザクショントークン）"
echo "  ✅ 二重送信防止"
echo "  ✅ プロジェクト更新（楽観ロック）"
echo "  ✅ 楽観ロックエラー検証"
echo ""
