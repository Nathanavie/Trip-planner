import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, LayersControl, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { TripData } from '../types';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customStopIcon = new L.Icon({
    iconUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23a78bfa" width="32" height="32"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

const startEndIcon = new L.Icon({
    iconUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2334d399" width="32" height="32"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm-2 9h4v-1h-4v1z"/></svg>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});


const MapUpdater: React.FC<{ tripData: TripData | null }> = ({ tripData }) => {
  const map = useMap();
  useEffect(() => {
    if (tripData && tripData.route.length > 0) {
      const bounds = L.latLngBounds(tripData.route.map(p => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    } else {
        map.setView([40, -95], 4); // Default US view
    }
  }, [tripData, map]);
  return null;
};

interface MapDisplayProps {
  tripData: TripData | null;
}

const MapDisplay: React.FC<MapDisplayProps> = ({ tripData }) => {
  const routePositions = tripData?.route.map(p => [p.lat, p.lng] as L.LatLngExpression) || [];
  
  return (
    <MapContainer center={[39.8283, -98.5795]} zoom={4} scrollWheelZoom={true} className="h-full w-full bg-gray-800" zoomControl={false}>
        <LayersControl position="topright">
            <LayersControl.BaseLayer checked name="Dark Mode">
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Street Map">
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
            </LayersControl.BaseLayer>
        </LayersControl>

        <ZoomControl position="bottomright" />
      
        <MapUpdater tripData={tripData} />
      
      {tripData && (
        <>
          <Polyline positions={routePositions} color="#4f46e5" weight={5} opacity={0.8} />
          
          {tripData.route.length > 0 && (
            <Marker position={tripData.route[0]} icon={startEndIcon}>
              <Popup><div className="font-bold">Start</div></Popup>
            </Marker>
          )}

          {tripData.stops.map((stop, index) => (
            <Marker key={index} position={stop.location} icon={customStopIcon}>
              <Popup>
                <div className="max-w-xs">
                    <h3 className="font-bold text-lg text-indigo-600 mb-1">{stop.name}</h3>
                    <p className="text-gray-700">{stop.description}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {tripData.route.length > 1 && (
            <Marker position={tripData.route[tripData.route.length - 1]} icon={startEndIcon}>
              <Popup><div className="font-bold">Destination</div></Popup>
            </Marker>
          )}
        </>
      )}
    </MapContainer>
  );
};

export default MapDisplay;