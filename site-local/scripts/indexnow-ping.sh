#!/usr/bin/env bash
# Уведомляет Яндекс/Bing (IndexNow) об обновлённых страницах.
# Запускать ПОСЛЕ деплоя на nezhnik.com: bash scripts/indexnow-ping.sh
# Ключ лежит в корне сайта: https://nezhnik.com/<KEY>.txt

set -euo pipefail

KEY="7db5fb22ebe4f1a685b8162f40495584"
HOST="nezhnik.com"

URLS='[
  "https://nezhnik.com/",
  "https://nezhnik.com/raf-identic",
  "https://nezhnik.com/raf",
  "https://nezhnik.com/onesearch",
  "https://nezhnik.com/servicedesk",
  "https://nezhnik.com/legalbpm",
  "https://nezhnik.com/sberpravo",
  "https://nezhnik.com/csclick",
  "https://nezhnik.com/csradar",
  "https://nezhnik.com/crafter",
  "https://nezhnik.com/zesklad",
  "https://nezhnik.com/smarthome",
  "https://nezhnik.com/sibpromstroy",
  "https://nezhnik.com/designconference",
  "https://nezhnik.com/glavpivmag"
]'

curl -s -X POST "https://api.indexnow.org/indexnow" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d "{
    \"host\": \"$HOST\",
    \"key\": \"$KEY\",
    \"keyLocation\": \"https://$HOST/$KEY.txt\",
    \"urlList\": $URLS
  }" -w "\nHTTP %{http_code}\n"

echo "Готово. 200/202 = принято."
