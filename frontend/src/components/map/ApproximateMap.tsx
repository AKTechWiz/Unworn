"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import type { FullListing } from "@/lib/mocks/marketplace";

export interface ApproximateMapProps {
  listings: FullListing[];
  selectedId: string | null;
  onSelectListing: (id: string) => void;
}

export function ApproximateMap({
  listings,
  selectedId,
  onSelectListing,
}: ApproximateMapProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const layerRef = React.useRef<L.LayerGroup | null>(null);

  React.useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [31.5204, 74.3587],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    listings.forEach((item) => {
      const isSelected = item.id === selectedId;
      // Approximate 1 km radius circle only — never exact street points.
      const circle = L.circle([item.latApprox, item.lngApprox], {
        radius: 1000,
        color: isSelected ? "#C4572F" : "#1F4D3A",
        weight: isSelected ? 2.5 : 1.5,
        fillColor: isSelected ? "#C4572F" : "#1F4D3A",
        fillOpacity: isSelected ? 0.22 : 0.12,
      });

      circle.bindPopup(
        `<strong>${item.title}</strong><br/>${item.city} (~1 km area) • Size ${item.size}`
      );
      circle.on("click", () => onSelectListing(item.id));
      circle.addTo(group);

      if (isSelected) {
        map.panTo([item.latApprox, item.lngApprox], { animate: true });
      }
    });
  }, [listings, onSelectListing, selectedId]);

  return (
    <div
      ref={containerRef}
      aria-label="Approximate 1 kilometer neighbourhood map"
      className="h-[460px] w-full rounded-[10px] border border-line bg-paper"
    />
  );
}
