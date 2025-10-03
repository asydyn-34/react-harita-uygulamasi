import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";


delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

const redIcon = new L.Icon({
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});


function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos((lat1 * Math.PI)/180) *
    Math.cos((lat2 * Math.PI)/180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  return d.toFixed(2);
}


const MapView = ({ position }) => {
  const map = useMap();
  if (position) map.setView(position, 15);
  return null;
};

const MapComponent = () => {
  const [markers, setMarkers] = useState([]);
  const [address, setAddress] = useState("");
  const [userPosition, setUserPosition] = useState([40.1956, 29.0437]); 

  
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setUserPosition([latitude, longitude]);
          setMarkers([{ address: "Mevcut Konum", position: [latitude, longitude] }]);
        },
        (err) => {
          console.warn("Konum alınamadı, varsayılan kullanılıyor", err);
          setMarkers([{ address: "Bursa Korupark AVM", position: userPosition }]);
        }
      );
    } else {
      setMarkers([{ address: "Bursa Korupark AVM", position: userPosition }]);
    }
  }, []);

  
  const handleShowAddress = async () => {
    if (!address) return;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.length > 0) {
        const newMarker = {
          address: address,
          position: [parseFloat(data[0].lat), parseFloat(data[0].lon)],
        };
        setMarkers([...markers, newMarker]);
        setAddress("");
      } else {
        alert("Adres bulunamadı 😢");
      }
    } catch (err) {
      console.error(err);
      alert("Bir hata oluştu");
    }
  };

  return (
    <div style={{ display: "flex", width: "100%" }}>
      <div style={{ flex: 1 }}>
  
        <div style={{ margin: "20px", textAlign: "center" }}>
          <input
            type="text"
            placeholder="Adres yazın..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyPress={(e) => { if (e.key === "Enter") handleShowAddress(); }}
            style={{ width: "300px", padding: "5px" }}
          />
          <button
            onClick={handleShowAddress}
            style={{ marginLeft: "10px", padding: "5px 10px" }}
          >
            Göster
          </button>
        </div>

        
        <MapContainer center={userPosition} zoom={15} style={{ height: "80vh", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers.map((m, idx) => (
            <Marker key={idx} position={m.position} icon={redIcon}>
              <Popup>{m.address}</Popup>
            </Marker>
          ))}
          <MapView position={markers[markers.length - 1]?.position || userPosition} />
        </MapContainer>
      </div>

      
      <div style={{ width: "250px", padding: "10px", borderLeft: "1px solid #ccc" }}>
        <h3>Adresler & Uzaklık</h3>
        <ul>
          {markers.map((m, idx) => (
            <li key={idx}>
              {m.address} - {getDistanceFromLatLonInKm(
                markers[0].position[0],
                markers[0].position[1],
                m.position[0],
                m.position[1]
              )} km
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MapComponent;
