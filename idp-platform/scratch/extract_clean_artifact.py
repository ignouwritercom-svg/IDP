with open("scratch/contact-us-extracted.html", "r", encoding="utf-8") as f:
    text = f.read()

start_tag = "<!DOCTYPE html>"
end_tag = "</html>"

start_idx = text.find(start_tag)
end_idx = text.find(end_tag)

if start_idx != -1 and end_idx != -1:
    # Slice the exact HTML content
    html_content = text[start_idx : end_idx + len(end_tag)]
    with open("scratch/clean-artifact.html", "w", encoding="utf-8") as out:
        out.write(html_content)
    print(f"Extracted HTML length: {len(html_content)} bytes")
else:
    print(f"Failed to find tags. start: {start_idx}, end: {end_idx}")
