import { useEffect } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Keeps the bike in the middle of the map when its position changes.
function FollowBike({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom());
  }, [map, latitude, longitude]);

  return null;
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
        <CircleMarker
          center={[latitude, longitude]}
          radius={11}
          pathOptions={{ color: '#FFFFFF', weight: 3, fillColor: '#C8282B', fillOpacity: 1 }}
        />
        <FollowBike latitude={latitude} longitude={longitude} />
      </MapContainer>
    </div>
  );
}

export default BikeMap;
