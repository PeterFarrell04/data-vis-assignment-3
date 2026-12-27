export const animationSpeed = 500
export const crops = {
  WHEAT : "Wheat",
  POTATO : "Potato",
  RICE : "Rice",
  MAIZE : "Maize"
}
let selectedCountry = null
let tooltipCountry = null
let selectedCrop = crops.WHEAT

export function getSelectedCrop() {
  return selectedCrop
}
export function setSelectedCrop(crop) {
  selectedCrop = crop
  window.dispatchEvent(
    new CustomEvent("cropChange")
  );
}

export function setSelectedCountry(d) {
  if (d == null) {
    selectedCountry = null
  }
  else if (d.id === selectedCountry) {
    selectedCountry = null
  } else selectedCountry = d.id
  updateSelection(d)

  window.dispatchEvent(
    new CustomEvent("selectedCountryChange", {
      detail: { country: selectedCountry }
    })
  );
}

export function getSelectedCountry(d) {
  return selectedCountry
}

export function getAllDataForCountry(id, data) {
  data.filter(d => d.id === id);
}

export function mouseOver(event, d) {
    d3.selectAll(".Country")
        .transition("select")
        .duration(200)
        .style("opacity", 0.2)
        .attr("stroke", "#ffffff")
        .attr("stroke-width", 0.3)

    const arr = d3.selectAll(".Country").filter(dx => dx.id === d.id)._groups[0]
    for (let i in arr) {
        d3.select(arr[i])
        .transition("select")
        .duration(200)
        .style("opacity", 1)
        .attr("stroke-width", 0.5)
        .attr("stroke", "#060606")
        .attr("stroke-opacity", 1.0);
    }
}

export function mouseLeave(event, d) {
  updateSelection(d)
}

function updateSelection(d) {
  if (selectedCountry == null) {
    d3.selectAll(".Country")
    .transition("select")
    .duration(200)
    .style("opacity", 0.8)
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 0.3)
    return
  }
  d3.selectAll(".Country")
  .transition("select")
  .duration(200)
  .style("opacity", 0.3)
  .attr("stroke", "#ffffff")
  .attr("stroke-width", 0.15)
  const selected = d3.selectAll(".Country").filter(dx => dx.id === selectedCountry)._groups[0]
  for (let i in selected) {
    d3.select(selected[i])
    .transition("select")
    .duration(200)
    .style("opacity", 1)
    .attr("stroke-width", 0.8)
    .attr("stroke", "#060606")
    .attr("stroke-opacity", 1.0);
  }
}

//adapted from - https://d3-graph-gallery.com/graph/bubble_tooltip.html
export function showTooltipNew(event, d, tooltip) {
    tooltipCountry = d
    const temp = d?.tempVal ?? 0.0
    const crop = (d?.cropAmount)?.toFixed(2) ?? 0.0
    const country = d?.country ?? "No Data"
    const continent = d?.continent ?? ""
    const pop = d?.pop ?? 0.0
    const perCapita = (d?.cropPer)?.toFixed(2) ?? 0.0
    const nri = (d?.nri)?.toFixed(2) ?? 0.0
    tooltip
      .transition()
      .duration(200)
      .style("opacity", 0.6);
    tooltip
      .html(`
        <strong>${country} - ${continent}</strong> <br/> 
        ${selectedCrop} Yield: ${crop}Kg/Ha <br/>
        ${selectedCrop} Production Per Capita: ${perCapita}Kg <br/>
        Temperature Change: ${temp}℃ <br/>
        National Rain Index: ${nri}mm/year <br/>
        Population: ${(pop*1000).toLocaleString()}
        `)
}

export function moveTooltip(event, tooltip) {
    tooltip
      .style("left", `${event.pageX + 15}px`)
      .style("top", `${event.pageY + 15}px`);
}

export function hideTooltip(tooltip) {
  tooltipCountry = null
    tooltip.transition()
      .duration(200)
      .style("opacity", 0)
}

export function updateTooltip(tooltip, d) {
    const temp = d?.tempVal ?? 0.0
    const crop = (d?.cropAmount)?.toFixed(2) ?? 0.0
    const country = d?.country ?? "No Data"
    const continent = d?.continent ?? ""
    const pop = d?.pop ?? 0.0
    const perCapita = (d?.cropPer)?.toFixed(2) ?? 0.0
    const nri = (d?.nri)?.toFixed(2) ?? 0.0
    tooltip
      .html(`
        <strong>${country} - ${continent}</strong> <br/> 
        ${selectedCrop} Yield: ${crop}Kg/Ha <br/>
        ${selectedCrop} Production Per Capita: ${perCapita}Kg <br/>
        Temperature Change: ${temp}℃ <br/>
        National Rain Index: ${nri}mm/year <br/>
        Population: ${(pop*1000).toLocaleString()}
        `)
}

export function getData() {
  const crop = getSelectedCrop()
  if (crop == crops.WHEAT) {
    return d3.csv("data/merged.csv", d => ({
      country: d.Area,
      year: +d.Year,
      continent: d.Continent,
      pop: +d["Pop Amount"],
      cropAmount: +d["Wheat Yield"],
      cropProd: +d["Wheat Prod"],
      cropPer: +d["Wheat Per Capita"],
      tempVal: +d["Temp Val"],
      nri: +d["NRI"],
      id: d.Code,
      iso2: d.ISO2
    }))
  }
  if (crop == crops.POTATO) {
    return d3.csv("data/merged.csv", d => ({
      country: d.Area,
      year: +d.Year,
      continent: d.Continent,
      pop: +d["Pop Amount"],
      cropAmount: +d["Potato Yield"],
      cropProd: +d["Potato Prod"],
      cropPer: +d["Potato Per Capita"],
      tempVal: +d["Temp Val"],
      nri: +d["NRI"],
      id: d.Code,
      iso2: d.ISO2
    }))
  }
  if (crop == crops.RICE) {
    return d3.csv("data/merged.csv", d => ({
      country: d.Area,
      year: +d.Year,
      continent: d.Continent,
      pop: +d["Pop Amount"],
      cropAmount: +d["Rice Yield"],
      cropProd: +d["Rice Prod"],
      cropPer: +d["Rice Per Capita"],
      tempVal: +d["Temp Val"],
      nri: +d["NRI"],
      id: d.Code,
      iso2: d.ISO2
    }))
  }
  if (crop == crops.MAIZE) {
    return d3.csv("data/merged.csv", d => ({
      country: d.Area,
      year: +d.Year,
      continent: d.Continent,
      pop: +d["Pop Amount"],
      cropAmount: +d["Maize Yield"],
      cropProd: +d["Maize Prod"],
      cropPer: +d["Maize Per Capita"],
      tempVal: +d["Temp Val"],
      nri: +d["NRI"],
      id: d.Code,
      iso2: d.ISO2
    }))
  }
}