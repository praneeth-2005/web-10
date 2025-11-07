import { useState, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '12px'
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629 // Center of India
};

// Custom map styles for a modern look
const mapStyles = [
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#e9e9e9' }, { lightness: 17 }]
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }, { lightness: 20 }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.fill',
    stylers: [{ color: '#ffffff' }, { lightness: 17 }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#ffffff' }, { lightness: 29 }, { weight: 0.2 }]
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }, { lightness: 18 }]
  },
  {
    featureType: 'road.local',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }, { lightness: 16 }]
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }, { lightness: 21 }]
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#dedede' }, { lightness: 21 }]
  }
];

function HazardMap({ reports = [], onLocationSelect = null, selectedLocation = null }) {
  const [selectedReport, setSelectedReport] = useState(null);
  const [mapRef, setMapRef] = useState(null);

  const onMapLoad = useCallback((map) => {
    setMapRef(map);
  }, []);

  const handleMapClick = useCallback((e) => {
    if (onLocationSelect) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      onLocationSelect({ lat, lng });

      // Optionally get address using reverse geocoding
      if (window.google && mapRef) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
          if (status === 'OK' && results[0]) {
            onLocationSelect({ 
              lat, 
              lng, 
              address: results[0].formatted_address 
            });
          }
        });
      }
    }
  }, [onLocationSelect, mapRef]);

  return (
    <LoadScript googleMapsApiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={selectedLocation || defaultCenter}
        zoom={12}
        options={{
          styles: mapStyles,
          zoomControl: true,
          mapTypeControl: false,
          scaleControl: true,
          streetViewControl: false,
          rotateControl: false,
          fullscreenControl: true,
          disableDefaultUI: false
        }}
        onClick={handleMapClick}
        onLoad={onMapLoad}
      >
        {/* Show selected location marker if in selection mode */}
        {selectedLocation && onLocationSelect && (
          <Marker
            position={selectedLocation}
            animation={window.google?.maps.Animation.DROP}
          />
        )}

        {/* Show existing hazard reports */}
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={report.coordinates}
            onClick={() => setSelectedReport(report)}
            icon={{
              url: getMarkerIcon(report.status),
              scaledSize: new window.google.maps.Size(30, 30)
            }}
          />
        ))}

        {/* Info Window for selected report */}
        {selectedReport && (
          <InfoWindow
            position={selectedReport.coordinates}
            onCloseClick={() => setSelectedReport(null)}
          >
            <div className="info-window">
              <h5>{selectedReport.title}</h5>
              <p>{selectedReport.description}</p>
              {selectedReport.image && (
                <img 
                  src={selectedReport.image} 
                  alt="Hazard" 
                  style={{ 
                    width: '100%', 
                    maxWidth: '200px', 
                    borderRadius: '4px' 
                  }} 
                />
              )}
              <div className="mt-2">
                <span className={`badge bg-${getStatusColor(selectedReport.status)}`}>
                  {selectedReport.status}
                </span>
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </LoadScript>
  );
}

// Helper function to get marker icon based on status
function getMarkerIcon(status) {
  switch (status) {
    case 'pending':
      return '/markers/pending.png'; // You'll need to create these marker images
    case 'in-progress':
      return '/markers/in-progress.png';
    case 'resolved':
      return '/markers/resolved.png';
    default:
      return '/markers/default.png';
  }
}

// Helper function to get status color
function getStatusColor(status) {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'in-progress':
      return 'info';
    case 'resolved':
      return 'success';
    default:
      return 'secondary';
  }
}

export default HazardMap;