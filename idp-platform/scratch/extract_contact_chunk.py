with open("scratch/clean-artifact-decoded.html", "r", encoding="utf-8") as f:
    text = f.read()

start_tag = "<!DOCTYPE html>"
end_tag = "</html>"

# Find all occurrences of DOCTYPE
start_indices = [m.start() for m in re.finditer(start_tag, text)] if "re" in globals() else []
if not start_indices:
    import re
    start_indices = [m.start() for m in re.finditer(start_tag, text)]

print(f"Found {len(start_indices)} doctype occurrences")

for i, start_idx in enumerate(start_indices):
    # Find the next </html> after this start_idx
    end_idx = text.find(end_tag, start_idx)
    if end_idx != -1:
        content = text[start_idx : end_idx + len(end_tag)]
        # Check if it contains elements from the contact page (like "qcard" or "successMsg")
        if "qcard" in content or "successMsg" in content:
            output_file = f"scratch/contact-page-extracted-clean.html"
            with open(output_file, "w", encoding="utf-8") as out:
                out.write(content)
            print(f"Extracted contact HTML chunk {i} ({len(content)} bytes) to {output_file}")
