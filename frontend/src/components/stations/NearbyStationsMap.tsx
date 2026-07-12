import { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, MapPin, Navigation, Loader2 } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Station } from '@/types/queue';

interface NearbyStationsMapProps {
  stations: Station[];
}

type Coordinates = {
  lat: number;
  lng: number;
};

type RouteCoordinates = [number, number][];

const DEFAULT_CENTER: Coordinates = { lat: 36.8065, lng: 10.1815 };
const OSRM_API_BASE = 'https://router.project-osrm.org/route/v1/driving';

function getDistanceKm(from: Coordinates, to: Coordinates) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

async function fetchRoute(
  from: Coordinates,
  to: Coordinates,
): Promise<{ coordinates: RouteCoordinates; distanceKm: number } | null> {
  try {
    const url = `${OSRM_API_BASE}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    if (!data.routes || data.routes.length === 0) return null;

    const route = data.routes[0];
    const coordinates = route.geometry.coordinates.map(
      (coord: [number, number]) => [coord[1], coord[0]] as [number, number],
    );
    const distanceKm = route.distance / 1000;

    return { coordinates, distanceKm };
  } catch {
    return null;
  }
}

export function NearbyStationsMap({ stations }: NearbyStationsMapProps) {
  const [selectedStationId, setSelectedStationId] = useState<string | null>(stations[0]?._id ?? null);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<RouteCoordinates | null>(null);
  const [routeDistanceKm, setRouteDistanceKm] = useState<number | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const hasUserSelectedRef = useRef(false);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);

  const handleSelectStation = (stationId: string) => {
    hasUserSelectedRef.current = true;
    setSelectedStationId(stationId);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGeoError('Geolocation is not available on this browser.');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setGeoError(null);
      },
      () => {
        setGeoError('Unable to access your position. Showing the default map view.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const stationsWithDistance = useMemo(() => {
    return stations
      .map((station) => {
        if (!station.coordinates || !userLocation) {
          return { ...station, distanceKm: null };
        }

        return {
          ...station,
          distanceKm: getDistanceKm(userLocation, station.coordinates),
        };
      })
      .sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
  }, [stations, userLocation]);

  const selectedStation = useMemo(() => {
    if (!stationsWithDistance.length) return null;

    const matchingStation = stationsWithDistance.find((station) => station._id === selectedStationId);
    if (matchingStation) return matchingStation;

    return stationsWithDistance[0];
  }, [selectedStationId, stationsWithDistance]);

  useEffect(() => {
    if (stationsWithDistance.length === 0) {
      setSelectedStationId(null);
      hasUserSelectedRef.current = false;
      return;
    }

    const nearestStationId = stationsWithDistance[0]?._id;
    if (!nearestStationId) return;

    if (!hasUserSelectedRef.current) {
      setSelectedStationId(nearestStationId);
      return;
    }

    if (!selectedStationId || !stationsWithDistance.some((station) => station._id === selectedStationId)) {
      hasUserSelectedRef.current = false;
      setSelectedStationId(nearestStationId);
    }
  }, [stationsWithDistance, selectedStationId]);

  const mapCenter =
    userLocation ?? selectedStation?.coordinates ?? stationsWithDistance[0]?.coordinates ?? DEFAULT_CENTER;

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([DEFAULT_CENTER.lat, DEFAULT_CENTER.lng], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapInstanceRef.current = map;

    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);

    requestAnimationFrame(() => map.invalidateSize());

    return () => {
      window.removeEventListener('resize', onResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.setView([mapCenter.lat, mapCenter.lng], 12, { animate: true });
    map.invalidateSize();
  }, [mapCenter.lat, mapCenter.lng]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (markersLayerRef.current) {
      markersLayerRef.current.clearLayers();
      map.removeLayer(markersLayerRef.current);
    }

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    if (userLocation) {
      L.marker([userLocation.lat, userLocation.lng], {
        icon: L.divIcon({
          html: '<div style="width: 14px; height: 14px; border-radius: 9999px; border: 2px solid white; background: #0f766e; box-shadow: 0 0 0 6px rgba(15, 118, 110, 0.18);"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        }),
      }).addTo(markersLayer).bindPopup('Your position');
    }

    stationsWithDistance.forEach((station) => {
      if (!station.coordinates) return;
      L.marker([station.coordinates.lat, station.coordinates.lng], {
        icon: L.divIcon({
          html: '<div style="width: 16px; height: 16px; border-radius: 9999px; border: 2px solid white; background: #f59e0b; box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.16);"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        }),
      }).addTo(markersLayer).bindPopup(`<strong>${station.name}</strong><br />${station.address}`);
    });

    if (selectedStation?.coordinates) {
      L.circle([selectedStation.coordinates.lat, selectedStation.coordinates.lng], {
        radius: 1200,
        color: '#0f766e',
        fillColor: '#0f766e',
        fillOpacity: 0.12,
      }).addTo(markersLayer);
    }

    return () => {
      markersLayer.clearLayers();
      if (markersLayerRef.current === markersLayer) {
        markersLayerRef.current = null;
      }
    };
  }, [selectedStation, stationsWithDistance, userLocation]);

  useEffect(() => {
    let isCancelled = false;

    const drawRoute = async () => {
      if (!userLocation || !selectedStation?.coordinates) {
        setRouteCoordinates(null);
        setRouteDistanceKm(null);
        return;
      }

      setIsLoadingRoute(true);
      const result = await fetchRoute(userLocation, selectedStation.coordinates);

      if (!isCancelled) {
        if (result) {
          setRouteCoordinates(result.coordinates);
          setRouteDistanceKm(result.distanceKm);
        } else {
          setRouteCoordinates(null);
          setRouteDistanceKm(null);
        }
        setIsLoadingRoute(false);
      }
    };

    drawRoute();

    return () => {
      isCancelled = true;
    };
  }, [selectedStation, userLocation]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (routeCoordinates && routeCoordinates.length > 0) {
      routeLayerRef.current = L.polyline(routeCoordinates, {
        color: '#0f766e',
        weight: 5,
        opacity: 0.85,
        dashArray: '8 6',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
    }

    return () => {
      if (routeLayerRef.current) {
        map.removeLayer(routeLayerRef.current);
        routeLayerRef.current = null;
      }
    };
  }, [routeCoordinates]);

  if (!stationsWithDistance.length) {
    return (
      <div className="agil-card p-6">
        <h2 className="font-display font-semibold">Nearby stations</h2>
        <p className="mt-2 text-sm text-muted-foreground">No stations available right now.</p>
      </div>
    );
  }

  return (
    <div className="agil-card overflow-hidden p-0">
      <div className="border-b border-border p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold">Nearby stations</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your location is used to spotlight the closest AGIL stations.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-sm bg-secondary px-3 py-1 text-xs font-semibold text-primary">
            <LocateFixed className="h-3.5 w-3.5" />
            {stationsWithDistance.length} stations
            {userLocation ? ` • ${stationsWithDistance[0]?.distanceKm?.toFixed(1) ?? '—'} km to nearest` : ''}
          </div>
        </div>
        {geoError ? <p className="mt-2 text-sm text-muted-foreground">{geoError}</p> : null}
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="p-4">
          <div className="h-80 overflow-hidden rounded-md border border-border">
            <div ref={mapRef} className="h-full w-full" />
          </div>
        </div>

        <div className="border-t border-border p-4 lg:border-l lg:border-t-0">
          <div className="space-y-3">
            {stationsWithDistance.map((station) => {
              const isActive = station._id === selectedStation?._id;
              return (
                <button
                  key={station._id}
                  type="button"
                  onClick={() => handleSelectStation(station._id)}
                  className={`w-full rounded-md border p-3 text-left transition ${
                    isActive ? 'border-primary bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]' : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">{station.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{station.address}</p>
                    </div>
                    <MapPin className="mt-0.5 h-4 w-4 text-primary" />
                  </div>
                  <p className="mt-2 text-xs font-medium text-primary">
                    {station.distanceKm !== null ? `${station.distanceKm.toFixed(1)} km away` : 'Distance unavailable'}
                  </p>
                </button>
              );
            })}
          </div>

          {selectedStation && (
            <div className="mt-4 rounded-md border border-border bg-[color-mix(in_srgb,var(--bg-surface)_90%,transparent)] p-3">
              <p className="text-sm font-semibold text-foreground">{selectedStation.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{selectedStation.address}</p>
              {routeDistanceKm !== null ? (
                <p className="mt-2 text-xs font-medium text-primary">
                  {isLoadingRoute ? (
                    <span className="inline-flex items-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Calculating route...
                    </span>
                  ) : (
                    `Route distance: ${routeDistanceKm.toFixed(1)} km`
                  )}
                </p>
              ) : (
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                  {userLocation ? 'Route unavailable' : 'Enable location to see route'}
                </p>
              )}
              {selectedStation.coordinates && userLocation ? (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedStation.coordinates.lat},${selectedStation.coordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm text-primary"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Open in Google Maps</span>
                </a>
              ) : selectedStation.coordinates ? (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedStation.coordinates.lat},${selectedStation.coordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm text-primary"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Open in Google Maps</span>
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
