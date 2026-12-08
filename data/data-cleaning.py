import pandas as pd
import math
import re


crops = pd.read_csv("raw-data/WorldWheat.csv")
temp = pd.read_csv("raw-data/WorldTemp.csv")
pop = pd.read_csv("raw-data/WorldPop.csv")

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

merged["Crop Per Capita"] = (merged["Crop Amount"] / merged["Pop Amount"])*1000.0


crops_2022 = crops[crops["Year"] == 2022]
temp_2022 = temp[temp["Year"] == 2022]

temp_2022.to_csv("2022-Temp.csv", index=False)
crops_2022.to_csv("2022-Crop.csv", index=False)
merged.to_csv("merged.csv", index=False)