(() => {
  const margin = { top: 0, right: 0, bottom: 0, left: 0 };
  const totalWidth = 520;
  const totalHeight = 280;
  const width = totalWidth - margin.left - margin.right;
  const height = totalHeight - margin.top - margin.bottom;

  let allData = [];
  let currentYear = 1961;

  const svg = d3.select("#chart-left")
    .append("svg")
    .attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`)
    .attr("width", "100%")
    .attr("height", "100%")
    .style("display", "block");

  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  function render(year) {
    currentYear = Number(year);
    const data = allData.filter(d => d.year === currentYear);
    const projection = d3.geoMercator()
      .scale(85)
      .center([0, 30])
      .translate([width / 2, height / 2]);
    const path = d3.geoPath().projection(projection);

    const colorScale = d3
      .scaleSequential([3.5,-1.5], d3.interpolateRdYlBu/*d3.interpolateLab(d3.schemeTableau10[0], d3.schemeTableau10[2])*/).clamp(true)

    const geoUrl =
      "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson";
    const popUrl =
      "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world_population.csv";

    Promise.all([
      d3.json(geoUrl),
      d3.csv(popUrl, (d) => [d.code, +d.pop]),
    ])
      .then(([topo, rows]) => {
        const popByCode = new Map(rows);

        g.selectAll("path")
          .data(topo.features)
          .join("path")
          .attr("d", path)
          .attr("fill", (d) => {
            const test = data.find((element) => element.country == d.properties.name)
            console.log(test)
            const total = test?.tempVal ?? 0;
            //console.log(`${total} ${d.id}`)
            return colorScale(total);
          })
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 0.4);
      })
  }

  window.addEventListener("yearChange", e => {
    if (allData.length) render(e.detail.year);
  });

  d3.csv("data/merged.csv", d => ({
    country: d.Area,
    year: +d.Year,
    continent: d.Continent,
    pop: +d["Pop Amount"],
    cropAmount: +d["Crop Amount"],
    cropPer: +d["Crop Per Capita"],
    tempVal: +d["Temp Val"]
  })).then(data => {
    allData = data;
    render(currentYear);
  });
})();