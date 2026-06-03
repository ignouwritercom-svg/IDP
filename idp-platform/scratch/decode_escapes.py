import re
import codecs

with open("scratch/contact-us-extracted.html", "r", encoding="utf-8") as f:
    raw_content = f.read()

# Let's decode unicode escapes.
# We can do this by using a regex to find all \uXXXX and decoding them.
# Or we can do: bytes(raw_content, "utf-8").decode("unicode_escape")
# But python's unicode_escape might fail if there are unescaped backslashes.
# Let's do a safe decode.

def decode_match(match):
    return codecs.decode(match.group(0), 'unicode-escape')

decoded = re.sub(r'\\u[0-9a-fA-F]{4}', decode_match, raw_content)

# Also let's replace custom JS-escaped values like \" with " and \\ with \
decoded = decoded.replace('\\"', '"').replace('\\\\', '\\').replace('\\n', '\n').replace('\\t', '\t')

# Let's save this to clean-artifact.html
with open("scratch/clean-artifact-decoded.html", "w", encoding="utf-8") as out:
    out.write(decoded)

print("Decoded content saved to scratch/clean-artifact-decoded.html")
print(f"Decoded size: {len(decoded)} bytes")
