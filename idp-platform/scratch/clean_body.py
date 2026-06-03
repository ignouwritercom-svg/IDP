import re

with open("scratch/contact-us-extracted.html", "r", encoding="utf-8") as f:
    html = f.read()

# Let's extract the main container and the styles.
# The body elements start around <body> and end around </body>
body_match = re.search(r"<body[^>]*>(.*?)</body>", html, re.DOTALL)
if body_match:
    body_content = body_match.group(1)
    # Remove large script tags or next.js client bootstrap scripts
    body_content_clean = re.sub(r"<script.*?>.*?</script>", "", body_content, flags=re.DOTALL)
    
    with open("scratch/contact-us-body-clean.html", "w", encoding="utf-8") as out:
        out.write(body_content_clean)
    print("Cleaned body content saved to scratch/contact-us-body-clean.html")
else:
    print("No body tag found")
