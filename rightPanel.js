
(() => {
  let allData = [];
  let currentYear = 1961;

  const margin = { top: 15, right: 20, bottom: 25, left: 60 };
  const width = 520 - margin.left - margin.right;
  const height = 280 - margin.top - margin.bottom;

  const svg = d3.select("#chart-right")
    .append("svg")
    .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const xAxis = svg.append("g").attr("transform", `translate(0,${height})`);
  const yAxis = svg.append("g");
  const dots = svg.append("g");

  const xScale = d3.scaleLinear().range([0, width]);
  const yScale = d3.scaleLinear().range([height, 0]);
  const sizeScale = d3.scalePow().range([2, 30]).exponent(0.6);

  const colorScale = d3.scaleOrdinal(d3.schemeTableau10);

  var tooltip = d3.select("#chart-right")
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
    

  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", height + 36)
    .attr("font-size", 12)
    .attr("text-anchor", "middle")
    .text("Crop Production (Kg/Ha)");

  svg
    .append("text")
    .attr("transform", "rotate(-90)")
    .attr("font-size", 12)
    .attr("x", -height / 2)
    .attr("y", -38)
    .attr("text-anchor", "middle")
    .text("Temperature (℃)");

  function render(year) {
    currentYear = Number(year);
    const data = allData.filter(d => d.year === currentYear);

    variableAxes = true
    if (variableAxes) {
      xScale.domain([0, d3.max(allData, d => d.cropAmount) || 0]).nice();
      yScale.domain([
        d3.min(allData, d => d.tempVal || 0),
        d3.max(allData, d => d.tempVal) || 0
      ]);
    }else{
      xScale.domain([0, d3.max(data, d => d.cropAmount) || 0]).nice();
      yScale.domain([
        d3.min(data, d => d.tempVal || 0),
        d3.max(data, d => d.tempVal) || 0
      ]).nice();
    }

    sizeScale.domain([0, d3.max(allData, d => d.pop || 0)]).nice();

    xAxis.transition().duration(250).call(d3.axisBottom(xScale));
    yAxis.transition().duration(250).call(d3.axisLeft(yScale));

    dots.selectAll("circle.dot")
      .data(data, d => d.code)
      .join(
        enter => enter.append("circle")
          .on("mouseover", showTooltip )
          .on("mousemove", moveTooltip )
          .on("mouseleave", hideTooltip )
          .attr("class", "dot")
          .attr("cx", d => xScale(d.cropAmount))
          .attr("cy", d => yScale(d.tempVal))
          .attr("fill", d => colorScale(d.continent))
          .attr("r", 0)
          .style("opacity", 0.7)
          .call(enter => enter.transition().duration(250).attr("r", d => sizeScale(d.pop))),

        update => update
          .on("mouseover", showTooltip )
          .on("mousemove", moveTooltip )
          .on("mouseleave", hideTooltip )
          .transition().duration(500)
          .attr("cx", d => xScale(d.cropAmount))
          .attr("cy", d => yScale(d.tempVal))
          .attr("fill", d => colorScale(d.continent))
          .attr("r", d => sizeScale(d.pop))
          .style("opacity", 0.7),

        exit => exit.transition().duration(200)
          .attr("r", 0)
          .remove()
      );
  }

  d3.csv("data/merged.csv", d => ({
    country: d.Area,
    year: +d.Year,
    continent: d.Continent,
    pop: +d["Pop Amount"],
    cropAmount: +d["Wheat Amount"],
    cropPer: +d["Wheat Per Capita"],
    tempVal: +d["Temp Val"],
    code: d.Code
  })).then(data => {
    allData = data;
    render(currentYear);
  });

  window.addEventListener("yearChange", e => {
    if (allData.length) render(e.detail.year);
  });
    
  //modified from - https://d3-graph-gallery.com/graph/bubble_tooltip.html
  function showTooltip(event, d) {
    tooltip
      .transition()
      .duration(200)
      .style("opacity", 0.6);

    tooltip
      .html(`
        <strong>${d.country} - ${d.continent}</strong> <br/> 
        Crop Production: ${d.cropAmount}Kg/Ha <br/>
        Temperature Change: ${d.tempVal}℃ <br/>
        Population: ${(d.pop*1000).toLocaleString()}
        `)
      .style("left", `${event.pageX + 15}px`)
      .style("top", `${event.pageY + 15}px`);
  }

  function moveTooltip(event) {
    tooltip
      .style("left", `${event.pageX + 15}px`)
      .style("top", `${event.pageY + 15}px`);
  }

  function hideTooltip() {
    tooltip.transition()
      .duration(200)
      .style("opacity", 0)
  }




//modified from: https://d3-graph-gallery.com/graph/custom_legend.html#cat2
var keys = ["North America", "South America", "Europe", "Asia", "Oceania", "Africa"]

svg.selectAll("legend-dots")
  .data(keys)
  .enter()
  .append("circle")
    .attr("cx", width)
    .attr("cy", function(d,i){ return 5 + i*10})
    .attr("r", 3)
    .style("opacity", 0.7)
    .style("fill", function(d){ return colorScale(d)})
svg.selectAll("legen-labels")
  .data(keys)
  .enter()
  .append("text")
    .attr("x", width-10)
    .attr("y", function(d,i){ return 5 + i*10})
    .style("fill", function(d){ return colorScale(d)})
    .text(function(d){ return d})
    .attr("text-anchor", "end")
    .attr("font-size", 12)
    .style("opacity", 0.7)
    .style("alignment-baseline", "middle")
})();
