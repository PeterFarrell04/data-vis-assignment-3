export function mouseOver(event, d) {
    d3.selectAll(".Country")
        .transition("select")
        .duration(200)
        .style("opacity", .2)

    const arr = d3.selectAll(".Country").filter(dx => dx.id === d.id)._groups[0]
    for (let i in arr) {
        d3.select(arr[i])
        .transition("select")
        .duration(200)
        .style("opacity", 1)
    }
}

export function mouseLeave(event, d) {
    d3.selectAll(".Country")
        .transition("select")
        .duration(200)
        .style("opacity", .8)
}

//adapted from - https://d3-graph-gallery.com/graph/bubble_tooltip.html
export function showTooltipNew(event, d, tooltip) {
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