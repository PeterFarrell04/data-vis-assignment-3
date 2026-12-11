import pandas as pd
import math
import re


crops = pd.read_csv("raw-data/WorldWheat.csv")
temp = pd.read_csv("raw-data/WorldTemp.csv")
pop = pd.read_csv("raw-data/WorldPop.csv")
cont = pd.read_csv("raw-data/WorldContinent.csv")

#might not include standard dev
temp = temp[temp["Element"] == "Temperature change"]

merged = pd.merge(
    crops[["Area", "Year", "Value", "Item"]].rename(columns={"Value": "Crop Amount", "Item": "Crop Type"}),
    temp[["Area", "Year", "Value", "Element"]].rename(columns={"Value": "Temp Val", "Element" : "Temp Type"}),
    on=["Area", "Year"],
    how="left"
)

merged = pd.merge(
    merged,
    pop[["Area", "Year", "Value"]].rename(columns={"Value": "Pop Amount"}),
    on=["Area", "Year"],
    how="left"
)

l = set()

for i in merged.index:
    area_val = merged.loc[i, "Area"]
    if pd.isna(area_val):
        continue

    mask = cont["Area"].str.contains(str(area_val), case=False, na=False, regex=False)
    matches = cont.loc[mask, "Continent"]

    if not matches.empty:
        merged.loc[i, "Continent"] = matches.iloc[0]
    else:
        l.add(area_val)

for s in l:
    print(s)

merged["Crop Per Capita"] = (merged["Crop Amount"] / merged["Pop Amount"])*1000.0


crops_2022 = crops[crops["Year"] == 2022]
temp_2022 = temp[temp["Year"] == 2022]

print("Merged file of size: " + str(merged.size))
merged.to_csv("merged.csv", index=False)