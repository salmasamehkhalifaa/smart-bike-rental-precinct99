import client from './client';

export const PAGE_SIZE = 50;

export const riderApi = {
  async getProfile() {
    const [profile, stats] = await Promise.all([
      client.get('/users/me'),
      client.get('/users/me/stats'),
    ]);
    return {
      name: profile.data.full_name,
      email: profile.data.giu_email,
      phone: profile.data.phone_number,
      stats: {
        totalRides: stats.data.total_rides,
        distanceKm: stats.data.total_distance_km,
        co2Kg: stats.data.total_co2_saved_g == null ? null : stats.data.total_co2_saved_g / 1000,
        calories: stats.data.total_calories_burned,
      },
    };
  },
  // Send only the fields that changed, so an unchanged phone is not validated again.
  async updateProfile(changes) {
    return client.patch('/users/me', changes);
  },
  async getHistory(offset = 0) {
    const { data } = await client.get('/rentals/history', {
      // One extra ride tells us whether there is another page.
      params: { limit: PAGE_SIZE + 1, offset },
    });
    const rides = data.rentals.slice(0, PAGE_SIZE).map(ride => ({
      id: ride.rental_id, date: ride.start_time, endDate: ride.end_time,
      durationMinutes: ride.duration_minutes, distanceKm: ride.distance_km,
      endStation: ride.end_station_name, bike: ride.bike_id,
      cost: ride.total_cost, status: ride.status,
    }));
    return { rides, hasMore: data.rentals.length > PAGE_SIZE };
  },
};
