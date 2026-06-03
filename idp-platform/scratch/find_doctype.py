import re

with open(r"C:\Users\ASUS\.gemini\antigravity\brain\2078f9cb-c980-4715-89ef-f3dd6bc65f96\.system_generated\steps\13\content.md", "r", encoding="utf-8") as f:
    text = f.read()

# Let's search for matches of <!DOCTYPE html>
matches = [m.start() for m in re.finditer("<!DOCTYPE html>", text)]
print("Occurrences of '<!DOCTYPE html>':", len(matches))

matches_esc = [m.start() for m in re.finditer(r"\\u003c!DOCTYPE html\\u003e", text)]
print("Occurrences of '\\u003c!DOCTYPE html\\u003e':", len(matches_esc))

matches_esc_clean = [m.start() for m in re.finditer(r"\u003c!DOCTYPE html\u003e", text)]
print("Occurrences of '\u003c!DOCTYPE html\u003e':", len(matches_esc_clean))
