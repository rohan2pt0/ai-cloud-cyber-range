# Sovereign front door: passkey sign-in, tiny, hardened, non-root, writes only to its /data volume.
FROM python:3.15-slim AS build
WORKDIR /src
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.15-slim
LABEL org.opencontainers.image.source="https://github.com/rohan2pt0/ai-cloud-cyber-range" \
      org.opencontainers.image.description="SecuRAX front door (passkey sign-in for the own front door)"
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY --from=build /install /usr/local
WORKDIR /app
COPY doorsvc ./doorsvc
RUN useradd --uid 10003 --no-create-home --shell /usr/sbin/nologin frontdoor \
    && mkdir -p /data && chown 10003 /data
USER 10003
EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8090/healthz')"
CMD ["uvicorn", "doorsvc.main:app", "--host", "0.0.0.0", "--port", "8090", "--no-server-header"]
