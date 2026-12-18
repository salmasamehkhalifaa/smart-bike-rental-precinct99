import client from './client';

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
  async updateProfile({ name, phone }) {
    return client.patch('/users/me', { full_name: name, phone_number: phone });
  },
  async getHistory(offset = 0) {
    const { data } = await client.get('/rentals/history', { params: { limit: 50, offset } });
    return data.rentals.map(ride => ({
      id: ride.rental_id, date: ride.start_time, endDate: ride.end_time,
      durationMinutes: ride.duration_minutes, distanceKm: ride.distance_km,
      endStation: ride.end_station_name, bike: ride.bike_id,
      cost: ride.total_cost, status: ride.status,
    }));
  },
};
