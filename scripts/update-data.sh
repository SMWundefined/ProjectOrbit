#!/usr/bin/env bash
# ProjectOrbit "update my resume" workflow — run from your LOCAL machine
# (macOS, Linux, or Git Bash/WSL on Windows) at the project root:
#   bash scripts/update-data.sh
#
# 1. Uploads your edited markdown data files to the private S3 bucket
# 2. On the EC2 instance: pulls the fresh data down, re-runs ingest.py and
#    restarts the retrieval sidecar — over SSH when the key at $SSH_KEY
#    exists, otherwise over AWS SSM (no key needed)
#
# Requires: the aws CLI signed in locally (`aws login`).

set -euo pipefail

DATA_BUCKET="projectorbit-data-633017683854"
AWS_REGION="us-east-1"
EC2_HOST="ubuntu@52.91.152.40"
INSTANCE_ID="i-001463bdfebe5dd30"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/projectorbit-key.pem}"
APP_DIR="/opt/projectorbit"
DATA_DIR="src/data"

FILES=(professional.md community.md personal.md)

echo "==> Uploading data files to s3://$DATA_BUCKET"
for f in "${FILES[@]}"; do
  if [ -f "$DATA_DIR/$f" ]; then
    aws s3 cp "$DATA_DIR/$f" "s3://$DATA_BUCKET/$f" --region "$AWS_REGION"
  else
    echo "    (skipping $f — not present locally)"
  fi
done

# Runs on the box. Everything as ubuntu, so the vector store stays owned by
# the user orbit-rag.service runs as (SSM itself runs commands as root).
REMOTE=$(cat <<REMOTE_EOF
set -euo pipefail
cd "$APP_DIR"
sudo -u ubuntu aws s3 sync "s3://$DATA_BUCKET" "$APP_DIR/$DATA_DIR" --region "$AWS_REGION" \\
  --exclude "*" --include "professional.md" --include "community.md" --include "personal.md"
sudo -u ubuntu "$APP_DIR/.venv/bin/python" scripts/ingest.py
sudo systemctl restart orbit-rag.service
# the sidecar loads its embedding model on start: wait for it, don't guess
for i in \$(seq 1 40); do
  if curl -sf http://127.0.0.1:8001/health; then echo; exit 0; fi
  sleep 2
done
echo "retrieval sidecar did not come back healthy" >&2
exit 1
REMOTE_EOF
)

echo "==> Refreshing data + vector store on EC2"
if [ -f "$SSH_KEY" ]; then
  ssh -i "$SSH_KEY" -o StrictHostKeyChecking=accept-new "$EC2_HOST" bash -s <<<"$REMOTE"
else
  echo "    (no SSH key at $SSH_KEY — using AWS SSM)"
  params=$(python3 -c '
import json, sys
script = "bash <<'"'"'ORBIT_EOF'"'"'\n" + sys.argv[1] + "\nORBIT_EOF\n"
print(json.dumps({"commands": [script], "executionTimeout": ["900"]}))
' "$REMOTE")
  cid=$(aws ssm send-command --region "$AWS_REGION" --instance-ids "$INSTANCE_ID" \
    --document-name AWS-RunShellScript --parameters "$params" \
    --query Command.CommandId --output text)
  while :; do
    st=$(aws ssm get-command-invocation --region "$AWS_REGION" --command-id "$cid" \
      --instance-id "$INSTANCE_ID" --query Status --output text 2>/dev/null || echo Pending)
    case "$st" in Pending | InProgress | Delayed) sleep 3 ;; *) break ;; esac
  done
  aws ssm get-command-invocation --region "$AWS_REGION" --command-id "$cid" \
    --instance-id "$INSTANCE_ID" --query '[StandardOutputContent,StandardErrorContent]' --output text
  [ "$st" = "Success" ] || { echo "==> EC2 refresh failed ($st)" >&2; exit 1; }
fi

echo "==> Done. New data is live."
