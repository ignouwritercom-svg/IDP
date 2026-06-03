with open("scratch/clean-artifact.html", "r", encoding="utf-8") as f:
    text = f.read()

print("FIRST 1000:")
print(text[:1000])
print("\nLAST 1000:")
print(text[-1000:])
