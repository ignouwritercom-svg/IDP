with open(r"C:\Users\ASUS\.gemini\antigravity\brain\2078f9cb-c980-4715-89ef-f3dd6bc65f96\.system_generated\steps\13\content.md", "r", encoding="utf-8") as f:
    text = f.read()

# Let's search for the word "Contact Driving International" inside the text
idx = text.find("Contact Driving International")
if idx != -1:
    print(f"Found 'Contact Driving International' at index {idx}")
    print("Context around it:")
    print(text[idx-200:idx+300])
else:
    print("Could not find 'Contact Driving International'")
