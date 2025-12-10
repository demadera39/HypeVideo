
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Beat } from '../types';

interface WaveformProps {
  beats: Beat[];
  height?: number;
  color?: string;
}

export const Waveform: React.FC<WaveformProps> = ({ beats, height = 60, color = "#4f46e5" }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || beats.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const maxTime = beats[beats.length - 1].time + 2; // Add some buffer

    // Scale
    const xScale = d3.scaleLinear()
      .domain([0, maxTime])
      .range([0, width]);

    // Draw bars representing beats
    svg.selectAll("rect")
      .data(beats)
      .enter()
      .append("rect")
      .attr("x", d => xScale(d.time))
      .attr("y", height * 0.2)
      .attr("width", 2)
      .attr("height", height * 0.6)
      .attr("fill", color)
      .attr("rx", 1)
      .attr("opacity", 0.6);

    // Draw connecting line
    // Using curveLinear to be strictly safe
    const line = d3.line<Beat>()
      .x(d => xScale(d.time))
      .y((d, i) => (i % 2 === 0 ? height * 0.3 : height * 0.7))
      .curve(d3.curveLinear);

    svg.append("path")
      .datum(beats)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 1)
      .attr("opacity", 0.3)
      .attr("d", line);

  }, [beats, height, color]);

  return (
    <div className="w-full bg-gray-50 rounded-lg overflow-hidden border border-gray-200 mt-4">
      <svg ref={svgRef} width="100%" height={height} className="block" />
    </div>
  );
};