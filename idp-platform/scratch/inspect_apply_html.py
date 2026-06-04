import re

with open("scratch/apply-now.html", "r", encoding="utf-8") as f:
    content = f.read()

print("File length:", len(content))

# Search for form, iframe, script tags
forms = re.findall(r'<form[^>]*>', content, re.IGNORECASE)
iframes = re.findall(r'<iframe[^>]*>', content, re.IGNORECASE)
scripts = re.findall(r'<script[^>]*src="([^"]+)"[^>]*>', content, re.IGNORECASE)
divs_with_ids = re.findall(r'<div[^>]*id="([^"]+)"[^>]*>', content, re.IGNORECASE)

print(f"Found {len(forms)} forms:")
for form in forms[:5]:
    print("  -", form)

print(f"Found {len(iframes)} iframes:")
for iframe in iframes[:5]:
    print("  -", iframe)

print(f"Found {len(scripts)} scripts:")
for script in scripts[:10]:
    print("  -", script)

print(f"Found {len(divs_with_ids)} divs with IDs:")
for d in divs_with_ids[:15]:
    print("  -", d)

# Look for 'apply' or form container keywords
print("\n--- Snippet check for container/widgets ---")
for kw in ['app', 'form', 'widget', 'license', 'wizard', 'pricing', 'step']:
    matches = list(re.finditer(kw, content, re.IGNORECASE))
    print(f"Keyword '{kw}' matches: {len(matches)}")
