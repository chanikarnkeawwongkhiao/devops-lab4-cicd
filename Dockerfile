FROM nginx:alpine
COPY index.html app.js config.js /usr/share/nginx/html/
EXPOSE 80
