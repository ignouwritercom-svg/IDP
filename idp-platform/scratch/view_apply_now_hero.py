with open("scratch/apply-now.html", "r", encoding="utf-8") as f:
    html = f.read()

out_content = []

idx = html.find("Your License")
if idx != -1:
    out_content.append("--- HERO REGION ---")
    out_content.append(html[max(0, idx-1000):idx+2500])

for div_id in ["p1", "p1-alt", "p2", "p2-alt"]:
    d_idx = html.find(f'id="{div_id}"')
    if d_idx != -1:
        out_content.append(f"\n--- DIV {div_id} ---")
        out_content.append(html[d_idx-100:d_idx+800])

with open("scratch/hero_inspect.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(out_content))

print("Saved output to scratch/hero_inspect.txt")
