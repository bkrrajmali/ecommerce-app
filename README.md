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
| `.github/workflows/build.yml` | The pipeline |

Each service creates its own tables and seed data when it starts (`db.sql`): 12 products, and two sample orders, `SAMPLE01` and `SAMPLE02`, to try in "Find an order".

## Run it on your computer

```bash
docker compose up --build
```

Open http://localhost:8080. To start again with fresh data: `docker compose down -v`.

## Pipeline

A push to `main` runs the tests and a quick check of the whole shop, builds three images and pushes them to ECR, tagged with the commit. Then it pushes a branch with the new version to [ecommerce-gitops](https://github.com/bkrrajmali/ecommerce-gitops), and the run summary has a link to open the pull request there. Argo CD deploys it after the merge. A pull request only runs the tests and the check.

It needs the ECR repositories from `ecommerce-infra`, and one variable in this repo: `AWS_ROLE_ARN`, from the output `app_repo_role_arn` there. Until that is set, only the tests run. The branch in ecommerce-gitops also needs the secret `GITOPS_DEPLOY_KEY`; the README there shows how to make it.

## Look inside

```bash
aws eks update-kubeconfig --region us-east-1 --name ecommerce-eks
kubectl get pods,svc -n ecommerce
kubectl logs -n ecommerce -l app=orders
```
