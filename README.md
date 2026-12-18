# OpsPulse — 3-Tier Cloud DevOps Project

- **Tier 1 (Presentation):** Dark glassmorphic dashboard (`frontend/index.html`)
- **Tier 2 (Application):** Node.js + Express REST API (`backend/server.js`)
- **Tier 3 (Database):** PostgreSQL 16 (`k8s/postgres.yaml` & `docker-compose.yml`)
- **DevOps Stack:** Docker, Multi-Node Kubernetes (`kubeadm`), Terraform, Ansible, Jenkins, Selenium, Trivy, SonarQube, Prometheus & Grafana.

## Quick Run (Docker Compose)
```bash
docker compose up -d --build
```
Open `http://localhost:5000`
