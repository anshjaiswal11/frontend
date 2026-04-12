"use client";
import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

interface MindMapProps {
  data: any;
}

export default function MindMapVis({ data }: MindMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    const width = 1000;
    const height = 800;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg.attr("viewBox", `0 0 ${width} ${height}`)
       .style("width", "100%")
       .style("height", "100%")
       .style("border-radius", "16px")
       .style("background", "rgba(0, 0, 0, 0.2)")
       .style("cursor", "grab");

    const zoomGroup = svg.append("g");

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on("zoom", (event) => zoomGroup.attr("transform", event.transform));

    svg.call(zoom);
    // Initial center transform
    svg.call(zoom.transform, d3.zoomIdentity.translate(width / 4, height / 2).scale(0.8));

    const root = d3.hierarchy(data) as any;
    root.x0 = height / 2;
    root.y0 = 0;

    // Define tree layout and node sizing
    const treeMap = d3.tree().nodeSize([60, 250]); // dy is 60, dx is 250

    // Add interactive expand/collapse
    let i = 0;
    root.descendants().forEach((d: any, idx: number) => {
      d.id = idx;
      d._children = d.children; // save children state
      // Optional: automatically collapse beyond depth 2 to keep it neat
      if (d.depth && d.depth >= 2) {
        d.children = null;
      }
    });

    const update = (source: any) => {
      // Assigns the x and y position for the nodes
      const treeData = treeMap(root as any);
      const nodes = treeData.descendants();
      const links = treeData.descendants().slice(1);

      // Normalize for fixed-depth (horizontal spacing)
      nodes.forEach((d: any) => { d.y = d.depth * 280; });

      // ****************** Nodes section ***************************
      const node = zoomGroup.selectAll("g.node")
        .data(nodes, (d: any) => d.id || (d.id = ++i));

      // Enter any new nodes at the parent's previous position.
      const nodeEnter = node.enter().append("g")
        .attr("class", "node")
        .attr("transform", () => `translate(${source.y0},${source.x0})`)
        .on("click", (event, d: any) => {
          // Toggle children on click
          if (d.children) {
            d._children = d.children;
            d.children = null;
          } else {
            d.children = d._children;
            d._children = null;
          }
          update(d);
        });

      // Add elegant circles
      nodeEnter.append("circle")
        .attr("r", 1e-6) // Start radius 0 for animation
        .style("fill", (d: any) => d._children ? "#00d2ff" : (d.depth === 0 ? "#ec4899" : "#6c63ff"))
        .style("stroke", "rgba(255,255,255,0.3)")
        .style("stroke-width", 2)
        .style("cursor", (d: any) => d._children || d.children ? "pointer" : "default")
        .style("box-shadow", "0 0 10px rgba(108,99,255,0.5)");

      // Add glassmorphism background rect behind text
      nodeEnter.append("rect")
        .attr("rx", 6)
        .attr("ry", 6)
        .attr("y", -14)
        .style("fill", "rgba(0,0,0,0.6)")
        .style("stroke", "rgba(255,255,255,0.1)")
        .style("backdrop-filter", "blur(4px)")
        .style("pointer-events", "none");

      // Add Text Labels
      const textNodes = nodeEnter.append("text")
        .attr("dy", ".35em")
        .attr("x", (d: any) => d.children || d._children ? -20 : 20)
        .attr("text-anchor", (d: any) => d.children || d._children ? "end" : "start")
        .text((d: any) => d.data.name)
        .style("fill", "rgba(240,240,255,1)")
        .style("font-size", (d: any) => d.depth === 0 ? "16px" : "13px")
        .style("font-weight", (d: any) => d.depth === 0 ? "700" : "500")
        .style("font-family", "'Space Grotesk', 'Inter', sans-serif")
        .style("pointer-events", "none");

      // Update text backgrounds dimensions
      textNodes.each(function(d: any) {
        const bbox = (this as any).getBBox();
        d.bbox = bbox;
      });

      nodeEnter.selectAll("rect")
        .attr("x", (d: any) => d.bbox.x - 8)
        .attr("width", (d: any) => d.bbox.width + 16)
        .attr("height", 28);

      // Transition nodes to their new position.
      const nodeUpdate = nodeEnter.merge(node as any);

      nodeUpdate.transition()
        .duration(600)
        .attr("transform", (d: any) => `translate(${d.y},${d.x})`);

      nodeUpdate.select("circle")
        .attr("r", (d: any) => d.depth === 0 ? 12 : 8)
        .style("fill", (d: any) => d._children ? "#00d2ff" : (d.depth === 0 ? "#ec4899" : "transparent"))
        .style("stroke", (d: any) => d._children ? "#00d2ff" : (d.depth === 0 ? "#ec4899" : "#6c63ff"))
        .style("stroke-width", "3px");
        
      nodeUpdate.select("rect").style("opacity", 1);
      nodeUpdate.select("text").style("fill-opacity", 1);

      // Transition exiting nodes to the parent's new position.
      const nodeExit = node.exit().transition()
        .duration(600)
        .attr("transform", (d: any) => `translate(${source.y},${source.x})`)
        .remove();

      nodeExit.select("circle").attr("r", 1e-6);
      nodeExit.select("rect").style("opacity", 1e-6);
      nodeExit.select("text").style("fill-opacity", 1e-6);

      // ****************** links section ***************************
      const link = zoomGroup.selectAll("path.link")
        .data(links, (d: any) => d.id);

      const linkEnter = link.enter().insert("path", "g")
        .attr("class", "link")
        .style("fill", "none")
        .style("stroke", "rgba(108,99,255,0.3)")
        .style("stroke-width", "2px")
        .attr("d", () => {
          const o = { x: source.x0, y: source.y0 };
          return diagonal(o, o);
        });

      const linkUpdate = linkEnter.merge(link as any);
      linkUpdate.transition()
        .duration(600)
        .attr("d", (d: any) => diagonal(d, d.parent));

      const linkExit = link.exit().transition()
        .duration(600)
        .attr("d", () => {
          const o = { x: source.x, y: source.y };
          return diagonal(o, o);
        })
        .remove();

      nodes.forEach((d: any) => {
        d.x0 = d.x;
        d.y0 = d.y;
      });
    };

    function diagonal(s: any, d: any) {
      // Draws a smooth rounded bezier curve
      return `M ${s.y} ${s.x}
              C ${(s.y + d.y) / 2} ${s.x},
                ${(s.y + d.y) / 2} ${d.x},
                ${d.y} ${d.x}`;
    }

    update(root);

  }, [data]);

  return (
    <div className="relative" style={{ width: "100%", height: "100%", minHeight: 600, overflow: "hidden", display: "flex", justifyContent: "center" }}>
       <svg ref={svgRef}></svg>
       {data && (
         <div className="absolute top-4 right-4 text-xs text-white/40 pointer-events-none bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/5">
           Scroll to zoom • Drag to pan • Click nodes to expand
         </div>
       )}
    </div>
  );
}
