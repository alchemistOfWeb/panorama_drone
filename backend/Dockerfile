FROM python:3.12-slim

ENV POETRY_VERSION=1.8.3

RUN pip install poetry

WORKDIR /app

COPY pyproject.toml poetry.lock ./

RUN poetry config virtualenvs.create false

RUN poetry install

COPY . .

CMD [
    "poetry",
    "run",
    "uvicorn",
    "app.main:app",
    "--host",
    "0.0.0.0",
    "--port",
    "8000",
    "--reload",
    "--reload-dir",
    "/app"
]