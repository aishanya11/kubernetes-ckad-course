FROM python:3.12-alpine AS base
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
RUN mkdir /logs /model && chown 10001:10001 /logs /model
USER 10001:10001

FROM base AS tools
COPY import.py cleanup.py ./
CMD ["python", "import.py"]

FROM base AS collector
COPY collector.py .
CMD ["python", "collector.py"]

FROM base AS shipper
COPY shipper.py .
CMD ["python", "shipper.py"]

FROM base AS train
COPY answers.json retrieval.py ./
RUN python retrieval.py && cd /model && sha256sum weights.bin > weights.sha256

FROM base AS model
COPY --from=train /model/ /app/
CMD ["sh", "-ec", "cp weights.bin /model/weights.tmp && mv /model/weights.tmp /model/weights.bin && cd /model && sha256sum -c /app/weights.sha256 && echo 'Model verified'"]

FROM base AS web
COPY server.py retrieval.py chat.html ./
EXPOSE 8080
CMD ["python", "server.py"]

FROM web AS v3
ENV VERSION=v3

FROM web AS broken
ENV VERSION=v3.1

FROM web AS app
ARG VERSION=v2
ENV VERSION=${VERSION}
COPY --from=train /model/weights.bin /model/
