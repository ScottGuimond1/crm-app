# Caddy gives you automatic HTTPS. Replace crm.yourcompany.com with your domain,
# point that domain's DNS at your server, then run: caddy run --config Caddyfile
#
# This terminates HTTPS and forwards traffic to the app on port 4000.

crm.yourcompany.com {
    reverse_proxy localhost:4000
}
