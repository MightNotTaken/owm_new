#!/usr/bin/env python3
"""Upload the server directory to the remote machine while ignoring bulky folders."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import tarfile
import tempfile
import time


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Sync server/ to remote host.")
    parser.add_argument(
        "--dest",
        type=str,
        default="root@178.16.137.20:/home/ubuntu/OWM-Server",
        help="rsync destination (user@host:/path)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Show what would be uploaded without actually running rsync.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    print(f"Syncing server/ to {args.dest} (dry-run={args.dry_run})")
    remote_parts = args.dest.split(":", 1)
    if len(remote_parts) != 2:
        print("Destination must be in user@host:/path format.", file=sys.stderr)
        return 1
    remote_host, remote_path = remote_parts
    archive_path = None
    try:
        if not args.dry_run:
            archive_path = create_archive()
        remote_tmp = f"/tmp/owm-server-{int(time.time())}.tar.gz"
        scp_command = ["scp", archive_path or "server.tar.gz", f"{remote_host}:{remote_tmp}"]
        clean_command = f"rm -rf {remote_path}/*"
        extract_command = (
            f"mkdir -p {remote_path} && "
            f"tar -xzf {remote_tmp} -C {remote_path} --strip-components=1 && "
            f"rm {remote_tmp}"
        )

        if args.dry_run:
            print("DRY RUN:", " ".join(scp_command))
            print("DRY RUN:", "ssh", remote_host, clean_command)
            print("DRY RUN:", "ssh", remote_host, extract_command)
            return 0

        subprocess.run(scp_command, check=True)
        subprocess.run(["ssh", remote_host, clean_command], check=True)
        subprocess.run(["ssh", remote_host, extract_command], check=True)
    except FileNotFoundError as exc:
        print("Required command not found:", exc, file=sys.stderr)
        return 1
    except subprocess.CalledProcessError as exc:
        print("Command failed with exit code", exc.returncode, file=sys.stderr)
        return exc.returncode
    finally:
        if archive_path and os.path.exists(archive_path):
            os.remove(archive_path)

    print("Sync complete.")
    return 0


def create_archive() -> str:
    excludes = {"node_modules", "postman", "src", ".env"}
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".tar.gz")
    temp_file.close()
    with tarfile.open(temp_file.name, "w:gz") as tar:
        tar.add("server", arcname="server", filter=lambda info: filter_tar(info, excludes))
    return temp_file.name


def filter_tar(info: tarfile.TarInfo, excludes: set[str]) -> tarfile.TarInfo | None:
    rel_path = os.path.relpath(info.name, "server")
    if rel_path == ".":
        return info
    parts = rel_path.split(os.sep)
    if any(part in excludes for part in parts):
        return None
    return info


if __name__ == "__main__":
    raise SystemExit(main())

