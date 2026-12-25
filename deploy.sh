#!/usr/bin/env bash
#
# Deploy Toddler-Game to the existing Gandalf Google Compute Engine VM
#
set -euo pipefail

VM_NAME="gandalf-app"
ZONE="us-central1-a"
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_PORT="8080"

echo "═══════════════════════════════════════════"
echo "  Toddler Game — Deploy to Shared VM"
echo "═══════════════════════════════════════════"
echo ""

# Verify prerequisites
if ! command -v gcloud &>/dev/null; then
    echo "❌ gcloud CLI not found. Install: brew install google-cloud-sdk"
    exit 1
fi

PROJECT=$(gcloud config get-value project 2>/dev/null)
if [ -z "$PROJECT" ] || [ "$PROJECT" = "(unset)" ]; then
    echo "❌ No GCP project set. Run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi
echo "✅ Project: $PROJECT"

# Check if VM exists
if ! gcloud compute instances describe "$VM_NAME" --zone="$ZONE" &>/dev/null; then
    echo "❌ VM '$VM_NAME' does not exist in zone '$ZONE'. Please make sure Gandalf is deployed first."
    exit 1
fi

# Open port 8080
if ! gcloud compute firewall-rules describe toddler-game-allow-http &>/dev/null 2>&1; then
    echo "🔥 Creating firewall rule for port $APP_PORT..."
    gcloud compute firewall-rules create toddler-game-allow-http \
        --direction=INGRESS \
        --priority=1000 \
        --network=default \
        --action=ALLOW \
        --rules=tcp:8080 \
        --target-tags=gandalf-http \
        --source-ranges=0.0.0.0/0
fi

# Upload project. The family's photos and voices (assets/family) and the recorded words
# (my-voice) go along on purpose: this copy is the family's own. They are never in git.
# The child's name (my-voice/name.txt) stays at home: there it is only heard in the recordings.
echo "📦 Uploading project to VM..."
TMPTAR="/tmp/toddler-game.tar.gz"
tar -czf "$TMPTAR" \
    --exclude='.git' \
    --exclude='node_modules' \
    --exclude='.DS_Store' \
    --exclude='.gemini' \
    --exclude='secrets.local.js' \
    --exclude='photos' \
    --exclude='tmp' \
    --exclude='name.txt' \
    --exclude='asset-originals' \
    -C "$PROJECT_DIR" .

gcloud compute scp "$TMPTAR" "$VM_NAME:/tmp/toddler-game.tar.gz" --zone="$ZONE"
rm -f "$TMPTAR"

# Build and run on VM
echo "🐳 Building and starting on VM..."
gcloud compute ssh "$VM_NAME" --zone="$ZONE" --command='
set -e

# Setup project directory
sudo mkdir -p /opt/toddler-game/assets
sudo rm -rf /opt/toddler-game/my-voice # words deleted on the recording page must not stay here
sudo tar -xzf /tmp/toddler-game.tar.gz -C /opt/toddler-game
rm -f /tmp/toddler-game.tar.gz

cd /opt/toddler-game

# Never keep the editor'"'"'s local key or personal source photos on the server
# (tar extract does not delete files already present from a prior deploy)
sudo rm -f /opt/toddler-game/utilities/family-editor/secrets.local.js
sudo rm -rf /opt/toddler-game/photos

# Build Docker image
sudo docker build -t toddler-game .

# Stop old container if running
sudo docker rm -f toddler-game 2>/dev/null || true

# Run with persistent data volume
sudo docker run -d \
    --name toddler-game \
    --restart=always \
    -p 8080:3042 \
    -e ENABLE_EDITOR=0 \
    -v /opt/toddler-game/assets:/app/assets \
    toddler-game

echo ""
echo "✅ Container running!"
sudo docker ps --filter name=toddler-game
echo ""
sleep 3
'

# Get external IP
EXTERNAL_IP=$(gcloud compute instances describe "$VM_NAME" \
    --zone="$ZONE" \
    --format='get(networkInterfaces[0].accessConfigs[0].natIP)' 2>/dev/null)

echo ""
echo "═══════════════════════════════════════════"
echo "  ✅ Deployment complete!"
echo "═══════════════════════════════════════════"
echo ""
echo "  🌐 Game URL: http://${EXTERNAL_IP}:${APP_PORT}/toddler-game"
echo "  🌐 Editor URL: http://${EXTERNAL_IP}:${APP_PORT}/"
echo ""
