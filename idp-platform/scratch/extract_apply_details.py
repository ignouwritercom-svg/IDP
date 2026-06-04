from html.parser import HTMLParser
import re

class ApplyParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_body = False
        self.text_content = []
        self.forms = []
        self.current_form = None
        self.current_label = None
        self.inputs = []
        self.tags_stack = []

    def handle_starttag(self, tag, attrs):
        self.tags_stack.append(tag)
        attrs_dict = dict(attrs)
        
        if tag == "body":
            self.in_body = True
        
        if tag == "form":
            self.current_form = attrs_dict
            self.inputs = []
            
        if tag == "input" or tag == "select" or tag == "textarea":
            input_info = {
                "tag": tag,
                "type": attrs_dict.get("type", "text"),
                "name": attrs_dict.get("name", ""),
                "id": attrs_dict.get("id", ""),
                "placeholder": attrs_dict.get("placeholder", ""),
                "required": "required" in attrs_dict,
                "label": self.current_label or ""
            }
            self.inputs.append(input_info)
            self.current_label = None
            
    def handle_endtag(self, tag):
        if self.tags_stack:
            self.tags_stack.pop()
        if tag == "form" and self.current_form:
            self.current_form["inputs"] = self.inputs
            self.forms.append(self.current_form)
            self.current_form = None
            
    def handle_data(self, data):
        data_clean = data.strip()
        if not data_clean:
            return
            
        if self.tags_stack:
            parent = self.tags_stack[-1]
            if parent in ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "div", "button", "label"]:
                if parent == "label":
                    self.current_label = data_clean
                self.text_content.append(f"{parent.upper()}: {data_clean}")

parser = ApplyParser()
with open("scratch/apply-now.html", "r", encoding="utf-8") as f:
    parser.feed(f.read())

with open("scratch/apply_extracted.txt", "w", encoding="utf-8") as out:
    out.write("=== FORMS ===\n")
    for idx, form in enumerate(parser.forms):
        out.write(f"\nForm {idx+1}: {form.get('action', '')} ({form.get('method', '')})\n")
        for inp in form.get("inputs", []):
            out.write(f"  - Tag: {inp['tag']}, Type: {inp['type']}, Name: {inp['name']}, ID: {inp['id']}, Label: {inp['label']}, Placeholder: {inp['placeholder']}, Required: {inp['required']}\n")
            
    out.write("\n=== TEXT CONTENT ===\n")
    for line in parser.text_content:
        out.write(line + "\n")

print("Saved extracted data to scratch/apply_extracted.txt")
