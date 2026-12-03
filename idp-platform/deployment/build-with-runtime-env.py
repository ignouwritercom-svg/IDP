#!/usr/bin/env python3
"""Build IDP with its running process's application settings, without printing/saving secrets.

Run from the app checkout: python3 deployment/build-with-runtime-env.py
The Linux account must be allowed to read the IDP process environment (normally root).
The helper never stops, restarts, or reads settings from another project.
"""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

REQUIRED = (
    "DATABASE_URL", "STRIPE_SECRET_KEY", "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "CLERK_SECRET_KEY",
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
)
APP_PREFIXES = ("NEXT_PUBLIC_", "AWS_", "S3_", "SES_", "CLERK_", "STRIPE_", "RAZORPAY_", "RESEND_")
INTERNAL = {"NODE_ENV", "NEXT_PHASE"}


def application_keys(app):
    keys = set(REQUIRED) | {"DIRECT_URL", "NEXT_PUBLIC_APP_URL"}
    sources = list((app / "src").rglob("*.ts")) + list((app / "src").rglob("*.tsx"))
    sources += list((app / "prisma").glob("*.prisma"))
    sources += list(app.glob("next.config.*"))
    for source in sources:
        text = source.read_text(encoding="utf-8")
        keys.update(re.findall(r"process\.env\.([A-Z][A-Z0-9_]*)", text))
        keys.update(re.findall(r"env\([\"']([A-Z][A-Z0-9_]*)[\"']\)", text))
    return keys - INTERNAL


def decode_environment(raw):
    values = {}
    for item in raw.split(b"\0"):
        if b"=" in item:
            key, value = item.split(b"=", 1)
            values[os.fsdecode(key)] = os.fsdecode(value)
    return values


def runtime_candidates(app, proc=Path("/proc")):
    candidates = []
    if not proc.is_dir():
        return candidates
    for entry in proc.iterdir():
        if not entry.name.isdigit():
            continue
        try:
            if Path(os.readlink(entry / "cwd")).resolve() != app:
                continue
            command = (entry / "cmdline").read_bytes().replace(b"\0", b" ").decode(errors="replace")
            program = Path(command.split(" ", 1)[0]).name
            if not program.startswith(("node", "next-server", "npm", "pnpm")):
                continue
            if any(word in command for word in ("next build", "npm run build", "prisma generate")):
                continue
            values = decode_environment((entry / "environ").read_bytes())
            candidates.append((int(entry.name), values))
        except (OSError, ValueError):
            continue
    return sorted(candidates, key=lambda item: sum(bool(item[1].get(key)) for key in REQUIRED), reverse=True)


def make_build_environment(current, runtime, keys):
    def is_application_key(key):
        return key not in INTERNAL and (key in keys or key.startswith(APP_PREFIXES))

    # Do not accidentally combine IDP credentials with another project's shell settings.
    environment = {key: value for key, value in current.items() if not is_application_key(key)}
    environment.pop("NEXT_PHASE", None)
    environment.update({key: value for key, value in runtime.items() if is_application_key(key)})
    environment["NODE_ENV"] = "production"
    environment.setdefault("NEXT_PUBLIC_APP_URL", "https://drivinginternationalassociation.com")
    return environment


def main():
    app = Path(__file__).resolve().parents[1]
    candidates = runtime_candidates(app)
    if not candidates:
        print("STOP: No running IDP Node process was found in this app folder.")
        print("No build or restart was performed. IDP production settings must be supplied privately.")
        return 2
    pid, runtime = candidates[0]
    environment = make_build_environment(dict(os.environ), runtime, application_keys(app))
    print("IDP runtime process:", pid, flush=True)
    for key in REQUIRED:
        print(key + (": SET" if environment.get(key) else ": MISSING"), flush=True)
    if any(not environment.get(key) for key in REQUIRED):
        print("STOP: Required production settings were not available in the IDP process environment.")
        print("No build or restart was performed. Do not paste credentials into chat.")
        return 2
    npm = shutil.which("npm", path=environment.get("PATH"))
    if not npm:
        print("STOP: npm is not available in this terminal's PATH.")
        return 2
    print("Building with IDP settings in memory. No environment file is written.", flush=True)
    result = subprocess.run([npm, "run", "build"], cwd=app, env=environment, check=False)
    if result.returncode == 0:
        print("BUILD SUCCEEDED. Restart only the IDP service through aaPanel.", flush=True)
    else:
        print("BUILD FAILED. Do not restart the IDP service yet.", flush=True)
    return result.returncode


if __name__ == "__main__":
    sys.exit(main())
