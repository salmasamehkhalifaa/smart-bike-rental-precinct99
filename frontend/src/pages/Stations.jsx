import { useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import './Stations.css';

const filters = [
  { value: 'all', label: 'All stations' },
  { value: 'available', label: 'Bikes available' },
  { value: 'empty', label: 'No available bikes' },
];

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function Stations() {
  const [stations, setStations] = useState([]);
  const [stationsLoading, setStationsLoading] = useState(true);
  const [stationsError, setStationsError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [bikes, setBikes] = useState([]);
  const [bikesLoading, setBikesLoading] = useState(false);
  const [bikesError, setBikesError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadStations() {
      setStationsLoading(true);
      setStationsError('');

      try {
        const { data } = await api.get('/stations', {
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid stations response.');
        }

        setStations(data);
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') {
          setStationsError(
            getErrorMessage(error, 'Unable to load stations. Please try again.')
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setStationsLoading(false);
        }
      }
    }

    loadStations();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (selectedStationId === null) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadBikes() {
      setBikesLoading(true);
      setBikesError('');

      try {
        const { data } = await api.get(
          `/stations/${encodeURIComponent(selectedStationId)}/bikes`,
          { signal: controller.signal }
        );

        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid bikes response.');
        }

        setBikes(data);
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') {
          setBikes([]);
          setBikesError(
            getErrorMessage(error, 'Unable to load bikes for this station.')
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setBikesLoading(false);
        }
      }
    }

    loadBikes();

    return () => controller.abort();
  }, [selectedStationId]);

  const filteredStations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return stations.filter((station) => {
      const availableBikes = Number(station.available_bikes) || 0;
      const matchesSearch =
        !query ||
        String(station.station_name).toLocaleLowerCase().includes(query) ||
        String(station.station_id).includes(query) ||
        String(station.zone_id).includes(query);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'available' && availableBikes > 0) ||
        (filter === 'empty' && availableBikes === 0);

      return matchesSearch && matchesFilter;
    });
  }, [filter, search, stations]);

  const selectedStation = filteredStations.find(
    (station) => String(station.station_id) === String(selectedStationId)
  );
  const totalAvailableBikes = stations.reduce(
    (total, station) => total + (Number(station.available_bikes) || 0),
    0
  );

  return (
    <section className="stations-page" aria-labelledby="stations-title">
      <header className="stations-heading">
        <div>
          <p className="stations-eyebrow">Smart Bike Rental</p>
          <h1 id="stations-title">Find a station</h1>
          <p className="stations-intro">
            Search nearby stations and see which bikes are ready to ride.
          </p>
        </div>
        <div className="stations-summary" aria-label="Station availability">
          <div className="stations-summary-card">
            <span className="stations-summary-value">{stations.length}</span>
            <span className="stations-summary-label">Stations</span>
          </div>
          <div className="stations-summary-card">
            <span className="stations-summary-value">{totalAvailableBikes}</span>
            <span className="stations-summary-label">Bikes available</span>
          </div>
        </div>
      </header>

      <div className="stations-toolbar">
        <label className="station-search">
          <span>Search stations</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, station ID, or zone"
          />
        </label>
        <div className="station-filters" aria-label="Filter stations">
          {filters.map((option) => (
            <button
              key={option.value}
              type="button"
              className={filter === option.value ? 'is-active' : ''}
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {stationsError && (
        <div className="stations-message stations-message-error" role="alert">
          {stationsError}
        </div>
      )}

      <div className="stations-layout">
        <section className="station-list" aria-label="Stations">
          <div className="station-list-heading">
            <h2>Stations</h2>
            {!stationsLoading && (
              <span>
                {filteredStations.length} of {stations.length}
              </span>
            )}
          </div>

          {stationsLoading ? (
            <p className="stations-message" role="status">
              Loading stations…
            </p>
          ) : stationsError ? (
            <p className="stations-message">
              Station data could not be loaded.
            </p>
          ) : filteredStations.length === 0 ? (
            <p className="stations-message">
              {stations.length === 0
                ? 'No stations are available yet.'
                : 'No stations match your search and filters.'}
            </p>
          ) : (
            <div className="station-cards">
              {filteredStations.map((station) => {
                const stationId = String(station.station_id);
                const availableBikes = Number(station.available_bikes) || 0;
                const isSelected =
                  stationId === String(selectedStationId);

                return (
                  <button
                    key={stationId}
                    type="button"
                    className={`station-card${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedStationId(stationId)}
                  >
                    <span className="station-card-topline">
                      <span className="station-card-name">
                        {station.station_name}
                      </span>
                      <span
                        className={`station-availability${
                          availableBikes === 0 ? ' is-empty' : ''
                        }`}
                      >
                        {availableBikes} available
                      </span>
                    </span>
                    <span className="station-card-meta">
                      Station {stationId} · Zone {station.zone_id}
                    </span>
                    <span className="station-card-capacity">
                      Capacity:{' '}
                      {station.capacity === null
                        ? 'Not set'
                        : `${station.capacity} bike slots`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section
          className="station-details"
          aria-labelledby="station-details-title"
          aria-live="polite"
        >
          {!selectedStation ? (
            <div className="station-details-empty">
              <span className="station-details-icon" aria-hidden="true">
                +
              </span>
              <h2 id="station-details-title">Available bikes</h2>
              <p>Select a station to see its available bikes.</p>
            </div>
          ) : (
            <>
              <div className="station-details-heading">
                <div>
                  <p className="stations-eyebrow">Station {selectedStation.station_id}</p>
                  <h2 id="station-details-title">
                    {selectedStation.station_name}
                  </h2>
                </div>
                <span className="station-details-count">
                  {Number(selectedStation.available_bikes) || 0} bikes
                </span>
              </div>
              <div className="station-facts">
                <div>
                  <span>Capacity</span>
                  <strong>
                    {selectedStation.capacity === null
                      ? 'Not set'
                      : `${selectedStation.capacity} bike slots`}
                  </strong>
                </div>
                <div>
                  <span>Zone</span>
                  <strong>{selectedStation.zone_id}</strong>
                </div>
              </div>

              <h3 className="available-bikes-title">Available bikes</h3>
              {bikesLoading ? (
                <p className="stations-message" role="status">
                  Loading available bikes…
                </p>
              ) : bikesError ? (
                <p className="stations-message stations-message-error" role="alert">
                  {bikesError}
                </p>
              ) : bikes.length === 0 ? (
                <p className="stations-message">
                  No available bikes at this station right now.
                </p>
              ) : (
                <ul className="available-bike-list">
                  {bikes.map((bike) => (
                    <li className="available-bike-card" key={bike.bike_id}>
                      <span className="bike-icon" aria-hidden="true">
                        B
                      </span>
                      <span className="bike-info">
                        <strong>Bike {bike.bike_id}</strong>
                        <span>Ready to ride</span>
                      </span>
                      <span className="bike-battery">
                        <span>Battery</span>
                        <strong>{bike.battery_level}%</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </div>
    </section>
  );
}

export default Stations;
