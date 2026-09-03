import openpyxl
import json
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

DB_COUNTRY_NAMES = [
    "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia",
    "Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium",
    "Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei Darussalam","Bulgaria",
    "Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Canada","Central African Republic","Chad",
    "Chile","China","Colombia","Comoros","Congo","Costa Rica","Cote d'Ivoire","Croatia","Cuba","Cyprus",
    "Czech Republic","Democratic Republic of the Congo","Denmark","Djibouti","Dominican Republic","Ecuador",
    "Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland",
    "France","Gabon","Georgia","Germany","Ghana","Greece","Guatemala","Guinea","Guinea-Bissau","Guyana",
    "Haiti","Holy See","Honduras","Hong Kong","Hungary","Iceland","India","Indonesia","Iran","Iraq",
    "Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait",
    "Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania",
    "Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritius",
    "Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar",
    "Namibia","Nauru","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea",
    "North Macedonia","Norway","Oman","Pakistan","Palau","Panama","Papua New Guinea","Paraguay","Peru",
    "Philippines","Poland","Portugal","Qatar","Republic of Korea","Romania","Russia","Rwanda","Samoa",
    "San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone",
    "Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan",
    "Spain","Sri Lanka","State of Palestine","Sudan","Sweden","Switzerland","Syria","Taiwan","Tajikistan",
    "Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey",
    "Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States of America",
    "Uruguay","USA","Uzbekistan","Vanuatu","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"
]

NORMALIZATION_MAP = {
    'usa': 'united states',
    'united states of america': 'united states',
    'uk': 'united kingdom',
    'great britain': 'united kingdom',
    'uae': 'united arab emirates',
    'dr congo': 'democratic republic of the congo',
    'drc': 'democratic republic of the congo',
    'congo, democratic republic of the': 'democratic republic of the congo',
    'congo republic': 'republic of the congo',
    'congo': 'republic of the congo',
    'czechia': 'czech republic',
    'czech rep': 'czech republic',
    'south korea': 'korea, south',
    'republic of korea': 'korea, south',
    'north korea': 'korea, north',
    'swaziland': 'eswatini',
    'cape verde': 'cabo verde',
    'east timor': 'timor-leste',
    'ivory coast': "côte d'ivoire",
    "cote d'ivoire": "côte d'ivoire",
    'burma': 'myanmar',
    'st.': 'saint',
    'papua ng': 'papua new guinea',
    'brunei darussalam': 'brunei',
    'bosnia & herzegovina': 'bosnia and herzegovina',
    'palestine': 'state of palestine',
    'state of palestine': 'state of palestine',
}

def normalize(name):
    if not name: return ""
    clean = str(name).strip().lower()
    clean = re.sub(r'\s+', ' ', clean)
    if clean in NORMALIZATION_MAP:
        return NORMALIZATION_MAP[clean]
    return clean

# Read Excel
excel_file = r'C:\Users\ASUS\Downloads\DIA Master AllPages 575 (1).xlsx'
wb = openpyxl.load_workbook(excel_file, data_only=True)
sheet = wb['DIA Master 575 Pages']

excel_countries = {}
for row in sheet.iter_rows(min_row=2, values_only=True):
    if not row or not any(row): continue
    page_type = str(row[0]).strip() if row[0] else ''
    region = str(row[1]).strip() if row[1] else ''
    c_raw = str(row[2]).strip() if row[2] else ''
    city = str(row[3]).strip() if row[3] else ''
    slug = str(row[4]).strip() if row[4] else ''
    
    if c_raw:
        norm = normalize(c_raw)
        if norm not in excel_countries:
            excel_countries[norm] = {
                'raw_name': c_raw,
                'region': region,
                'pages': []
            }
        excel_countries[norm]['pages'].append({'type': page_type, 'city': city, 'slug': slug})

# Read country-requirements.json
with open('scratch/country-requirements.json', 'r', encoding='utf-8') as f:
    json_reqs = json.load(f)
json_reqs_norm = {normalize(k): k for k in json_reqs.keys()}

# Read SearchableCountrySelect.tsx
with open('src/components/application/SearchableCountrySelect.tsx', 'r', encoding='utf-8') as f:
    content = f.read()
    select_matches = re.findall(r'name:\s*"([^"]+)"', content)
select_norm = {normalize(k): k for k in select_matches}

db_norm = {normalize(k): k for k in DB_COUNTRY_NAMES}

print("=== ANALYSIS OF EXCEL COUNTRIES vs OUR SITE ===")
print(f"Total Unique Countries in Excel: {len(excel_countries)}")

missing_from_db = []
missing_from_json_reqs = []
missing_from_select = []

for norm, data in sorted(excel_countries.items(), key=lambda x: x[1]['raw_name']):
    raw = data['raw_name']
    in_db = norm in db_norm
    in_json = norm in json_reqs_norm
    in_select = norm in select_norm
    
    if not in_db:
        missing_from_db.append(data)
    if not in_json:
        missing_from_json_reqs.append(raw)
    if not in_select:
        missing_from_select.append(raw)

print(f"\n1. Countries in Excel but NOT in Site Database (`prisma.country`): {len(missing_from_db)}")
for item in missing_from_db:
    raw = item['raw_name']
    region = item['region']
    pages = item['pages']
    page_summary = ", ".join([f"{p['type']}: {p['city'] or p['slug']}" for p in pages])
    print(f"   • {raw} (Region: {region}) | {len(pages)} pages: [{page_summary}]")

print(f"\n2. Countries in Excel but NOT in `scratch/country-requirements.json`: {len(missing_from_json_reqs)}")
print(f"   {', '.join(missing_from_json_reqs)}")

print(f"\n3. Countries in Excel but NOT in `SearchableCountrySelect.tsx`: {len(missing_from_select)}")
print(f"   {', '.join(missing_from_select)}")
