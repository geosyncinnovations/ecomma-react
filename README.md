# React E-commerce Sample (Jenkins + SonarQube + Nexus)

Small React shop (product list, search, cart, checkout) built with Vite. Tests run with Vitest and
Testing Library; coverage goes to SonarQube; the production build is published to Nexus and deployed from it.

## 1. Run locally

```bash
npm install          # generates package-lock.json - commit it, the pipeline uses `npm ci`
npm run dev          # http://localhost:5173
npm run lint
npm run test:coverage   # writes coverage/lcov.info
npm run build           # writes dist/
```

## 2. Start SonarQube and Nexus (optional, for a local trial)

```bash
docker compose -f infra/docker-compose.yml up -d
```

- SonarQube: http://localhost:9000 (login `admin` / `admin`, you will be asked to change it)
- Nexus: http://localhost:8081. Admin password: `docker compose -f infra/docker-compose.yml exec nexus cat /nexus-data/admin.password`

## 3. Configure SonarQube

1. Create a project with key `react-ecommerce-sample` (must match `sonar-project.properties`).
2. My Account > Security > generate a token (type: Project Analysis or User token).
3. Administration > Configuration > Webhooks > Create:
   `http://<jenkins-host>:8080/sonarqube-webhook/` (needed for the Quality Gate stage).

## 4. Configure Nexus

Create three repositories (Settings > Repositories):

| Name            | Type                       | Purpose                                   |
|-----------------|----------------------------|-------------------------------------------|
| `npm-proxy`     | npm (proxy) -> https://registry.npmjs.org | Caches npm packages        |
| `npm-group`     | npm (group) containing `npm-proxy`        | What Jenkins installs from |
| `ecommerce-raw` | raw (hosted)               | Stores `ecommerce-app-<version>.tgz`      |

Create users/roles:
- `jenkins-ci`: privileges to read `npm-group` and add/edit `ecommerce-raw`.
- `deploy-ro`: read-only on `ecommerce-raw` (used by the web server).

If anonymous access is disabled, `npm ci` against `npm-group` needs credentials. On the Jenkins agent run once:

```bash
npm config set registry http://nexus.example.com:8081/repository/npm-group/
npm login --registry=http://nexus.example.com:8081/repository/npm-group/
```

## 5. Configure Jenkins

Plugins: **Pipeline**, **Git**, **NodeJS**, **SonarQube Scanner**, **SSH Agent**, **Credentials Binding**.

Manage Jenkins > Tools:
- NodeJS installation named `node-20` (Node 20.x).
- SonarQube Scanner installation named `sonar-scanner`.

Manage Jenkins > System > SonarQube servers:
- Name `sonarqube`, Server URL `http://<sonar-host>:9000`, authentication token = a *Secret text*
  credential holding the token from step 3.

Manage Jenkins > Credentials:
- `nexus-credentials` (Username with password) -> the `jenkins-ci` Nexus user.
- `deploy-ssh-key` (SSH Username with private key) -> key for the `deploy` user on the web server.

Create a **Multibranch Pipeline** job pointing at your Git repo (it picks up the `Jenkinsfile`).
Edit the `environment` block in `Jenkinsfile` (`NEXUS_URL`, `DEPLOY_HOST`, ...).

## 6. Prepare the web server (deploy target)

```bash
sudo mkdir -p /var/www/ecommerce-app /etc/ecommerce-app
sudo chown deploy: /var/www/ecommerce-app
sudo tee /etc/ecommerce-app/deploy.env >/dev/null <<'EOF'
NEXUS_URL=http://nexus.example.com:8081
NEXUS_RAW_REPO=ecommerce-raw
NEXUS_USER=deploy-ro
NEXUS_PASSWORD=change-me
EOF
sudo chmod 600 /etc/ecommerce-app/deploy.env && sudo chown deploy: /etc/ecommerce-app/deploy.env
```

Point nginx at `/var/www/ecommerce-app/current`:

```nginx
server {
  listen 80;
  root /var/www/ecommerce-app/current;
  location / { try_files $uri /index.html; }
}
```

## Pipeline stages

1. **Checkout** - clone the repo
2. **Install** - `npm ci` through the Nexus npm group
3. **Lint** - ESLint, zero warnings allowed
4. **Unit tests + coverage** - Vitest, produces `coverage/lcov.info`
5. **SonarQube analysis** - `sonar-scanner` reads `sonar-project.properties`
6. **Quality Gate** - fails the build if the gate fails
7. **Build** - `vite build` into `dist/`
8. **Package** - `ecommerce-app-1.0.<build>.tgz`
9. **Publish to Nexus** - uploaded to `ecommerce-raw/ecommerce-app/<version>/`
10. **Deploy from Nexus** (`main` only) - SSH to the server, `deploy.sh` downloads that version from Nexus and switches the `current` symlink

Roll back by running `bash deploy.sh <older-version>` on the server.
