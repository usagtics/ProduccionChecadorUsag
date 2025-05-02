import { useState, useEffect } from "react";

export const useGeolocation = () => {
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
        },
        (err) => {
          setError("Error al obtener la ubicación");
        }
      );
    } else {
      setError("Geolocalización no soportada en este navegador");
    }
  }, []);

  return { latitude, longitude, error };
};
