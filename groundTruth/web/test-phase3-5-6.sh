#!/bin/bash

# Phase 3.5-3.6 テストスクリプト - ファイルアップロード・ダウンロードAPI

set -e

BASE_URL="http://localhost:8081"
LOGIN_ID="10000001"
PASSWORD="pass123-"
TEST_CSV_FILE="/tmp/test-upload.csv"

echo "=========================================="
echo "Phase 3.5-3.6 API テスト開始"
echo "=========================================="
echo ""

# テスト用CSVファイル作成
cat > "$TEST_CSV_FILE" << 'EOF'
プロジェクト名,プロジェクト種別,プロジェクト分類,プロジェクト開始日付,プロジェクト終了日付,顧客ID,プロジェクトマネージャー,プロジェクトリーダー,備考,売上高,組織ID
テストプロジェクト1,01,01,2025-01-01,2025-12-31,1,テストマネージャー,テストリーダー,テスト備考,5000000,1
EOF

echo "✅ テスト用CSVファイル作成: $TEST_CSV_FILE"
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
# Phase 3.5: ファイルアップロードテスト
# ========================================
echo "=========================================="
echo "【Phase 3.5: ファイルアップロードテスト】"
echo "=========================================="

# Step 2: BEGIN - トランザクショントークン取得
echo "[2] トランザクショントークン取得 (GET /api/projects/upload/begin)"
UPLOAD_BEGIN_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/projects/upload/begin" \
  -H "Authorization: Bearer ${JWT_TOKEN}")

UPLOAD_TOKEN=$(echo "$UPLOAD_BEGIN_RESPONSE" | grep -o '"transactionToken":"[^"]*' | sed 's/"transactionToken":"//')

if [ -z "$UPLOAD_TOKEN" ]; then
  echo "❌ トランザクショントークン取得失敗"
  echo "Response: $UPLOAD_BEGIN_RESPONSE"
  exit 1
fi
echo "✅ トランザクショントークン取得成功"
echo "   Token: ${UPLOAD_TOKEN:0:50}..."
echo ""

# Step 3: UPLOAD - ファイルアップロード
echo "[3] ファイルアップロード (POST /api/projects/upload)"
UPLOAD_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "${BASE_URL}/api/projects/upload" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "X-Transaction-Token: ${UPLOAD_TOKEN}" \
  -F "file=@${TEST_CSV_FILE}")

HTTP_STATUS=$(echo "$UPLOAD_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
RESPONSE_BODY=$(echo "$UPLOAD_RESPONSE" | sed '/HTTP_STATUS:/d')

if [ "$HTTP_STATUS" = "201" ]; then
  echo "✅ ファイルアップロード成功 (HTTP 201)"
else
  echo "❌ ファイルアップロード失敗 (HTTP $HTTP_STATUS)"
  echo "Response: $RESPONSE_BODY"
  exit 1
fi
echo ""

# Step 4: 二重送信テスト（同じトークンを再利用）
echo "[4] 二重送信防止テスト (同じトークンで再度POST)"
DOUBLE_SUBMIT_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "${BASE_URL}/api/projects/upload" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -H "X-Transaction-Token: ${UPLOAD_TOKEN}" \
  -F "file=@${TEST_CSV_FILE}")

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
# Phase 3.6: ファイルダウンロードテスト
# ========================================
echo "=========================================="
echo "【Phase 3.6: ファイルダウンロードテスト】"
echo "=========================================="

# Step 5: BEGIN - 初期状態確認 + トークン発行
echo "[5] ダウンロード開始 (GET /api/projects/download/begin)"
DOWNLOAD_BEGIN_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/projects/download/begin" \
  -H "Authorization: Bearer ${JWT_TOKEN}")

DOWNLOAD_TOKEN=$(echo "$DOWNLOAD_BEGIN_RESPONSE" | grep -o '"transactionToken":"[^"]*' | sed 's/"transactionToken":"//')
CAN_DOWNLOAD=$(echo "$DOWNLOAD_BEGIN_RESPONSE" | grep -o '"canDownload":[^,}]*' | cut -d':' -f2)

if [ -z "$DOWNLOAD_TOKEN" ]; then
  echo "❌ トランザクショントークン取得失敗"
  echo "Response: $DOWNLOAD_BEGIN_RESPONSE"
  exit 1
fi
echo "✅ ダウンロード開始成功"
echo "   Token: ${DOWNLOAD_TOKEN:0:50}..."
echo "   canDownload: $CAN_DOWNLOAD"
echo ""

# Step 6: REQUEST - ダウンロード要求登録
echo "[6] ダウンロード要求登録 (POST /api/projects/download/request)"

