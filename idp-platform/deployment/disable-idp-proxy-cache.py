#!/usr/bin/env python3
"""Disable inherited Nginx caching only for the IDP Next.js proxy."""
import json
import os
import re
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

CONFIG = Path('/www/server/panel/vhost/nginx/proxy/www.drivinginternationalassociation.com/d0dbe915091d400bd8ee7f27f0791303_www.drivinginternationalassociation.com.conf')
NGINX = Path('/www/server/nginx/sbin/nginx')


def render_config(source):
    if len(re.findall(r'^\s*location\s', source, re.M)) != 1:
        raise ValueError('Expected exactly the reviewed IDP location block.')
    upstream = re.compile(r'^(\s*)proxy_pass\s+http://127\.0\.0\.1:3002\s*;', re.M)
    if len(upstream.findall(source)) != 1 or len(re.findall(r'^\s*proxy_pass\s', source, re.M)) != 1:
        raise ValueError('Expected only the IDP upstream on port 3002.')
    desired = {'proxy_cache': 'off', 'proxy_no_cache': '1', 'proxy_cache_bypass': '1'}
    if all(re.search(r'^\s*' + key + r'\s+' + value + r'\s*;\s*$', source, re.M) for key, value in desired.items()):
        return source
    updated = re.sub(r'^[ \t]*(?:proxy_cache|proxy_no_cache|proxy_cache_bypass)\s+[^;]+;[^\S\n]*\n?', '', source, flags=re.M)
    match = upstream.search(updated)
    indent = match.group(1).split('\n')[-1]
    directives = '\n' + indent + '# Next.js owns page revalidation; do not inherit the global proxy cache.\n'
    directives += '\n'.join(indent + key + ' ' + value + ';' for key, value in desired.items())
    return updated[:match.end()] + directives + updated[match.end():]


def apply_fix(config=CONFIG, nginx=NGINX, runner=subprocess.run):
    original = config.read_text(encoding='utf-8')
    updated = render_config(original)
    if updated == original:
        return {'changed': False, 'message': 'IDP proxy cache is already disabled.'}

    def run(*args):
        return runner([str(nginx), *args], capture_output=True, text=True, check=False)

    baseline = run('-t')
    if baseline.returncode:
        raise RuntimeError('Existing Nginx configuration fails validation; no files changed.\n' + baseline.stderr)
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    backup = config.with_name(config.name + '.before-idp-cache-' + stamp)
    shutil.copy2(config, backup)
    config.write_text(updated, encoding='utf-8')
    validation = run('-t')
    if validation.returncode:
        config.write_text(original, encoding='utf-8')
        raise RuntimeError('New configuration failed validation; original file restored and Nginx was not reloaded.\n' + validation.stderr)
    reload_result = run('-s', 'reload')
    if reload_result.returncode:
        config.write_text(original, encoding='utf-8')
        restored = run('-t')
        if restored.returncode == 0:
            run('-s', 'reload')
        raise RuntimeError('Reload failed; original configuration file restored.\n' + reload_result.stderr)
    return {'changed': True, 'backup': str(backup), 'nginxReloaded': True, 'message': 'Inherited proxy cache disabled for IDP; Next.js page caching remains enabled.'}


if __name__ == '__main__':
    if os.name != 'posix' or os.geteuid() != 0:
        raise SystemExit('Run this script as root on the IDP VPS.')
    if not CONFIG.is_file() or not NGINX.is_file():
        raise SystemExit('Expected aaPanel IDP configuration or Nginx binary was not found; no changes made.')
    try:
        print(json.dumps(apply_fix(), indent=2))
    except (OSError, ValueError, RuntimeError) as error:
        raise SystemExit(str(error))
