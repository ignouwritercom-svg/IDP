from html.parser import HTMLParser
import re

class ContentExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.result = []
        self.current_tag = None
        self.ignore_tags = {'script', 'style'}
        
    def handle_starttag(self, tag, attrs):
        self.current_tag = tag
        if tag in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            self.result.append(f"\n\n### {tag.upper()}: ")
        elif tag == 'p':
            self.result.append("\n\n")
        elif tag == 'li':
            self.result.append("\n- ")
            
    def handle_endtag(self, tag):
        if tag == self.current_tag:
            self.current_tag = None
            
    def handle_data(self, data):
        if self.current_tag in self.ignore_tags:
            return
        text = re.sub(r'\s+', ' ', data)
        if text.strip():
            self.result.append(text)

with open('scratch/legal-disclaimer.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Try to extract the main article or content
article_match = re.search(r'<article[^>]*>(.*?)</article>', html, re.DOTALL | re.IGNORECASE)
if article_match:
    html_content = article_match.group(1)
else:
    entry_match = re.search(r'class="[^"]*entry-content[^"]*"[^>]*>(.*?)</div>', html, re.DOTALL | re.IGNORECASE)
    if entry_match:
        html_content = entry_match.group(1)
    else:
        html_content = html

parser = ContentExtractor()
parser.feed(html_content)
content = "".join(parser.result)

# Write to text file
with open('scratch/disclaimer_text.txt', 'w', encoding='utf-8') as f:
    f.write(content)

print("Extraction completed successfully!")
