with open("scratch/contact-us-extracted.html", "r", encoding="utf-8") as f:
    text = f.read()

idx = text.find("successMsg")
if idx != -1:
    context = text[idx-1000:idx+2500]
    with open("scratch/contact-context.txt", "w", encoding="utf-8") as out:
        out.write(context)
    print("Saved context to scratch/contact-context.txt")
else:
    print("successMsg not found")
