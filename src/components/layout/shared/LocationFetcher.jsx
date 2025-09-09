import { useEffect, useState } from 'react';

const CurrentLocationLocality = () => {
  const [locality, setLocality] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedLocality = localStorage.getItem('userLocality');

    if (storedLocality) {
      setLocality(storedLocality);
      setLoading(false);
      return;
    }

    const fetchLocality = async (lat, lng) => {
      const apiKey = 'AIzaSyCZ1jixNYbSRM21Uq82a6KXNO_FSpLUwaQ'; // Replace with your actual API key
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`;

      try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.status === 'OK') {
          const localityComponent = data.results
            .flatMap(result => result.address_components)
            .find(component => component.types.includes('locality'));

          if (localityComponent) {
            const name = localityComponent.long_name;
            setLocality(name);
            localStorage.setItem('userLocality', name); // Save to localStorage
          } else {
            setLocality('Locality not found');
          }
        } else {
          setError('Geocoding API error: ' + data.status);
        }
      } catch (err) {
        setError('Failed to fetch geocoding data');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchLocality(latitude, longitude);
        },
        (geoError) => {
          setError('Geolocation error: ' + geoError.message);
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
      setLoading(false);
    }
  }, []);

  return (
    <div>      
      {loading && <p>Loading location...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && <p>{locality}</p>}
    </div>
  );
};

export default CurrentLocationLocality;
