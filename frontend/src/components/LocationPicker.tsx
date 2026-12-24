import React, { useState } from 'react';
import { Loader2, LocateFixed, MapPin } from 'lucide-react';

interface LocationPickerProps {
  city: string;
  stateName: string;
  country: string;
  onChange: (next: { city: string; stateName: string; country: string }) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  city,
  stateName,
  country,
  onChange,
}) => {
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState('');

  const handleDetect = () => {
    setDetectError('');
    if (!navigator.geolocation) {
      setDetectError('Location detection is not supported in this browser.');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (!res.ok) throw new Error('Could not resolve address');
          const data = await res.json();
          const addr = data?.address || {};
          onChange({
            city: addr.city || addr.town || addr.village || addr.county || city,
            stateName: addr.state || stateName,
            country: addr.country || country,
          });
        } catch {
          setDetectError('Detected coordinates, but could not fetch city name. You can type it manually.');
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setDetectError('Location permission denied. Please enter your city, state, and country manually.');
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const mapQuery = [city, stateName, country].filter((v) => v && v.trim()).join(', ') || 'India';
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=11&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
          <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
          Location (manual or auto-detect)
        </span>
        <button
          type="button"
          onClick={handleDetect}
          disabled={detecting}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer disabled:opacity-50"
        >
          {detecting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5 text-[var(--accent)]" />
          )}
          <span>{detecting ? 'Detecting...' : 'Detect location'}</span>
        </button>
      </div>

      {detectError && (
        <p className="text-[11px] font-medium text-red-500">{detectError}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[10px] font-semibold text-[var(--text-muted)] mb-1">
            City
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => onChange({ city: e.target.value, stateName, country })}
            placeholder="e.g. Mumbai"
            className="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold text-[var(--text-muted)] mb-1">
            State / Region
          </label>
          <input
            type="text"
            value={stateName}
            onChange={(e) => onChange({ city, stateName: e.target.value, country })}
            placeholder="e.g. Maharashtra"
            className="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold text-[var(--text-muted)] mb-1">
            Country
          </label>
          <input
            type="text"
            value={country}
            onChange={(e) => onChange({ city, stateName, country: e.target.value })}
            placeholder="e.g. India"
            className="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
      </div>

      {/* Live Google Maps preview */}
      <div className="rounded-lg overflow-hidden border border-[var(--border-primary)] bg-[var(--bg-card-subtle)] h-36">
        <iframe
          title="Location map preview"
          src={mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
        />
      </div>
    </div>
  );
};
