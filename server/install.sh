#!/bin/bash
# Cài máy chủ Kịch bản sát lên một máy Ubuntu mới (Vultr, DigitalOcean…). Chạy bằng quyền root, chạy lại nhiều lần cũng được.
# Cài: máy chủ ván chơi (Node), máy chủ thoại LiveKit (có sẵn trạm chuyển tiếp TURN cho mạng 4G), Caddy (tự xin chứng chỉ HTTPS),
# và lịch tự cập nhật code từ GitHub mỗi 2 phút.
# Tên miền: mặc định dùng tên miễn phí <ip>.sslip.io. Có tên miền riêng thì chạy: DOMAIN=game.tenmien.com LKDOMAIN=thoai.tenmien.com bash install.sh
set -euo pipefail
exec > >(tee -a /var/log/kbs-install.log) 2>&1
echo "=== Cài máy chủ Kịch bản sát $(date) ==="

REPO="${REPO:-https://github.com/anhhoang2405/kichbansat.git}"
DIR=/opt/kichbansat
LK_VER=1.9.4
CADDY_VER=2.10.2
export DEBIAN_FRONTEND=noninteractive
export HOME="${HOME:-/root}"

IP="$(curl -fsS4 https://api.ipify.org || curl -fsS4 https://ifconfig.me)"
DASH="${IP//./-}"
DOMAIN="${DOMAIN:-game.kichbansat.online}"
LKDOMAIN="${LKDOMAIN:-thoai.kichbansat.online}"
echo "IP: $IP  web: $DOMAIN  thoại: $LKDOMAIN"

# --- gói cần thiết ---
apt-get update -y
apt-get install -y git curl ca-certificates tar
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

# --- mã nguồn ---
if [ -d "$DIR/.git" ]; then git -C "$DIR" fetch -q origin main && git -C "$DIR" reset -q --hard origin/main
else git clone -q "$REPO" "$DIR"; fi
(cd "$DIR/server" && npm install --omit=dev --no-audit --no-fund)
mkdir -p /var/lib/kichbansat

# --- khóa LiveKit (tạo một lần, giữ nguyên khi cài lại) ---
ENV=/etc/kichbansat.env
if [ ! -f "$ENV" ]; then
  LK_KEY="kbs$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  LK_SECRET="$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 40)"
  cat > "$ENV" <<EOF
PORT=8787
DATA_DIR=/var/lib/kichbansat
LIVEKIT_URL=wss://$LKDOMAIN
LIVEKIT_KEY=$LK_KEY
LIVEKIT_SECRET=$LK_SECRET
EOF
  chmod 600 "$ENV"
fi
sed -i "s#^LIVEKIT_URL=.*#LIVEKIT_URL=wss://$LKDOMAIN#" "$ENV"
. "$ENV"

# --- LiveKit ---
if ! /usr/local/bin/livekit-server --version 2>/dev/null | grep -q "$LK_VER"; then
  curl -fsSL "https://github.com/livekit/livekit/releases/download/v$LK_VER/livekit_${LK_VER}_linux_amd64.tar.gz" | tar xz -C /usr/local/bin livekit-server
fi
cat > /etc/livekit.yaml <<EOF
port: 7880
bind_addresses: ["127.0.0.1"]
rtc:
  tcp_port: 7881
  port_range_start: 50000
  port_range_end: 60000
  use_external_ip: true
turn:
  enabled: true
  udp_port: 3478
  domain: $LKDOMAIN
keys:
  $LIVEKIT_KEY: $LIVEKIT_SECRET
logging:
  level: warn
EOF
chmod 600 /etc/livekit.yaml

# --- Caddy (HTTPS tự động) ---
if ! /usr/local/bin/caddy version 2>/dev/null | grep -q "$CADDY_VER"; then
  curl -fsSL "https://github.com/caddyserver/caddy/releases/download/v$CADDY_VER/caddy_${CADDY_VER}_linux_amd64.tar.gz" | tar xz -C /usr/local/bin caddy
