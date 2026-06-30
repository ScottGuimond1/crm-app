# Keeps the CRM running and restarts it on reboot or crash.
# 1. Copy to /etc/systemd/system/crm.service
# 2. Edit the paths and User to match your server
# 3. sudo systemctl daemon-reload && sudo systemctl enable --now crm

[Unit]
Description=Ledger CRM
After=network.target

[Service]
Type=simple
User=crm
WorkingDirectory=/opt/crm-app
EnvironmentFile=/opt/crm-app/.env
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
