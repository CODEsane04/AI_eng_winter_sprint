# AI Engineering Portfolio & Curriculum Hub — Render / Local Docker Container
#
# Build context MUST be the repository root (so system_design_knowledge.md
# is copied directly from the single source of truth).
#
# Render Configuration:
#   - Runtime:         Docker
#   - Dockerfile Path: tracker/Dockerfile
#   - Build Context:   . (repository root)
#   - Port:            80 (auto-detected by Render)
#
# Local Usage (run from repo root):
#   docker build -f tracker/Dockerfile -t ai-tracker .
#   docker run -p 8080:80 ai-tracker
#   # Then open http://localhost:8080

FROM nginx:alpine

# Custom Nginx config with cache-busting for Markdown knowledge files
COPY tracker/nginx.conf /etc/nginx/conf.d/default.conf

# Static tracker assets
COPY tracker/index.html /usr/share/nginx/html/index.html
COPY tracker/styles.css /usr/share/nginx/html/styles.css
COPY tracker/app.js /usr/share/nginx/html/app.js
COPY tracker/data.js /usr/share/nginx/html/data.js
COPY tracker/supabase-client.js /usr/share/nginx/html/supabase-client.js
COPY tracker/assets /usr/share/nginx/html/assets

# Single source of truth for Project 01 system design notes
# (When future per-project knowledge/*.md files are added, copy them here too.)
COPY system_design_knowledge.md /usr/share/nginx/html/system_design_knowledge.md

EXPOSE 80
