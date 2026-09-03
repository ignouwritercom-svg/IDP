import openpyxl
import json
import sys
import os
import re

sys.stdout.reconfigure(encoding='utf-8')

# Name normalization map for comparison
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
    'korea, republic of': 'korea, south',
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
}

def normalize_name(name):
    if not name: return ""
    clean = name.strip().lower()
    clean = re.sub(r'\s+', ' ', clean)
    if clean in NORMALIZATION_MAP:
        return NORMALIZATION_MAP[clean]
    return clean

# 1. Read Excel file
excel_file = r'C:\Users\ASUS\Downloads\DIA Master AllPages 575 (1).xlsx'
wb = openpyxl.load_workbook(excel_file, data_only=True)
sheet = wb['DIA Master 575 Pages']

excel_countries = {} # norm_name -> raw_name
for row in sheet.iter_rows(min_row=2, values_only=True):
    if not row or not any(row): continue
    c_raw = str(row[2]).strip() if row[2] else ''
    if c_raw:
        norm = normalize_name(c_raw)
        if norm not in excel_countries:
            excel_countries[norm] = c_raw

print(f"Total Unique Countries in Excel: {len(excel_countries)}")

# 2. Read scratch/country-requirements.json
with open('scratch/country-requirements.json', 'r', encoding='utf-8') as f:
    json_data = json.load(f)

json_countries = {}
for c_raw in json_data.keys():
    norm = normalize_name(c_raw)
    json_countries[norm] = c_raw

print(f"Total Unique Countries in country-requirements.json: {len(json_countries)}")

# 3. Read SearchableCountrySelect.tsx
select_countries = {}
try:
    with open('src/components/application/SearchableCountrySelect.tsx', 'r', encoding='utf-8') as f:
        content = f.read()
        matches = re.findall(r'name:\s*"([^"]+)"', content)
        for c_raw in matches:
            norm = normalize_name(c_raw)
            select_countries[norm] = c_raw
    print(f"Total Unique Countries in SearchableCountrySelect.tsx: {len(select_countries)}")
except Exception as e:
    print(f"Error reading SearchableCountrySelect.tsx: {e}")

# Compare Excel vs country-requirements.json
in_excel_not_in_json = []
for norm, raw in excel_countries.items():
    if norm not in json_countries:
        in_excel_not_in_json.append(raw)

print(f"\nCountries in Excel but NOT in country-requirements.json ({len(in_excel_not_in_json)}):")
for c in sorted(in_excel_not_in_json):
    print(f" - {c}")

# Compare Excel vs SearchableCountrySelect.tsx
in_excel_not_in_select = []
for norm, raw in excel_countries.items():
    if norm not in select_countries:
        in_excel_not_in_select.append(raw)

print(f"\nCountries in Excel but NOT in SearchableCountrySelect ({len(in_excel_not_in_select)}):")
for c in sorted(in_excel_not_in_select):
    print(f" - {c}")

