// src/utils/geo.js
// Geolocation utility functions for RaktaDaan Nepal

/**
 * Haversine distance between two lat/lng points (in km)
 */
export function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Find the nearest available donor to a given location
 * Returns the donor object (or null) and the distance.
 */
export function findNearestDonor(donors, userLat, userLng, bloodFilter = "") {
  let nearest = null;
  let minDist = Infinity;

  donors.forEach((d) => {
    if (!d.available) return;
    if (!d.lat || !d.lng) return;
    if (bloodFilter && d.blood !== bloodFilter) return;
    const dist = haversineDistance(userLat, userLng, d.lat, d.lng);
    if (dist < minDist) {
      minDist = dist;
      nearest = d;
    }
  });

  return { donor: nearest, distance: nearest ? minDist : null };
}

/**
 * Validate that lat/lng are reasonable for Nepal
 */
export function isValidNepalCoord(lat, lng) {
  return lat >= 26.3 && lat <= 30.5 && lng >= 80.0 && lng <= 88.2;
}

/**
 * Format distance for display
 */
export function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}
