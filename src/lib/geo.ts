export function watchGeo(
  onUpdate: (p: {
    lat: number;
    lon: number;
    acc: number;
    alt: number | null;
    heading: number | null;
    speed: number | null;
  }) => void,
  onError: (msg: string) => void,
): number | null {
  if (!('geolocation' in navigator)) {
    onError('Geolocalización no soportada.');
    return null;
  }
  return navigator.geolocation.watchPosition(
    (pos) => {
      onUpdate({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        acc: pos.coords.accuracy,
        alt: pos.coords.altitude,
        heading: pos.coords.heading,
        speed: pos.coords.speed,
      });
    },
    (err) => onError(err.message),
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
  );
}

export function clearGeo(id: number | null) {
  if (id != null && 'geolocation' in navigator) navigator.geolocation.clearWatch(id);
}
