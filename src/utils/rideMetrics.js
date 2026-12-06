// Ride calculations: distance, CO2 savings, calories and cost.
// Pure functions (no database), so they are easy to test on their own.

// Assumptions, kept in one place so the team can change them.
const RIDE_CONSTANTS = {
    // Average CO2 a petrol car emits per km; riding a bike avoids it.
    CO2_SAVED_G_PER_KM: 120,
    // Average calories burned per km of casual cycling (about 70 kg rider).
    CALORIES_PER_KM: 30,
    // Matches the seed data: 20 minutes = 20.00 EGP.
    PRICE_PER_MINUTE: 1.0,
    // Every started ride is charged at least one minute.
    MIN_BILLED_MINUTES: 1
};

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
    return (degrees * Math.PI) / 180;
}

// Great-circle distance in km between two { latitude, longitude } points.
function haversineKm(a, b) {
    const lat1 = toRadians(Number(a.latitude));
    const lat2 = toRadians(Number(b.latitude));
    const dLat = lat2 - lat1;
    const dLon = toRadians(Number(b.longitude) - Number(a.longitude));

    const h = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Total distance in km along an ordered list of GPS points.
function pathDistanceKm(points) {
    let total = 0;
    for (let i = 1; i < points.length; i += 1) {
        total += haversineKm(points[i - 1], points[i]);
    }
    return total;
}

function round2(value) {
    return Math.round(value * 100) / 100;
}

// Whole minutes between two dates, rounded up (a started minute counts).
function durationMinutes(startTime, endTime) {
    const ms = new Date(endTime) - new Date(startTime);
    return Math.max(0, Math.ceil(ms / 60000));
}

// Everything stored on a finished rental, from the path and the duration.
function calculateRideMetrics(points, minutes) {
    const distanceKm = round2(pathDistanceKm(points));
    const billedMinutes = Math.max(minutes, RIDE_CONSTANTS.MIN_BILLED_MINUTES);

    return {
        distance_km: distanceKm,
        co2_saved_g: round2(distanceKm * RIDE_CONSTANTS.CO2_SAVED_G_PER_KM),
        calories_burned: round2(distanceKm * RIDE_CONSTANTS.CALORIES_PER_KM),
        total_cost: round2(billedMinutes * RIDE_CONSTANTS.PRICE_PER_MINUTE)
    };
}

module.exports = {
    RIDE_CONSTANTS,
    haversineKm,
    pathDistanceKm,
    durationMinutes,
    calculateRideMetrics
};
