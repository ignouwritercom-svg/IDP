import urllib.request
import ssl

url = "https://drivinginternationalassociation.com/apply-now.php"
headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}

req = urllib.request.Request(url, headers=headers)
context = ssl._create_unverified_context()

try:
    print(f"Fetching {url}...")
    with urllib.request.urlopen(req, context=context) as response:
        html = response.read().decode('utf-8')
        with open("scratch/apply-now.html", "w", encoding="utf-8") as f:
            f.write(html)
        print("Success! Saved to scratch/apply-now.html")
except Exception as e:
    print("Error:", e)
