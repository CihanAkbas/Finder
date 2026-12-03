'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { gta6 } from '@/config/games/gta6/config'
import type { RouteStop } from '@/lib/outfitRoute'

export function OutfitRouteMap({ stops, label }: { stops: RouteStop[]; label: string }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !stops.length) return
    const map = L.map(host, {
      crs: L.CRS.EPSG3857,
      minZoom: gta6.minZoom,
      maxZoom: gta6.maxZoom,
      zoomControl: false,
      attributionControl: false,
      zoomSnap: 0.25,
    })
    L.control.zoom({ position: 'bottomright' }).addTo(map)
    const tiles = gta6.styles[0]?.tileUrl
    if (tiles) L.tileLayer(tiles, { noWrap: true, maxNativeZoom: gta6.maxNativeZoom }).addTo(map)
    const world = L.latLngBounds([gta6.bounds.minY, gta6.bounds.minX], [gta6.bounds.maxY, gta6.bounds.maxX])
    map.setMaxBounds(world.pad(0.08))
    stops.forEach((stop, index) => {
      const icon = L.divIcon({
        className: 'outfit-route-pin',
        html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:#6ee7b7;color:#052e16;font:700 12px/1 sans-serif;border:2px solid #04130c">${index + 1}</span>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      })
      L.marker([stop.y, stop.x], { icon, keyboard: false, title: stop.name }).addTo(map).bindTooltip(`${index + 1}. ${stop.name}`, { direction: 'top', offset: [0, -8], opacity: 1 })
    })
    const frame = () => {
      map.invalidateSize()
      const bounds = L.latLngBounds(stops.map(stop => [stop.y, stop.x] as [number, number]))
      if (bounds.getNorthEast().equals(bounds.getSouthWest())) map.setView(bounds.getCenter(), 15, { animate: false })
      else map.fitBounds(bounds.pad(0.45), { padding: [36, 36], maxZoom: 15, animate: false })
    }
    const observer = new ResizeObserver(frame)
    observer.observe(host)
    const frameId = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(frameId)
      observer.disconnect()
      map.remove()
    }
  }, [stops])

  return <div ref={hostRef} className="h-full w-full" role="application" aria-label={label} />
}
