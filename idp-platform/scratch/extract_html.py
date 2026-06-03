import re

with open(r"C:\Users\ASUS\.gemini\antigravity\brain\2078f9cb-c980-4715-89ef-f3dd6bc65f96\.system_generated\steps\13\content.md", "r", encoding="utf-8") as f:
    text = f.read()

# Let's find "12:T" or similar prefix. Next.js server actions / RSC streams can look like:
# 12:T6b42,"<!DOCTYPE html>..."
# Let's search for <!DOCTYPE html> inside text.
# The text is:
# self.__next_f.push([1,"12:T6b42,<!DOCTYPE html>\n..."]) or similar.
# Let's find the start of <!DOCTYPE html> and end of </html>.

start_tag = "<!DOCTYPE html>"
end_tag = "</html>"

start_idx = text.find(start_tag)
if start_idx == -1:
    # Try finding unicode escaped one
    start_tag_esc = "\\u003c!DOCTYPE html\\u003e"
    start_idx = text.find(start_tag_esc)
    if start_idx != -1:
        # Let's find the end tag
        end_tag_esc = "\\u003c/html\\u003e"
        end_idx = text.find(end_tag_esc, start_idx)
        if end_idx != -1:
            html_content = text[start_idx:end_idx + len(end_tag_esc)]
            # Now let's decode unicode escapes
            html_content = html_content.encode('utf-8').decode('unicode_escape')
            with open("scratch/contact-us-extracted.html", "w", encoding="utf-8") as out:
                out.write(html_content)
            print("Extracted from escaped unicode text!")
else:
    end_idx = text.find(end_tag, start_idx)
    if end_idx != -1:
        html_content = text[start_idx:end_idx + len(end_tag)]
        with open("scratch/contact-us-extracted.html", "w", encoding="utf-8") as out:
            out.write(html_content)
        print("Extracted from raw HTML text!")
    else:
        print("Found start but not end tag")
