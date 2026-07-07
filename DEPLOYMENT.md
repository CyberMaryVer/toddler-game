# Toddler-Game Deployment Documentation

This document explains the infrastructure, configuration, and deployment workflow for the **Toddler-Game** application.

---

## 1. Architecture Overview
The Toddler-Game project (both the static game and the Node.js Editor backend) is deployed to Google Compute Engine (GCE) using Docker. 

To save costs, it runs on the **same virtual machine** as the Gandalf application:
*   **VM Name:** `gandalf-app`
*   **Zone:** `us-central1-a`
*   **Machine Type:** `e2-small` (2 vCPUs, 2GB Memory, Shared)
*   **Port Mapping:** 
    *   **Gandalf:** Exposed on Port `80` (mapped to internal container `3000`)
    *   **Toddler-Game:** Exposed on Port `8080` (mapped to internal container `3042`)

---

## 2. Docker Container Details
The application is containerized using the [Dockerfile](file:///Users/maria/antigravity/Toddler-Game/Dockerfile) located in the root of the project:
*   **Base Image:** `node:18-alpine`
*   **Exposed Port:** `3042`
*   **Entrypoint:** `node utilities/family-editor/server.js`

### Persistent Volume
To ensure that all custom family photos, uploaded voices, and AI-generated images are not lost when the Docker container is restarted or rebuilt, the `assets` folder is mounted as a persistent volume:
*   **Host Directory:** `/opt/toddler-game/assets`
*   **Container Directory:** `/app/assets`

---

## 3. Firewall Configuration
In Google Cloud Platform (GCP), a firewall rule `toddler-game-allow-http` has been configured to allow incoming HTTP traffic on port `8080`:
*   **Target Tag:** `gandalf-http` (applied to the `gandalf-app` VM)
*   **Allowed Protocols/Ports:** `tcp:8080`
*   **Source Range:** `0.0.0.0/0` (anywhere)

---

## 4. How to Deploy (Redeploy)
A custom bash script [deploy.sh](file:///Users/maria/antigravity/Toddler-Game/deploy.sh) is provided in the project root to automate the deployment process.

### Prerequisites
*   Google Cloud SDK (`gcloud`) installed locally.
*   Authenticated with the correct project (`gcloud config set project test-cmd-app`).

### Steps
1. Make sure you are in the `Toddler-Game` project directory.
2. Run the deployment script:
   ```bash
   ./deploy.sh
   ```

The script will automatically:
1. Verify the firewall rule exists for port `8080`.
2. Package the local project codebase into a `.tar.gz` archive (excluding `.git`, `node_modules`, etc.).
3. Upload the archive to the `gandalf-app` VM via `gcloud compute scp`.
4. Connect to the VM, extract the code, build the new Docker image, and recreate the `toddler-game` container with the persistent assets volume.

---

## 5. Maintenance Commands (via SSH)
You can connect to the VM directly to inspect the container:

### SSH into the VM
```bash
gcloud compute ssh gandalf-app --zone=us-central1-a
```

### View Toddler-Game Container Logs
```bash
sudo docker logs -f toddler-game
```

### Check Container Status
```bash
sudo docker ps --filter name=toddler-game
```

### Restart Container manually
```bash
sudo docker restart toddler-game
```
