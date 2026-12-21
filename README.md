# Linux Fundamentals Project — Containerized Portfolio on Hardened AWS EC2

**Student:** Areeba Norain  
**Roll Number:** 70181893  
**Department:** Department of Intelligent Systems, University of Lahore  
**Live Website:** http://16.178.157.32  
**Repository:** https://github.com/Areeba-Norain/linux-fundamentals-project-70181893  

## Overview
This project deploys a personal engineering portfolio inside a lightweight `nginx:alpine` Docker container on an AWS EC2 Ubuntu LTS (`t3.micro`) server. Deployment, uptime monitoring, and backups are automated using Bash scripts and `cron`, and the host is secured with an eight-control Linux hardening baseline.

## Repository Structure
- `site/` — Static portfolio (`index.html`, `projects.html`, `about.html`, `contact.html`), CSS, interactive JS demos, SVG logo, and `/health.txt`
- `Dockerfile` & `.dockerignore` — Builds the `portfolio:1.0` image on top of `nginx:alpine`
- `scripts/deploy.sh` — Rebuilds the Docker image, replaces the running container, and verifies HTTP 200 via `healthcheck.sh`
- `scripts/healthcheck.sh` — Checks `http://localhost/health.txt` and returns exit code `0` (healthy) or `1` (failure)
- `scripts/backup.sh` — Archives `site/` into timestamped `.tar.gz` backups inside `~/backups/`
- `evidence/` — Verification screenshots covering EC2 setup, Docker deployment, script tests, cron jobs, and all 8 hardening controls

## Quick Deployment & Verification
```bash
git clone https://github.com/Areeba-Norain/linux-fundamentals-project-70181893.git
cd linux-fundamentals-project-70181893
chmod 750 scripts/*.sh
./scripts/deploy.sh
./scripts/healthcheck.sh
./scripts/backup.sh
```

## Automated Cron Schedule
- **Every 5 minutes:** `*/5 * * * * /home/ubuntu/linux-fundamentals-project-70181893/scripts/healthcheck.sh >> /home/ubuntu/logs/cron_healthcheck.log 2>&1`
- **Daily at 02:00 UTC:** `0 2 * * * /home/ubuntu/linux-fundamentals-project-70181893/scripts/backup.sh >> /home/ubuntu/logs/cron_backup.log 2>&1`

## Server Hardening Summary (8 Controls)
1. **System Updates & Auto-Patching:** Applied all OS updates and verified `unattended-upgrades` enabled in `/etc/apt/apt.conf.d/20auto-upgrades`.
2. **SSH Hardening:** Enforced `PermitRootLogin no` and `PasswordAuthentication no` in `/etc/ssh/sshd_config.d/00-hardening.conf` (key-based login only).
3. **Host Firewall (UFW):** Default `deny incoming` / `allow outgoing`, allowing only TCP ports `22` (SSH) and `80` (HTTP) alongside AWS Security Group rules.
4. **Intrusion Prevention (Fail2Ban):** Enabled `sshd` jail with `systemd` backend (`maxretry = 5`, `findtime = 10m`, `bantime = 1h`).
5. **Service Minimization:** Disabled unnecessary background services (`ModemManager.service` and `udisks2.service`) with before/after `systemctl` verification.
6. **Kernel & Network Hardening (`sysctl`):** Configured `/etc/sysctl.d/99-hardening.conf` for SYN cookies, reverse-path filtering, disabled ICMP/source redirects, martian logging, and restricted `dmesg`/kernel pointers.
7. **Least-Privilege Permissions:** Locked `~/.ssh` and `~/backups` to `700`, `authorized_keys` to `600`, `~/logs` and `scripts/*.sh` to `750`, and verified `/etc/shadow` (`640 root:shadow`).
8. **Log Rotation & Port Audit:** Added `/etc/logrotate.d/portfolio-logs` (weekly rotation, 4 compressed archives) and confirmed via `ss -tulpn` that only ports `22` and `80` listen publicly.
