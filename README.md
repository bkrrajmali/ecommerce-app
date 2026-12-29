# ecommerce-app

Copperleaf, a demo shop for Indian kitchen vessels. Two microservices and a web page, running on EKS.

```mermaid
flowchart LR
  B[Browser] --> W[web<br/>nginx and the page]
  W -- /api/products --> C[catalog]
  W -- /api/orders --> O[orders]
  O -- reserve stock --> C
  C --> D[(PostgreSQL)]
  O --> D
```

| Folder | What it is |
|---|---|
| `services/catalog` | Microservice 1: products, prices, stock. Node.js |
| `services/orders` | Microservice 2: places and finds orders. Node.js |
| `web` | The shop's page, served by nginx |
| `k8s` | One Kubernetes file for each part |
| `.github/workflows/deploy.yml` | The pipeline |

Each service creates its own tables and seed data when it starts (`db.sql`): 12 products, and two sample orders, `SAMPLE01` and `SAMPLE02`, to try in "Find an order".

## Run it on your computer

```bash
docker compose up --build
```

Open http://localhost:8080. To start again with fresh data: `docker compose down -v`.

## Pipeline

A push to `main` runs the tests and a quick check of the whole shop, builds three images, pushes them to ECR and deploys them to EKS. A pull request only runs the tests and the check.

It needs the infrastructure from `ecommerce-infra`, and one variable in this repo: `AWS_ROLE_ARN`, from the output `app_repo_role_arn` there. Until that is set, the deploy step is skipped. The shop's address is in the summary of each run.

## Look inside

```bash
aws eks update-kubeconfig --region us-east-1 --name ecommerce-eks
kubectl get pods,svc -n ecommerce
kubectl logs -n ecommerce -l app=orders
```

To go back to an earlier version, revert the commit on `main`; the pipeline deploys the result.
