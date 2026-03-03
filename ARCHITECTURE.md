# Architecture (1 page)

## Diagram

```mermaid
flowchart LR
  User((Browser))
  CF[CloudFront]
  S3[S3 Static Website]
  API[App Runner Service\n(todo-api container)]
  SM[Secrets Manager]
  CW[CloudWatch Logs]
  RDS[(RDS PostgreSQL)]

  User -->|HTTPS| CF
  CF -->|static assets| S3
  CF -->|/api/*| API
  API -->|fetch secrets| SM
  API -->|logs| CW
  API -->|private network| RDS
```

## Key decisions

- **App Runner**: simplest container hosting with autoscaling and HTTPS endpoint.
- **RDS Postgres**: relational model + filters/pagination; easy to move to Aurora Serverless v2.
- **Secrets Manager**: stores DB credentials and API key; injected into App Runner as env vars.
- **Auth (MVP)**: `X-API-Key` middleware to protect `/api/*`.
- **CloudFront + S3**: frontend is a static build; CloudFront can also proxy `/api/*` to App Runner.
- **Observability**: structured logs to stdout → CloudWatch Logs; request ID via middleware (`X-Request-Id`).

