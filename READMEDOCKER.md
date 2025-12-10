# 🚀 Full-Stack Dockerized App (React + Node.js + Prisma)

A monolithic full-stack application using **Node.js/Express** (Backend) and **React/Vite** (Frontend), fully containerized with Docker for both Development and Production.

---

## 📋 Prerequisites

- **Docker Desktop** (With WSL 2 enabled if on Windows)
- **Node.js** (Optional, only for running local scripts outside Docker)
- **Git**

---

## 🛠️ Quick Start (Development)

1.  **Clone the repository**:

    ```bash
    git clone <your-repo-url>
    cd <project-folder>
    ```

2.  **Setup Environment Variables**:
    - Create `.env.development` (copy content from `.env.example` if available).
    - Create `.env.production`.

3.  **Start the Dev Server**:
    This builds the containers, installs dependencies, and starts the app with Hot Reloading.

    ```bash
    docker-compose -f docker-compose.dev.yml up --build
    ```

4.  **Initialize the Database**:
    Open a **new terminal** and run:

    ```bash
    docker exec -it rest-express-dev npx prisma db push
    ```

5.  **Access the App**:
    - **Frontend:** [http://localhost:5173](http://localhost:5173)
    - **Backend Health:** [http://localhost:3000/health](http://localhost:3000/health)

---

## 🕹️ Command Cheat Sheet

### 🟢 Development Commands

| Action               | Command                                            | Description                                                                 |
| :------------------- | :------------------------------------------------- | :-------------------------------------------------------------------------- |
| **Start Dev Server** | `docker-compose -f docker-compose.dev.yml up`      | Starts containers. Add `--build` if you changed `package.json`.             |
| **Stop Dev Server**  | `docker-compose -f docker-compose.dev.yml down`    | Stops containers but keeps data volumes safe.                               |
| **Reset Everything** | `docker-compose -f docker-compose.dev.yml down -v` | **WARNING:** Deletes Database data & `node_modules`. Use for a clean slate. |
| **View Logs**        | `docker-compose -f docker-compose.dev.yml logs -f` | Follows the logs of all running services.                                   |

### 🚀 Production Commands (Local Testing & Deployment)

| Action               | Command                                                   | Description                                        |
| :------------------- | :-------------------------------------------------------- | :------------------------------------------------- |
| **Start Production** | `docker-compose -f docker-compose.prod.yml up --build -d` | Runs the optimized build in background mode.       |
| **Stop Production**  | `docker-compose -f docker-compose.prod.yml down`          | Stops the production containers.                   |
| **Access App**       | [http://localhost](http://localhost)                      | Prod runs on Port 80. Node serves the React files. |

---

## 🗄️ Database Management (Prisma)

Since the database runs inside Docker, you must execute Prisma commands **inside the container**.

| Goal                      | Command                                                                      |
| :------------------------ | :--------------------------------------------------------------------------- |
| **Sync DB Schema** (Dev)  | `docker exec -it rest-express-dev npx prisma db push`                        |
| **Sync DB Schema** (Prod) | `docker exec -it rest-express-prod npx prisma db push`                       |
| **Create Migration**      | `docker exec -it rest-express-dev npx prisma migrate dev --name <name>`      |
| **Seed Database**         | `docker exec -it rest-express-dev npx prisma db seed`                        |
| **Backup DB (Dump)**      | `docker exec -t rest-express-db-prod pg_dumpall -c -U postgres > backup.sql` |

---

## 📦 Dependency Management

Because of architecture differences (Windows vs. Linux), **never** run `npm install` on your host machine for project dependencies.

**To add a package (e.g., axios):**

1.  **Method 1: The "Clean" Way (Recommended)**
    Update `package.json` manually, then rebuild:

    ```bash
    docker-compose -f docker-compose.dev.yml up --build
    ```

2.  **Method 2: The "Fast" Way**
    Install it directly inside the running container:

    ```bash
    # For Backend
    docker exec -it rest-express-dev npm install axios

    # For Frontend
    docker exec -it rest-express-dev npm install --prefix client axios
    ```

---

## 🚀 Deployment Workflow (Dev -> Staging -> Prod)

### 🏗️ The Golden Rule

**Always deploy the `prod` container (`docker-compose.prod.yml`) to servers.**
Even on the Dev/Staging server, we use the Production configuration to ensure we are testing the actual build artifact, not the hot-reloading development server.

### 1. Local Development (Laptop)

- **Environment:** `docker-compose.dev.yml`
- **Branch:** `feature/*` or `dev`
- **Process:** Write code $\rightarrow$ Test locally $\rightarrow$ Push to `dev`.

### 2. Staging Deployment (Dev EC2)

- **Environment:** `docker-compose.prod.yml`
- **Branch:** `dev`
- **Process:**
  1.  Merge feature into `dev`.
  2.  SSH into Dev EC2.
  3.  `git pull origin dev`
  4.  `docker-compose -f docker-compose.prod.yml up --build -d`
  5.  Tester verifies at: `http://<DEV-EC2-IP>`

### 3. Production Deployment (Prod EC2)

- **Environment:** `docker-compose.prod.yml`
- **Branch:** `main` (or `prod`)
- **Process:**
  1.  Merge `dev` into `main`.
  2.  SSH into Prod EC2.
  3.  `git pull origin main`
  4.  `docker-compose -f docker-compose.prod.yml up --build -d`
  5.  Live at: `http://<PROD-EC2-IP>`

---

## 📋 Infrastructure Setup

We recommend using **Two Separate EC2 Instances** to isolate failures.

| Server         | Role              | Docker File               | Port | DB Volume                            |
| :------------- | :---------------- | :------------------------ | :--- | :----------------------------------- |
| **Instance A** | **Staging (Dev)** | `docker-compose.prod.yml` | 80   | `postgres_data_prod` (Separate data) |
| **Instance B** | **Production**    | `docker-compose.prod.yml` | 80   | `postgres_data_prod`                 |

---

## ❗ Troubleshooting

### 1. `exec user process caused: no such file or directory`

- **Cause:** The `docker-entrypoint.sh` file has Windows (CRLF) line endings.
- **Fix:** Open the file in VS Code -> Click "CRLF" in bottom right -> Change to "LF" -> Save.

### 2. `sh: concurrently: not found`

- **Cause:** The container's `node_modules` volume is outdated.
- **Fix:** Run `docker-compose -f docker-compose.dev.yml down -v` and restart.

### 3. Permissions Error (`EACCES: permission denied, mkdir ...`)

- **Cause:** The container user (`node`) cannot write to the root-owned `/app` folder.
- **Fix:** Ensure the `Dockerfile` Production stage includes `RUN chown -R node:node /app`.

### 4. Database Connection Failed (`POSTGRES_PASSWORD` error)

- **Cause:** `.env` variables aren't loading, or the volume has an old password.
- **Fix:** Run `down -v` to reset the broken DB volume and ensure `.env` file path is correct.
