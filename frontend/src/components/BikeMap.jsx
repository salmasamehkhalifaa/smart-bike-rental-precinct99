import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, Pane, Popup, TileLayer, useMap } from 'react-leaflet';
import api from '../api/client.js';
import 'leaflet/dist/leaflet.css';

// Keeps the bike in the middle of the map when its position changes.
function FollowBike({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom());
  }, [map, latitude, longitude]);

  return null;
}

// Shows every station as a gold dot. Tap a dot to see its name and free bikes.
function StationMarkers() {
  const [stations, setStations] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    api.get('/stations', { signal: controller.signal })
      .then(({ data }) => setStations(data))
      .catch(() => {}); // Without stations, the bike and the map still work.
    return () => controller.abort();
  }, []);

  return stations.map((station) => (
    <CircleMarker
      key={station.station_id}
      center={[Number(station.latitude), Number(station.longitude)]}
      radius={8}
      pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#B8812A', fillOpacity: 1 }}
    >
      <Popup>
        <strong>{station.station_name}</strong>
        <br />
        {station.available_bikes} bikes available
      </Popup>
    </CircleMarker>
  ));
}

// BikeMap: OpenStreetMap with one marker at the bike's last GPS position.
function BikeMap({ latitude, longitude }) {
  return (
    <div className="ride-map" role="img" aria-label="Map showing the bike's position">
      <MapContainer center={[latitude, longitude]} zoom={16} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* Leaflet draws the bike at level 400, so the stations stay below it. */}
        <Pane name="stations" style={{ zIndex: 390 }}>
          <StationMarkers />
        </Pane>
        <CircleMarker
          center={[latitude, longitude]}
          radius={11}
          interactive={false}
          pathOptions={{ color: '#FFFFFF', weight: 3, fillColor: '#C8282B', fillOpacity: 1 }}
        />
        <FollowBike latitude={latitude} longitude={longitude} />
      </MapContainer>
    </div>
  );
}

export default BikeMap;
