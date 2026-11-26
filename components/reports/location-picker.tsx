
"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import {
  Crosshair,
  LoaderCircle,
  MapPin,
  LocateFixed,
  AlertCircle,
} from "lucide-react";

interface LocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (latitude: number, longitude: number) => void;
}

const DEFAULT_CENTER: [number, number] = [12.8797, 121.774];

function MapClickHandler({
  onChange,
}: {
  onChange: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onChange(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function MapController({
  position,
}: {
  position: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, Math.max(map.getZoom(), 16), {
        duration: 0.6,
      });
    }
  }, [map, position?.[0], position?.[1]]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [map]);

  return null;
}

export default function LocationPicker({
  latitude,
  longitude,
  onChange,
}: LocationPickerProps) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [mapKey] = useState(() => "report-location-map");

  const position: [number, number] | null =
    latitude !== null && longitude !== null
      ? [latitude, longitude]
      : null;

  function locateMe() {
    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location services."
      );
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        onChange(
          result.coords.latitude,
          result.coords.longitude
        );
        setLocating(false);
      },
      (error) => {
        const messages: Record<number, string> = {
          1: "Location permission was denied. Enable location access in your browser.",
          2: "Your current location is unavailable.",
          3: "The location request timed out. Please try again.",
        };

        setLocationError(
          messages[error.code] ?? "Unable to retrieve your location."
        );
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }

  return (
    <div className="overflow-hidden rounded-[22px] border border-[#E8E8E1] bg-white">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D2] text-[#99730C]">
            <MapPin size={21} />
          </span>

          <div>
            <h3 className="text-sm font-bold text-[#171717]">
              Pinpoint the problem
            </h3>
            <p className="mt-1 text-xs leading-5 text-[#85857D]">
              Tap the map or use your current location.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={locateMe}
          disabled={locating}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-xs font-bold text-white transition-colors hover:bg-[#333] disabled:opacity-60"
        >
          {locating ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <LocateFixed size={16} />
          )}
          {locating ? "Finding location..." : "Use my location"}
        </button>
      </div>

      <div className="relative h-[330px] w-full bg-[#F1F1EB] sm:h-[420px]">
        <MapContainer
          key={mapKey}
          center={position ?? DEFAULT_CENTER}
          zoom={position ? 16 : 5}
          scrollWheelZoom
          zoomControl
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          <MapClickHandler onChange={onChange} />
          <MapController position={position} />

          {position && (
            <>
              <CircleMarker
                center={position}
                radius={19}
                pathOptions={{
                  color: "#D6A817",
                  weight: 1,
                  fillColor: "#F2C230",
                  fillOpacity: 0.18,
                }}
              />

              <CircleMarker
                center={position}
                radius={9}
                pathOptions={{
                  color: "#FFFFFF",
                  weight: 3,
                  fillColor: "#171717",
                  fillOpacity: 1,
                }}
              />
            </>
          )}
        </MapContainer>

        <div className="pointer-events-none absolute bottom-4 left-4 z-[500] rounded-xl border border-[#E8E8E1] bg-white/95 px-3 py-2 shadow-sm backdrop-blur">
          <p className="flex items-center gap-2 text-[10px] font-semibold text-[#55554D]">
            <Crosshair size={13} className="text-[#A17D14]" />
            Tap to place your marker
          </p>
        </div>
      </div>

      <div className="border-t border-[#EEEEEA] bg-[#FAFAF8] p-4">
        {position ? (
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <MapPin size={16} />
            </span>

            <div className="min-w-0">
              <p className="text-xs font-bold text-emerald-800">
                Location selected
              </p>

              <p className="mt-1 break-all font-mono text-[11px] text-[#77776F]">
                {position[0].toFixed(6)}, {position[1].toFixed(6)}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF4D2] text-[#99730C]">
              <Crosshair size={16} />
            </span>

            <div>
              <p className="text-xs font-bold text-[#34342F]">
                Waiting for location
              </p>
              <p className="mt-1 text-[11px] text-[#85857D]">
                Select the exact location of the infrastructure issue.
              </p>
            </div>
          </div>
        )}

        {locationError && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {locationError}
          </div>
        )}
      </div>
    </div>
  );
}
