import re

with open("scratch/apply-now.html", "r", encoding="utf-8") as f:
    content = f.read()

links = re.findall(r'<a[^>]*href="([^"]+)"[^>]*>', content, re.IGNORECASE)
buttons = re.findall(r'<button[^>]*>[^<]*</button>', content, re.IGNORECASE)

print(f"Found {len(links)} links:")
for link in set(links):
    print("  -", link)

print(f"Found {len(buttons)} buttons:")
for btn in buttons:
    print("  -", btn)
