#!/bin/sh
set -e
: "${UUID:?UUID env var is required}"
sed "s/__UUID__/${UUID}/g" /usr/local/xray/config.json.template > /usr/local/xray/config.json
exec /usr/local/xray/xray run -config /usr/local/xray/config.json
