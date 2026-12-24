import pandas as pd
import math
import re

old_codes = pd.read_csv("raw-data/CountryCodes.csv")
codes = pd.read_csv("raw-data/CountryCodesSimple.csv")

merged = pd.merge(
    codes,
    old_codes[["ISO3166-1-Alpha-3", "ISO3166-1-Alpha-2"]],
    on=["ISO3166-1-Alpha-3"],
    how="left"
)
merged.to_csv("raw-data/CountryCodesSimple.csv", index=False)