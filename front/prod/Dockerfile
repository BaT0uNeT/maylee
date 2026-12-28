# Appli web (iPhone) : sert le contenu web de la dernière release GitHub
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY update.sh start.sh /app/
CMD ["sh", "/app/start.sh"]
