import { mouseOver, mouseLeave, showTooltipNew, moveTooltip, hideTooltip, getData, animationSpeed, setSelectedCountry, getSelectedCountry, getSelectedCrop, updateTooltip } from "./utils.js";

(() => {
  let allData = [];
  let currentYear = 1961;
  let xAxisLabel = null;
  let hovered = null;

  const margin = { top: 15, right: 20, bottom: 25, left: 60 };
  const width = 520 - margin.left - margin.right;
  const height = 400 - margin.top - margin.bottom;
  const svgRoot = d3.select("#chart-right")
    .append("svg")
    .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
  const svg = svgRoot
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
    
  xAxisLabel = svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", height + 36)
    .attr("font-size", 12)
    .attr("text-anchor", "middle")
    .text(`${getSelectedCrop()} Yield (Kg/Ha)`);

  svg
    .append("text")
    .attr("transform", "rotate(-90)")
    .attr("font-size", 12)
    .attr("x", -height / 2)
    .attr("y", -38)
    .attr("text-anchor", "middle")
    .text("Temperature Anomaly (℃)");

  svgRoot.on("click", (event) => {
      if (event.target === svgRoot.node()) {
        setSelectedCountry(null);
      }
  });

  function render(year) {
    currentYear = Number(year);
    const data = allData.filter(d => d.year === currentYear);

    const variableAxes = true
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

    xAxis.transition().duration(animationSpeed).call(d3.axisBottom(xScale));
    yAxis.transition().duration(animationSpeed).call(d3.axisLeft(yScale));

    dots.selectAll("circle.Country")
      .data(data, d => d.id)
      .join(
        enter => enter.append("circle")
          .on("mouseover.tooltip", (event, d) => showTooltipNew(event,d,tooltip) ).on("mouseover.highlight", mouseOver)
          .on("mouseleave.tooltip", () => hideTooltip(tooltip) ).on("mouseleave.highlight", mouseLeave)
          .on("mousemove", (event) => moveTooltip(event, tooltip) )
          .on("click", (event, d) => {
            event.stopPropagation();
            setSelectedCountry(d);
          })
          .attr("class", "Country")
          .attr("cx", d => xScale(d.cropAmount))
          .attr("cy", d => yScale(d.tempVal))
          .attr("fill", d => colorScale(d.continent))
          .attr("r", 0)
          .style("opacity", 0.7)
          .call(enter => enter.transition().duration(animationSpeed).attr("r", d => sizeScale(d.pop))),

        update => update
          .on("mouseover.tooltip", (event, d) => { 
            showTooltipNew(event,d,tooltip)
            hovered = d
          }).on("mouseover.highlight", mouseOver)
          .on("mouseleave.tooltip", () => { 
            hideTooltip(tooltip) 
            hovered = null
          }).on("mouseleave.highlight", mouseLeave)
          .on("mousemove", (event) => moveTooltip(event, tooltip) )
          .on("click", (event, d) => {
            event.stopPropagation();
            setSelectedCountry(d);
          })
          .transition().duration(animationSpeed)
          .attr("cx", d => xScale(d.cropAmount))
          .attr("cy", d => yScale(d.tempVal))
          .attr("fill", d => colorScale(d.continent))
          .attr("r", d => sizeScale(d.pop)),

        exit => exit.transition().duration(animationSpeed)
          .attr("r", 0)
          .remove()
      );
    const country = getSelectedCountry();
    renderTrajectory(country)
  }
  const trajectoryLayer = svg.append("g").attr("class", "traj");
  const trajectoryLine = d3.line()
      .x(d => xScale(d.cropAmount))
      .y(d => yScale(d.tempVal));

  function renderTrajectory(countryId) {
    if (!countryId) {
      trajectoryLayer.selectAll("*").remove()
      return
    }
    const trajectoryData = allData.filter(d => d.id === countryId && d.year <= 2023).sort((a, b) => d3.ascending(a.year, b.year));
    const dataPre = trajectoryData.filter(d => d.year <= currentYear)
    const dataPost = trajectoryData.filter(d => d.year >= currentYear)
    
    trajectoryLayer.selectAll("circle")
    .data(trajectoryData, d => d.id)
    .join(
      enter => enter.append("circle")
        .attr("class", "traj")
        .attr("cx", d => xScale(d.cropAmount))
        .attr("cy", d => yScale(d.tempVal))
        .attr("stroke-width", 0.5)
        .attr("stroke", "#8d8d8d")
        .attr("stroke-opacity", 0.3)
        .attr("fill-opacity", 0.0)
        .attr("r", d => sizeScale(d.pop))
        .style("pointer-events", "none")
    )
    //modified from https://d3-graph-gallery.com/graph/connectedscatter_basic.html
    trajectoryLayer.selectAll("path.traj-line-pre")
        .data(dataPre.length ? [dataPre] : [])
        .join(
          enter => enter.append("path")
            .attr("class", "traj-line-pre")
            .attr("fill", "none")
            .attr("stroke", "#2e2e2e")
            .attr("stroke-width", 1.5)
            .attr("stroke-opacity", 0.3)
            .attr("d", trajectoryLine)
            .style("pointer-events", "none"),
          update => update.attr("d", trajectoryLine),
          exit => exit.remove()
      );
    trajectoryLayer.selectAll("path.traj-line-post")
        .data(dataPost.length ? [dataPost] : [])
        .join(
          enter => enter.append("path")
            .attr("class", "traj-line-post")
            .attr("fill", "none")
            .attr("stroke", "#060606")
            .attr("stroke-width", 1.5)
            .attr("stroke-opacity", 0.4)
            .attr("stroke-dasharray", "1,2")
            .attr("d", trajectoryLine)
            .style("pointer-events", "none"),
          update => update.attr("d", trajectoryLine),
          exit => exit.remove()
      );
    
    }

  loadData()

  function loadData() {
    xAxisLabel.text(`${getSelectedCrop()} Yield (Kg/Ha)`)
    getData().then(data => {
      allData = data;
      render(currentYear);
      renderSizeLegend();
    });
  }

  window.addEventListener("cropChange", e => {
    loadData()
  })

  window.addEventListener("yearChange", e => {
    if (allData.length) {
      render(e.detail.year);
      if (hovered !== null) updateTooltip(tooltip,hovered)
    }
  });

  window.addEventListener("selectedCountryChange", e => {
    const country = getSelectedCountry();
    renderTrajectory(country)
    if (country) toggleTrajectoryLegend(true)
    else toggleTrajectoryLegend(false)
  });
    
//adapted from: https://d3-graph-gallery.com/graph/custom_legend.html#cat2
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
svg.selectAll("legend-labels")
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

const traj_legend = svg.append("g").attr("class", "traj_legend")
function toggleTrajectoryLegend(on) {
  if (!on) {
    traj_legend.selectAll("*").remove()
    return
  }
  
  const traj_keys = [
    { label: "Previous Historical Trajectory", dash: "none" },
    { label: "Future Historical Trajectory", dash: "2,2" }
  ];

  traj_legend.selectAll("traj_row")
  .data(traj_keys)
  .enter()
  .append("line")
    .attr("x1", 10)
    .attr("x2", 20)
    .attr("y1", function(d,i){ return 0 + i*10})
    .attr("y2", function(d,i){ return 10 + i*10})
    .attr("stroke", "#000000")
    .attr("stroke-width", 1)
    .style("stroke-dasharray", d => d.dash);

  traj_legend.selectAll("traj_row")
  .data(traj_keys)
  .enter()
  .append("text")
    .attr("x", 25)
    .attr("y", function(d,i){ return 5 + i*10})
    .attr("text-anchor", "start")
    .attr("font-size", 12)
    .style("opacity", 0.7)
    .style("alignment-baseline", "central")
    .text(d => d.label);
}


  function renderSizeLegend() {
    const maxPop = d3.max(allData, d => d.pop) || 0
    //var valuesToShow = [10, (maxPop*0.75).nice(), maxPop.nice()]
    const roundPop = (num) => Math.ceil(num / 10000) * 10000;
    const valuesToShow = [roundPop(maxPop*0.01),roundPop(maxPop*0.15),roundPop(maxPop*0.5),roundPop(maxPop)]
    var xCircle = 360
    var xLabel = 400
    var yCircle = 350
    svg
      .selectAll("legend")
      .data(valuesToShow)
      .enter()
      .append("circle")
        .attr("cx", xCircle)
        .attr("cy", function(d){ return yCircle - sizeScale(d) } )
        .attr("r", function(d){ return sizeScale(d) })
        .style("fill", "none")
        .attr("stroke", "black")
    svg
    .selectAll("legend")
    .data(valuesToShow)
    .enter()
    .append("line")
      .attr('x1', function(d){ return xCircle + sizeScale(d) } )
      .attr('x2', xLabel)
      .attr('y1', function(d){ return yCircle - sizeScale(d) } )
      .attr('y2', function(d){ return yCircle - sizeScale(d) } )
      .attr('stroke', 'black')
      .style('stroke-dasharray', ('2,2'))
  svg
    .selectAll("legend")
    .data(valuesToShow)
    .enter()
    .append("text")
      .attr('x', xLabel)
      .attr('y', function(d){ return yCircle - sizeScale(d) } )
      .text( function(d){ return d.toLocaleString() } )
      .style("font-size", 8)
      .attr('alignment-baseline', 'middle')
  svg
    .selectAll("legend")
    .data(valuesToShow)
    .enter()
    .append("text")
      .attr('x', xCircle)
      .attr("text-anchor", "middle")
      .attr('y', yCircle - sizeScale(maxPop)*2 - 5)
      .text( "Population (1000s)")
      .style("font-size", 8)
      .attr('alignment-baseline', 'middle')
  }
})();
