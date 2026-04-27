import { useState, useEffect, useRef, useCallback } from 'react';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
let scriptLoaded = false;
let scriptLoading = false;
const readyCallbacks = [];

function loadGoogleMaps(cb) {
  if (scriptLoaded) { cb(); return; }
  readyCallbacks.push(cb);
  if (scriptLoading) return;
  scriptLoading = true;

  window.__gmapsReady = () => {
    scriptLoaded = true;
    readyCallbacks.forEach(fn => fn());
    readyCallbacks.length = 0;
  };

  const s = document.createElement('script');
  s.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places&callback=__gmapsReady`;
  s.async = true;
  s.defer = true;
  document.head.appendChild(s);
}

export default function LocationSearch({ value, onChange, error }) {
  const [query, setQuery] = useState(value?.name || '');
  const [predictions, setPredictions] = useState([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(scriptLoaded);
  const autocompleteRef = useRef(null);
  const mapDivRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!ready) loadGoogleMaps(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready && !autocompleteRef.current) {
      autocompleteRef.current = new window.google.maps.places.AutocompleteService();
    }
  }, [ready]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handler(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchPredictions = useCallback((input) => {
    if (!autocompleteRef.current || !input.trim()) { setPredictions([]); return; }
    autocompleteRef.current.getPlacePredictions({ input }, (results) => {
      setPredictions(results || []);
    });
  }, []);

  function handleInput(e) {
    const val = e.target.value;
    setQuery(val);
    setOpen(true);
    onChange(null); // clear until a place is selected
    fetchPredictions(val);
  }

  function selectPrediction(prediction) {
    setQuery(prediction.description);
    setPredictions([]);
    setOpen(false);

    // Resolve lat/lng via PlacesService
    if (!mapDivRef.current) mapDivRef.current = document.createElement('div');
    const svc = new window.google.maps.places.PlacesService(mapDivRef.current);
    svc.getDetails(
      { placeId: prediction.place_id, fields: ['geometry', 'formatted_address'] },
      (place, status) => {
        if (status === 'OK' && place?.geometry?.location) {
          onChange({
            name: place.formatted_address || prediction.description,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          });
        } else {
          onChange({ name: prediction.description, lat: null, lng: null });
        }
      }
    );
  }

  return (
    <div className="location-search-wrap" ref={wrapRef}>
      <input
        type="text"
        className={`modal-input${error ? ' input-error' : ''}`}
        placeholder="Search for a location…"
        value={query}
        onChange={handleInput}
        onFocus={() => predictions.length > 0 && setOpen(true)}
        autoComplete="off"
      />
      {open && predictions.length > 0 && (
        <ul className="location-dropdown">
          {predictions.map(p => (
            <li key={p.place_id} className="location-option" onMouseDown={() => selectPrediction(p)}>
              <span className="location-option-icon">📍</span>
              <span>
                <strong>{p.structured_formatting.main_text}</strong>
                {p.structured_formatting.secondary_text && (
                  <span className="location-option-secondary"> {p.structured_formatting.secondary_text}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
