FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html style.css app.js art.js /usr/share/nginx/html/
COPY fonts /usr/share/nginx/html/fonts