fi
mkdir -p /etc/caddy
cat > /etc/caddy/Caddyfile <<EOF
$DOMAIN {
  reverse_proxy 127.0.0.1:8787
}
$LKDOMAIN {
  reverse_proxy 127.0.0.1:7880
}
EOF

# --- dịch vụ chạy nền, tự bật lại khi lỗi hoặc khởi động lại máy ---
cat > /etc/systemd/system/kbs-server.service <<EOF
[Unit]
Description=Kich ban sat - may chu van choi
After=network-online.target
[Service]
EnvironmentFile=$ENV
WorkingDirectory=$DIR/server
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=2
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/livekit.service <<EOF
[Unit]
Description=LiveKit (thoai)
After=network-online.target
[Service]
ExecStart=/usr/local/bin/livekit-server --config /etc/livekit.yaml
Restart=always
RestartSec=2
LimitNOFILE=65535
[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/caddy.service <<EOF
[Unit]
Description=Caddy (HTTPS)
After=network-online.target
[Service]
ExecStart=/usr/local/bin/caddy run --config /etc/caddy/Caddyfile
Environment=XDG_DATA_HOME=/var/lib/caddy XDG_CONFIG_HOME=/var/lib/caddy
Restart=always
RestartSec=2
AmbientCapabilities=CAP_NET_BIND_SERVICE
[Install]
WantedBy=multi-user.target
EOF
# tự cập nhật: có code mới trên nhánh main thì kéo về; chỉ khởi động lại máy chủ ván khi phần máy chủ đổi (ván đang chơi được lưu, mọi người tự nối lại)
cat > /usr/local/bin/kbs-update <<EOF
#!/bin/bash
cd $DIR || exit 0
git fetch -q origin main || exit 0
OLD=\$(git rev-parse HEAD); NEW=\$(git rev-parse origin/main)
[ "\$OLD" = "\$NEW" ] && exit 0
CHANGED=\$(git diff --name-only \$OLD \$NEW)
git reset -q --hard origin/main
if echo "\$CHANGED" | grep -qE '^(server/package|engine\.js)'; then (cd server && npm install --omit=dev --no-audit --no-fund); fi
if echo "\$CHANGED" | grep -qE '^(server/|engine\.js)'; then systemctl restart kbs-server; fi
if echo "\$CHANGED" | grep -q '^server/install\.sh'; then bash server/install.sh >/dev/null 2>&1 & fi
EOF
chmod +x /usr/local/bin/kbs-update
cat > /etc/systemd/system/kbs-update.service <<EOF
[Unit]
Description=Cap nhat code Kich ban sat
[Service]
Type=oneshot
ExecStart=/usr/local/bin/kbs-update
EOF
cat > /etc/systemd/system/kbs-update.timer <<EOF
[Unit]
Description=Cap nhat code Kich ban sat moi 2 phut
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
EOF

# --- tường lửa (nếu đang bật) ---
if command -v ufw >/dev/null && ufw status | grep -q active; then
  ufw allow 22/tcp; ufw allow 80/tcp; ufw allow 443/tcp; ufw allow 7881/tcp; ufw allow 3478/udp; ufw allow 50000:60000/udp
fi

systemctl daemon-reload
systemctl enable --now kbs-server livekit caddy kbs-update.timer
systemctl restart kbs-server livekit caddy

echo "Chờ chứng chỉ HTTPS…"
for i in $(seq 1 30); do curl -fsS "https://$DOMAIN/health" >/dev/null 2>&1 && break; sleep 3; done
echo
echo "================================================================"
if curl -fsS "https://$DOMAIN/health"; then
  echo "XONG. Địa chỉ máy chủ: wss://$DOMAIN"
else
  echo "Đã cài nhưng chưa lấy được HTTPS. Xem: journalctl -u caddy -n 50"
fi
echo "================================================================"
