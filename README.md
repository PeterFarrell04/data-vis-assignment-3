# CS7DS4 - Data Visualization - Assignment 3

## Overview

This repository implements a visualization for Assignment 3 of CS7DS4 - Data Visualization.

The visualization is made up of a number of FAOSTAT datasets detailing population, temperature anomalies, and crop production and yield values. Additionally, data for country ISO codes and country geometry and centroids was imported. A data-cleaning.py file was used to merge this data. All data used in this visualization is available under the `data` folder. 

## Running the Visualization

### Using Github Pages

This visualization is hosted on Github pages and can be viewed here:

https://peterfarrell04.github.io/data-vis-assignment-3/

The visualization is optimised for desktop/laptop devices rather than mobile devices.

### Locally

Alternatively, the project can be cloned and run locally. As a D3.js project, this can be run like a standard javascript project using npm, or by using extensions in VSCode such as Live Server (https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer). The resulting visualization is identical to the one viewable on GitHub pages.

## Coding Sources

Many D3.js pages were consulted in order to create the visualization. No code was copied directly, but rather adapted and heavily modified. No Generative AI tools were used in the programming or design:

- https://d3-graph-gallery.com/graph/interactivity_zoom.html

- https://observablehq.com/@d3/choropleth/2

- https://observablehq.com/@d3/gradient-encoding, https://observablehq.com/@d3/color-legend

- https://d3-graph-gallery.com/graph/custom_legend.html#cat2

- https://d3-graph-gallery.com/graph/bubble_tooltip.html