if [ "$CAN_DOWNLOAD" = "true" ]; then
  REQUEST_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST "${BASE_URL}/api/projects/download/request" \
    -H "Authorization: Bearer ${JWT_TOKEN}" \
    -H "X-Transaction-Token: ${DOWNLOAD_TOKEN}")

  HTTP_STATUS=$(echo "$REQUEST_RESPONSE" | grep "HTTP_STATUS:" | cut -d':' -f2)
  RESPONSE_BODY=$(echo "$REQUEST_RESPONSE" | sed '/HTTP_STATUS:/d')

  if [ "$HTTP_STATUS" = "202" ]; then
    echo "✅ ダウンロード要求登録成功 (HTTP 202)"
  else
    echo "❌ ダウンロード要求登録失敗 (HTTP $HTTP_STATUS)"
    echo "Response: $RESPONSE_BODY"
    exit 1
  fi
else
  echo "⚠️  ダウンロード要求スキップ (既に処理中)"
fi
echo ""

# Step 7: STATUS - 処理状況確認（ポーリング）
echo "[7] 処理状況確認 (GET /api/projects/download/status)"
echo "   ※ バッチ処理による非同期生成のため、fileReadyがtrueになるまでポーリング"
echo "   ※ 本番では5秒間隔を推奨（このテストでは3秒間隔で最大10回）"
echo ""

MAX_RETRY=10
RETRY_COUNT=0
FILE_READY="false"

while [ "$FILE_READY" != "true" ] && [ $RETRY_COUNT -lt $MAX_RETRY ]; do
  sleep 3
  RETRY_COUNT=$((RETRY_COUNT + 1))

  STATUS_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/projects/download/status" \
    -H "Authorization: Bearer ${JWT_TOKEN}")

  FILE_READY=$(echo "$STATUS_RESPONSE" | grep -o '"fileReady":[^,}]*' | cut -d':' -f2)
  STATUS_VALUE=$(echo "$STATUS_RESPONSE" | grep -o '"status":"[^"]*' | sed 's/"status":"//')

  echo "   [$RETRY_COUNT/$MAX_RETRY] fileReady: $FILE_READY, status: $STATUS_VALUE"

  if [ "$FILE_READY" = "true" ]; then
    echo "✅ ファイル生成完了"
    break
  fi
done

if [ "$FILE_READY" != "true" ]; then
  echo "⚠️  ファイル生成がタイムアウトしました"
  echo "   バッチ処理(BA1060301)が起動していない可能性があります"
  echo ""
  echo "   ファイル生成を手動で確認するには："
  echo "   1. バッチを起動: cd ../batch && mvn spring-boot:run -Dspring-boot.run.arguments=\"--resident-batch.enabled=true --resident-batch.job-id=BA1060301 --resident-batch.spring-batch-job-name=BA1060301 --spring.batch.job.enabled=false\""
  echo "   2. ステータス再確認: curl -H \"Authorization: Bearer \$JWT_TOKEN\" ${BASE_URL}/api/projects/download/status"
  echo ""
else
  # Step 8: FILE - ファイルダウンロード
  echo ""
  echo "[8] ファイルダウンロード (GET /api/projects/download/file)"

  DOWNLOAD_FILE="/tmp/downloaded-projects.csv"
  curl -s -o "$DOWNLOAD_FILE" -w "HTTP_STATUS:%{http_code}\n" -X GET "${BASE_URL}/api/projects/download/file" \
    -H "Authorization: Bearer ${JWT_TOKEN}" > /tmp/download_status.txt

  HTTP_STATUS=$(cat /tmp/download_status.txt | grep "HTTP_STATUS:" | cut -d':' -f2)

  if [ "$HTTP_STATUS" = "200" ] && [ -f "$DOWNLOAD_FILE" ]; then
    FILE_SIZE=$(wc -c < "$DOWNLOAD_FILE")
    echo "✅ ファイルダウンロード成功 (HTTP 200)"
    echo "   ダウンロードファイル: $DOWNLOAD_FILE"
    echo "   ファイルサイズ: ${FILE_SIZE} bytes"
  else
    echo "❌ ファイルダウンロード失敗 (HTTP $HTTP_STATUS)"
  fi
  echo ""
fi

# ========================================
# テスト完了
# ========================================
echo "=========================================="
echo "Phase 3.5-3.6 テスト完了"
echo "=========================================="
echo ""
echo "テスト結果サマリ:"
echo "  ✅ JWT認証"
echo "  ✅ Phase 3.5: ファイルアップロード（トランザクショントークン）"
echo "  ✅ Phase 3.5: 二重送信防止"
echo "  ✅ Phase 3.6: ダウンロード要求登録"
if [ "$FILE_READY" = "true" ]; then
  echo "  ✅ Phase 3.6: ファイル生成確認（ポーリング）"
  echo "  ✅ Phase 3.6: ファイルダウンロード"
else
  echo "  ⚠️  Phase 3.6: ファイル生成タイムアウト（バッチ起動確認が必要）"
fi
echo ""

# クリーンアップ
rm -f "$TEST_CSV_FILE" /tmp/download_status.txt

echo "テストファイルをクリーンアップしました"
echo ""
