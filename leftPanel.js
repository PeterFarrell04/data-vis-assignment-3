import { mouseLeave, mouseOver, showTooltipNew, moveTooltip, hideTooltip, getData, animationSpeed, setSelectedCountry, getSelectedCountry, updateTooltip } from "./utils.js";

(() => {

  const margin = { top: 0, right: 0, bottom: 0, left: 0 };
  const totalWidth = 520;
  const totalHeight = 280;
  const width = totalWidth - margin.left - margin.right;
  const height = totalHeight - margin.top - margin.bottom;

  //const geoUrl = "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson";
  const geoUrl = "data/world.geojson"
  //const geoCentersUrl = "https://cdn.jsdelivr.net/gh/gavinr/world-countries-centroids@v1/dist/countries.geojson"
  const geoCentersUrl = "data/countries.geojson"
  let hovered = null;
  let allData = [];
  let data = [];
  let geoData = null;
  let geoCenters = null;
  let currentYear = 1961;
  let currentTransform = d3.zoomIdentity;
  const sizeScale = d3.scaleSqrt()
  const colorScale = d3
    .scaleSequential([3.5,-2.5], d3.interpolateRdYlBu/*d3.interpolateLab(d3.schemeTableau10[0], d3.schemeTableau10[2])*/).clamp(true)
  const circleColorScale = d3 
    .scaleSequential([0,d3.max(allData, d => d.cropPer) || 1], d3.interpolateBrBG).clamp(true)

  function geoToCountryData(d, data) {
    return data.find((element) => element.id == d.id)
  }

  function iso2ToCountryData(iso2, data) {
    const ob = data.find((element) => element.iso2 === iso2)
    if (ob) return ob.cropPer
    else return 0.0
    //return data.find((element) => element.iso2 == d.iso2)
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

  function circleColor(d, data) {
    const country = data.find((element) => element.iso2 === d.properties.ISO)
    const total = country?.cropPer ?? null;
    if (total) {
      return circleColorScale(total);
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
    currentTransform = transform
    g.attr("transform", transform);
    g.selectAll("path").attr("stroke-width", 1 / transform.k);
    g.selectAll("circle")
    .interrupt()
    .attr("r",  d => sizeScale(iso2ToCountryData(d.properties.ISO,data) / currentTransform.k))
    .attr("stroke-width", 1 / transform.k);
    renderSizeLegend()
  });

svg.call(zoom);
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  function render(year) {
    if (!geoData || !geoCenters) return

    svg.on("click", (event) => {
        if (event.target === svg.node()) {
          setSelectedCountry(null);
        }
    });

    currentYear = Number(year);
    data = allData.filter(d => d.year === currentYear);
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
          .on("mouseover.highlight", mouseOver ).on("mouseover.tooltip", (event,d) => {
            showTooltipNew(event,geoToCountryData(d, data),tooltip)
            hovered = d
          })
          .on("mouseleave.highlight", mouseLeave ).on("mouseleave.tooltip", () => { 
            hideTooltip(tooltip) 
            hovered = null
          } )
          .on("mousemove", (event) => moveTooltip(event, tooltip) )
          .on("click", (event, d) => {
            event.stopPropagation();
            setSelectedCountry(d);
          }),
        update => update
          .attr("d", path)
          .attr("class", "Country" )
          .on("mouseover.highlight", mouseOver ).on("mouseover.tooltip", (event,d) => {
            showTooltipNew(event,geoToCountryData(d, data),tooltip)
            hovered = d
          })
          .on("mouseleave.highlight", mouseLeave ).on("mouseleave.tooltip", () => {
            hideTooltip(tooltip) 
            hovered = null
          })
          .on("mousemove", (event) => moveTooltip(event, tooltip) )
          .on("click", (event, d) => {
            event.stopPropagation();
            setSelectedCountry(d);
          })
          .transition().duration(animationSpeed)
          .attr("fill", d => countryColor(d,data))
      )

      g.selectAll("circle")
        .data(geoCenters.features)
        .join(
          enter => enter.append("circle")
          .attr("cx", function(d){ return projection(d.geometry.coordinates)[0] })
          .attr("cy", function(d){ return projection(d.geometry.coordinates)[1] })
          .attr("r",  function(d){ return sizeScale(iso2ToCountryData(d.properties.ISO,data)) })
          .attr("fill-opacity", 0.3)
          .attr("stroke-width", 0.5)
          .attr("opacity", .4)
          .style("pointer-events", "none")
          .attr("stroke", "#060606")//.attr("stroke", d => circleColor(d,data))
          .style("fill", d => circleColor(d,data)),
          update => update 
          .attr("cx", function(d){ return projection(d.geometry.coordinates)[0] })
          .attr("cy", function(d){ return projection(d.geometry.coordinates)[1] })
          .attr("fill-opacity", 0.3)
          .attr("opacity", .4)
          .style("pointer-events", "none")
          .transition().duration(animationSpeed)
          .attr("stroke-width", 1 / currentTransform.k)
          .attr("r",  d => sizeScale(iso2ToCountryData(d.properties.ISO,data) / currentTransform.k))
          .attr("stroke", "#060606")
          .style("fill", d => circleColor(d,data))
        )
  }

  window.addEventListener("yearChange", e => {
    if (allData.length) {
      render(e.detail.year);
      if (hovered !== null) updateTooltip(tooltip,geoToCountryData(hovered,data))
    }
  });


  function loadData() {
  //adapted from: https://observablehq.com/@d3/choropleth/2
  Promise.all([
    d3.json(geoUrl),
    getData(),
    d3.json(geoCentersUrl)
  ]).then(([geo, data, centers]) => {
      geoData = geo;
      allData = data;
      geoCenters = centers;

      const maxCrop = d3.max(allData, d => d.cropPer) || 1;
      sizeScale.domain([0, maxCrop]).range([0, 11]);
      circleColorScale.domain([0, maxCrop]);

      render(currentYear);
      renderSizeLegend();
      renderColorLegend();
    });
  }
  loadData()
  window.addEventListener("cropChange", e => {
    loadData()
  })

  const legendLayer = svg.append("g").attr("class", "legend");
  function renderSizeLegend() {
    legendLayer.selectAll("*").remove()
    const maxPop = d3.max(allData, d => d.cropPer) || 0
    const roundPop = (num) => Math.ceil(num / 100) * 100;
    const valuesToShow = [roundPop(maxPop*0.15),roundPop(maxPop*0.5),roundPop(maxPop*0.9)]
    var xCircle = 50
    var xLabel = 80
    var yCircle = 360
    legendLayer
      .selectAll("legend")
      .data(valuesToShow)
      .join(
        enter => enter
        .append("circle")
          .attr("cx", xCircle)
          .attr("cy", function(d){ return yCircle - (sizeScale(d  * currentTransform.k)) } )
          .attr("r", function(d){ return sizeScale(d  * currentTransform.k) })
          .style("fill", "none")
          .attr("stroke", "black")
      )
    legendLayer
    .selectAll("legend")
    .data(valuesToShow)
    .enter()
    .append("line")
      .attr('x1', function(d){ return xCircle + sizeScale(d  * currentTransform.k) } )
      .attr('x2', function(d,i) { return xLabel + (i*20) -1 })
      .attr('y1', function(d){ return yCircle - sizeScale(d * currentTransform.k) } )
      .attr('y2', function(d){ return yCircle - sizeScale(d * currentTransform.k) } )
      .attr('stroke', 'black')
      .style('stroke-dasharray', ('2,2'))
  legendLayer
    .selectAll("legend")
    .data(valuesToShow)
    .enter()
    .append("text")
      .attr('x', function(d,i) { return xLabel + (i*20) })
      .attr('y', function(d){ return yCircle - sizeScale(d * currentTransform.k) } )
      .text( function(d){ return d.toLocaleString() } )
      .style("font-size", 8)
      .attr('alignment-baseline', 'middle')
  legendLayer
    .selectAll("legend")
    .data(valuesToShow)
    .enter()
    .append("text")
      .attr('x', xCircle)
      .attr("text-anchor", "middle")
      .attr('y', yCircle - sizeScale(maxPop * currentTransform.k)*2 - 5)
      .text( "Production Per Capita (Kg)")
      .style("font-size", 8)
      .attr('alignment-baseline', 'middle')
  }

  const colorLegendLayer = svg.append("g").attr("class", "color-legend");
//adapted from: https://observablehq.com/@d3/gradient-encoding, https://observablehq.com/@d3/color-legend
function renderColorLegend() {
  const legendWidth = 200;
  const legendHeight = 5;
  const x = totalWidth - legendWidth;
  const y = totalHeight + 65;

  const gradId = "legend-gradient";
  const gradient = colorLegendLayer.append("linearGradient")
    .attr("id", gradId)
    .attr("x1", "0%")
    .attr("x2", "100%")

  const domain = colorScale.domain().reverse();
  const stops = d3.range(0, 1.01, 0.1);
  stops.forEach((t) => {
    const value = domain[0] + t * (domain[1] - domain[0]);
    gradient.append("stop")
      .attr("offset", `${t * 100}%`)
      .attr("stop-color", colorScale(value));
  });
  const group = colorLegendLayer.append("g")
    .attr("transform", `translate(${x}, ${y})`);

  group.append("text")
    .attr("x", 0)
    .attr("y", -5)
    .style("font-size", 8)
    .text("Temperature Anomaly (℃)");

  group.append("rect")
    .attr("width", legendWidth)
    .attr("height", legendHeight)
    .style("fill", `url(#${gradId})`)
    .attr("stroke", "#060606")
    .attr("stroke-width", 0.5);

  const legendAxisScale = d3.scaleLinear()
    .domain(domain)
    .range([0, legendWidth]);

  const axis = d3.axisBottom(legendAxisScale)
    .tickValues([3, 2, 1, 0, -1, -2])
    .tickSize(2);

  const textLabels = group.append("g")
    .attr("transform", `translate(0, ${legendHeight})`)
    .call(axis);

  textLabels.select(".domain").remove();
  textLabels.selectAll("text")
    .style("font-size", 6)
    .style("fill", "#060606");
  textLabels.selectAll("line")
    .attr("stroke", "#060606");
}
})();