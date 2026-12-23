import { mouseLeave, mouseOver, showTooltipNew, moveTooltip, hideTooltip } from "./utils.js";

(() => {

  const margin = { top: 0, right: 0, bottom: 0, left: 0 };
  const totalWidth = 520;
  const totalHeight = 280;
  const width = totalWidth - margin.left - margin.right;
  const height = totalHeight - margin.top - margin.bottom;

  const geoUrl = "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson";

  let allData = [];
  let geoData = null;
  let currentYear = 1961;
  const colorScale = d3
    .scaleSequential([3.5,-1.5], d3.interpolateRdYlBu/*d3.interpolateLab(d3.schemeTableau10[0], d3.schemeTableau10[2])*/).clamp(true)
  
  function geoToCountryData(d, data) {
    return data.find((element) => element.id == d.id)
  }
  function countryColor(d, data) {
    const country = data.find((element) => element.id == d.id)
    const total = country?.tempVal ?? null;
    if (total) {
      return colorScale(total);
    }else{
      return "#878787"
    }
  }

  const svg = d3.select("#chart-left")
    .append("svg")
    .attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`)
    .attr("width", "100%")
    .attr("height", "100%")
    .style("display", "block");
  
  var tooltip = d3.select("#chart-left")
    .append("div")
      .style("opacity", 0)
      .attr("class", "tooltip")
      .style("position", "fixed")
      .style("background-color", "black")
      .style("border-radius", "5px")
      .style("padding", "10px")
      .style("color", "white")
      .style("pointer-events", "none")
      .style("user-select", "none");

  //adapted from: https://d3-graph-gallery.com/graph/interactivity_zoom.html
  const zoom = d3.zoom()
  .scaleExtent([1, 8])
  .translateExtent([[0, 0], [width, height]])
  .on("zoom", ({ transform }) => {
    g.attr("transform", transform);
    g.selectAll("path").attr("stroke-width", 1 / transform.k);
  });

svg.call(zoom);
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  function render(year) {
    if (!geoData) return
    currentYear = Number(year);
    const data = allData.filter(d => d.year === currentYear);
    const projection = d3.geoMercator()
      .scale(85)
      .center([0, 30])
      .translate([width / 2, height / 2]);
    const path = d3.geoPath().projection(projection);

    g.selectAll("path")
      .data(geoData.features)
      .join(
        enter => enter.append("path")
          .attr("d", path)
          .attr("fill", d => countryColor(d,data))
          .attr("class", "Country")
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 0.3)
          .on("mouseover.highlight", mouseOver ).on("mouseover.tooltip", (event,d) => showTooltipNew(event,geoToCountryData(d, data),tooltip))
          .on("mouseleave.highlight", mouseLeave ).on("mouseleave.tooltip", () => hideTooltip(tooltip) )
          .on("mousemove", (event) => moveTooltip(event, tooltip) ),
        update => update
          .attr("d", path)
          .attr("class", "Country" )
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 0.4)
          .on("mouseover.highlight", mouseOver ).on("mouseover.tooltip", (event,d) => showTooltipNew(event,geoToCountryData(d, data),tooltip))
          .on("mouseleave.highlight", mouseLeave ).on("mouseleave.tooltip", () => hideTooltip(tooltip) )
          .on("mousemove", (event) => moveTooltip(event, tooltip) )
          .transition().duration(200)
          .attr("fill", d => countryColor(d,data))
      )
  }

  window.addEventListener("yearChange", e => {
    if (allData.length) render(e.detail.year);
  });

  //adapted from: https://observablehq.com/@d3/choropleth/2
  Promise.all([
    d3.json(geoUrl),
    d3.csv("data/merged.csv", d => ({
    country: d.Area,
    year: +d.Year,
    continent: d.Continent,
    pop: +d["Pop Amount"],
    cropAmount: +d["Wheat Amount"],
    cropPer: +d["Wheat Per Capita"],
    tempVal: +d["Temp Val"],
    id: d.Code
  }))]).then(([geo, data]) => {
    geoData = geo;
    allData = data;
    render(currentYear);
  });
})();