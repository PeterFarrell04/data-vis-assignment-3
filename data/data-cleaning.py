import pandas as pd
import math
import re

crops_prod = pd.read_csv("raw-data/WheatProd.csv")
crops_yield = pd.read_csv("raw-data/WheatYield.csv")

potatos_prod = pd.read_csv("raw-data/PotatosProd.csv")
potatos_yield = pd.read_csv("raw-data/PotatosYield.csv")

rice_prod = pd.read_csv("raw-data/RiceProd.csv")
rice_yield = pd.read_csv("raw-data/RiceYield.csv")

maize_prod = pd.read_csv("raw-data/MaizeProd.csv")
maize_yield = pd.read_csv("raw-data/MaizeYield.csv")

temp = pd.read_csv("raw-data/WorldTemp.csv")
pop = pd.read_csv("raw-data/WorldPop.csv")
cont = pd.read_csv("raw-data/WorldContinent.csv")
codes = pd.read_csv("raw-data/CountryCodesSimple.csv")
rain = pd.read_csv("raw-data/Rain.csv")

#might not include standard dev
temp = temp[temp["Element"] == "Temperature change"]

merged = pd.merge(
    crops_yield[["Area", "Year", "Value"]].rename(columns={"Value": "Wheat Yield"}),
    temp[["Area", "Year", "Value", "Element"]].rename(columns={"Value": "Temp Val", "Element" : "Temp Type"}),
    on=["Area", "Year"],
    how="right"
)

merged = pd.merge(
    merged,
    crops_prod[["Area","Year","Value"]].rename(columns={"Value": "Wheat Prod"}),
    on=["Area", "Year"],
    how="left"
)

merged = pd.merge(
    merged,
    potatos_prod[["Area","Year","Value"]].rename(columns={"Value": "Potato Prod"}),
    on=["Area", "Year"],
    how="left"
)
merged = pd.merge(
    merged,
    potatos_yield[["Area","Year","Value"]].rename(columns={"Value": "Potato Yield"}),
    on=["Area", "Year"],
    how="left"
)

merged = pd.merge(
    merged,
    rice_prod[["Area","Year","Value"]].rename(columns={"Value": "Rice Prod"}),
    on=["Area", "Year"],
    how="left"
)
merged = pd.merge(
    merged,
    rice_yield[["Area","Year","Value"]].rename(columns={"Value": "Rice Yield"}),
    on=["Area", "Year"],
    how="left"
)

merged = pd.merge(
    merged,
    maize_prod[["Area","Year","Value"]].rename(columns={"Value": "Maize Prod"}),
    on=["Area", "Year"],
    how="left"
)
merged = pd.merge(
    merged,
    maize_yield[["Area","Year","Value"]].rename(columns={"Value": "Maize Yield"}),
    on=["Area", "Year"],
    how="left"
)

merged = pd.merge(
    merged,
    pop[["Area", "Year", "Value"]].rename(columns={"Value": "Pop Amount"}),
    on=["Area", "Year"],
    how="left"
)


rain = rain[rain["Variable"] == "National Rainfall Index (NRI)"]
merged = pd.merge(
    merged,
    rain[["Area", "Year", "Value"]].rename(columns={"Value": "NRI"}),
    on=["Area", "Year"],
    how="left"
)

for i in merged.index:
    area_val = merged.loc[i, "Area"]
    if pd.isna(area_val):
        continue

    mask = cont["Area"].str.contains(str(area_val), case=False, na=False, regex=False)
    matches = cont.loc[mask, "Continent"]

    if not matches.empty:
        merged.loc[i, "Continent"] = matches.iloc[0]

l = set()
for i in merged.index: 
    area_val = merged.loc[i, "Area"]
    if pd.isna(area_val):
        continue
    target = str(area_val).strip().casefold()
    mask = codes["CLDR display name"].fillna("").str.strip().str.casefold() == target
    matches = codes.loc[mask, "ISO3166-1-Alpha-3"]
    matches2 = codes.loc[mask, "ISO3166-1-Alpha-2"]
    if not matches.empty:
        merged.loc[i, "Code"] = matches.iloc[0]
        merged.loc[i, "ISO2"] = matches2.iloc[0]
    else:
        l.add(area_val)
for s in l: 
    print(s)
print(len(l))

merged["Wheat Per Capita"] = (merged["Wheat Prod"] / merged["Pop Amount"])
merged["Potato Per Capita"] = (merged["Potato Prod"] / merged["Pop Amount"])
merged["Rice Per Capita"] = (merged["Rice Prod"] / merged["Pop Amount"])
merged["Maize Per Capita"] = (merged["Maize Prod"] / merged["Pop Amount"])

merged = merged[merged["Area"] != "China, mainland"]

crops_yield_2022 = crops_yield[crops_yield["Year"] == 2022]
temp_2022 = temp[temp["Year"] == 2022]

print("Merged file of size: " + str(merged.size))
merged.to_csv("merged.csv", index=False)