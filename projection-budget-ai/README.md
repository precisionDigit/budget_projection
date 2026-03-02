# AI Service v2 (FastAPI + Uvicorn) - Prophet + statsmodels

## Objectif
- L'API reçoit une série historique (y) et des facteurs (exogenous)
- Quarkus envoie aussi:
  - horizon (ex: 3 années futures)
  - éventuellement futureExogenous (hypothèses futures des facteurs)

## Lancer
Se placer dans le repertoire
docker compose up --build

- Swagger: http://localhost:8010/docs
- Ping:   http://localhost:8010/ping

## Exemple payload (avec horizon + hypothèses futures facteurs)
POST /predict
{
  "modelType": "PROPHET",
  "horizon": 3,
  "y": [
    {"ds":"2020-01-01","y":100},
    {"ds":"2021-01-01","y":120},
    {"ds":"2022-01-01","y":130},
    {"ds":"2023-01-01","y":160}
  ],
  "exogenous": {
    "PLUVIO":[
      {"ds":"2020-01-01","y":10},
      {"ds":"2021-01-01","y":12},
      {"ds":"2022-01-01","y":11},
      {"ds":"2023-01-01","y":13}
    ]
  },
  "futureExogenous": {
    "PLUVIO":[
      {"ds":"2024-01-01","y":14},
      {"ds":"2025-01-01","y":13.5},
      {"ds":"2026-01-01","y":13}
    ]
  }
}

## Notes pédagogiques
- Si futureExogenous n'est pas fourni, on prolonge la dernière valeur connue des facteurs.
- Cela reste "simple" et facile à comprendre, mais améliorable (scénarios, interpolation, etc.).
