# The bigger PDF tools (owner 2026-12-29), at an address of their own: BentoPDF (AGPL-3.0, https://github.com/alam00000/bentopdf), its published image as it is,
# but for where its parts come from: this machine, never a public code host (prepare.sh). Every tool runs in the browser; no paper reaches this container.
FROM bentopdfteam/bentopdf-simple@sha256:f96da8c4a347880b891d66aa2ebfa6b63f76277dafcfcdfa40c8e6b92c59ef44 AS suite

FROM node:26-alpine AS parts
WORKDIR /w
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY --from=suite /usr/share/nginx/html /html
COPY prepare.sh ./
RUN sh prepare.sh /html node_modules

FROM nginx:1.31-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=parts /html /usr/share/nginx/html
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=60s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
