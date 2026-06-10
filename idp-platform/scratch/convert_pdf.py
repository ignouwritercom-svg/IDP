import fitz  # PyMuPDF
import os

pdf_path = r"e:\IDP\idp-platform\test-booklet.pdf"
output_dir = r"e:\IDP\idp-platform\scratch\pdf_pages"

if not os.path.exists(output_dir):
    os.makedirs(output_dir)

doc = fitz.open(pdf_path)
print(f"Total pages: {len(doc)}")

for i, page in enumerate(doc):
    pix = page.get_pixmap(dpi=150)
    output_path = os.path.join(output_dir, f"page_{i+1}.png")
    pix.save(output_path)
    print(f"Saved page {i+1} to {output_path}")

print("Done!")
