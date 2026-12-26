export const animationSpeed = 700
let selectedCountry = null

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
        .style("opacity", .2)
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
    .style("opacity", .8)
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 0.3)
    return
  }
  d3.selectAll(".Country")
  .transition("select")
  .duration(200)
  .style("opacity", .4)
  .attr("stroke", "#ffffff")
  .attr("stroke-width", 0.3)
  const selected = d3.selectAll(".Country").filter(dx => dx.id === selectedCountry)._groups[0]
  for (let i in selected) {
    d3.select(selected[i])
    .transition("select")
    .duration(200)
    .style("opacity", 1)
    .attr("stroke-width", 0.5)
    .attr("stroke", "#060606")
    .attr("stroke-opacity", 1.0);
  }
}

//adapted from - https://d3-graph-gallery.com/graph/bubble_tooltip.html
export function showTooltipNew(event, d, tooltip) {
    const temp = d?.tempVal ?? 0.0
    const crop = (d?.cropAmount)?.toFixed(2) ?? 0.0
    const country = d?.country ?? "No Data"
    const continent = d?.continent ?? ""
    const pop = d?.pop ?? 0.0
    const perCapita = (d?.cropPer)?.toFixed(2) ?? 0.0
    tooltip
      .transition()
      .duration(200)
      .style("opacity", 0.6);
    tooltip
      .html(`
        <strong>${country} - ${continent}</strong> <br/> 
        Crop Yield: ${crop}Kg/Ha <br/>
        Yield Per Capita: ${perCapita}Kg/Ha <br/>
        Temperature Change: ${temp}℃ <br/>
        Population: ${(pop*1000).toLocaleString()}
        `)
      .style("left", `${event.pageX + 15}px`)
      .style("top", `${event.pageY + 15}px`);
}

export function moveTooltip(event, tooltip) {
    tooltip
      .style("left", `${event.pageX + 15}px`)
      .style("top", `${event.pageY + 15}px`);
}

export function hideTooltip(tooltip) {
    tooltip.transition()
      .duration(200)
      .style("opacity", 0)
}

export function getData() {
    return d3.csv("data/merged.csv", d => ({
      country: d.Area,
      year: +d.Year,
      continent: d.Continent,
      pop: +d["Pop Amount"],
      cropAmount: +d["Wheat Amount"],
      cropPer: +d["Wheat Per Capita"],
      tempVal: +d["Temp Val"],
      id: d.Code,
      iso2: d.ISO2
    }))
}