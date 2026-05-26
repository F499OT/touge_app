import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recordService } from '../services/recordService';

function formatTime(ms) {
    if (!ms) return '--:--.---';
    const min = Math.floor(ms / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    const msec = ms % 1000;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}.${msec.toString().padStart(3, '0')}`;
}

export default function LeaderboardPage() {
    const [searchParams] = useSearchParams();
    const trackId = searchParams.get('track_id');

    const userSession = JSON.parse(localStorage.getItem('user') || '{}');
    const isAuthenticated = !!userSession.username;
    const isAdmin = userSession.role === 'admin' || userSession.isStaff === true;

    const [records, setRecords] = useState([]);
    const [trackName, setTrackName] = useState('loading...');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ modded: 'all', clean: false });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [carId, setCarId] = useState('');
    const [totalTimeMs, setTotalTimeMs] = useState('');
    const [weather, setWeather] = useState('clear');

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const data = await recordService.getByTrack(trackId, filters);
            setRecords(data);
            setTrackName(data[0]?.track_details?.name?.toLowerCase() || `track ${trackId}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!trackId) {
            setTrackName('unknown track');
            setError('Track identifier missing.');
            setLoading(false);
            return;
        }
        fetchRecords();
    }, [trackId, filters]);

    const handleDeleteRun = async (runId) => {
        if (window.confirm('Delete this telemetry record?')) {
            try {
                const response = await fetch(`http://127.0.0.1:8000/api/records/${runId}/`, {
                    method: 'DELETE',
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) throw new Error('Failed to delete');
                fetchRecords();
            } catch (err) {
                setError(err.message);
            }
        }
    };

    const handlePostNewRunSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            track: parseInt(trackId, 10),
            car: parseInt(carId, 10) || 1,
            total_time_ms: parseInt(totalTimeMs, 10),
            weather: weather,
            tire_compound: 'sport',
            is_lane_cutting: false,
            assist_abs: true,
            assist_esc: false
        };

        try {
            const response = await fetch('http://127.0.0.1:8000/api/records/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Failed to post run data');

            setIsModalOpen(false);
            setCarId('');
            setTotalTimeMs('');
            fetchRecords();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <main className="page-container">
            <section className="leaderboard">
                <div className="leaderboard-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h1 className="section-title" style={{ margin: 0 }}>leaderboard // {trackName}</h1>
                    {isAuthenticated && (
                        <button type="button" className="button-primary" onClick={() => setIsModalOpen(true)}>
                            + post new run
                        </button>
                    )}
                </div>

                <div className="filters">
                    <button type="button" className={`filter-button ${filters.modded === 'all' ? 'active' : ''}`} onClick={() => setFilters({ ...filters, modded: 'all' })}>all cars</button>
                    <button type="button" className={`filter-button ${filters.modded === 'false' ? 'active' : ''}`} onClick={() => setFilters({ ...filters, modded: 'false' })}>vanilla</button>
                    <button type="button" className={`filter-button ${filters.modded === 'true' ? 'active' : ''}`} onClick={() => setFilters({ ...filters, modded: 'true' })}>modded</button>
                    <button type="button" className={`filter-button ${filters.clean ? 'active' : ''}`} style={{ marginLeft: '20px' }} onClick={() => setFilters({ ...filters, clean: !filters.clean })}>clean run</button>
                </div>

                <div className="leaderboard-panel">
                    <div className="leaderboard-header grid-telemetry">
                        <div>pos</div><div>driver</div><div>car</div><div>s1</div><div>s2</div><div>s3</div><div>weather</div><div>tyres</div><div>assists</div><div>time</div>
                        {isAdmin && <div>actions</div>}
                    </div>
                    <div>
                        {loading && <div className="loader">fetching simulation telemetry...</div>}
                        {error && <div className="error-notification">{error}</div>}
                        {!loading && !error && records.map((rec, index) => {
                            const driver = rec.driver_details?.beamng_nickname || rec.driver_details?.username || 'unknown';
                            const car = rec.car_details ? `${rec.car_details.brand} ${rec.car_details.model_name}` : 'unknown';
                            const carClass = rec.car_details?.car_class_details?.name?.toLowerCase();
                            const assists = [rec.assist_abs && 'ABS', rec.assist_esc && 'ESC'].filter(Boolean).join(' ') || 'none';
                            const posStr = (index + 1).toString().padStart(2, '0');

                            return (
                                <div key={rec.id} className={`result-row ${index === 0 ? 'result-first' : ''} grid-telemetry`}>
                                    <div className="position">{posStr}</div>
                                    <div className="driver">{driver.toLowerCase()} {rec.is_lane_cutting && <span className="badge-cut">[CUT]</span>}</div>
                                    <div className="car-info">{car.toLowerCase()} {carClass && <span className="car-class-tag">{carClass}</span>}</div>
                                    <div>{formatTime(rec.sectors?.[0]?.sector_time_ms)}</div>
                                    <div>{formatTime(rec.sectors?.[1]?.sector_time_ms)}</div>
                                    <div>{formatTime(rec.sectors?.[2]?.sector_time_ms)}</div>
                                    <div>{(rec.weather || 'clear').toLowerCase()}</div>
                                    <div>{(rec.tire_compound || 'sport').toLowerCase()}</div>
                                    <div>{assists}</div>
                                    <div className="final-time">{formatTime(rec.total_time_ms)}</div>
                                    {isAdmin && (
                                        <div>
                                            <button
                                                type="button"
                                                className="filter-button"
                                                style={{ borderColor: '#ff3b30', color: '#ff3b30', padding: '6px 12px', fontSize: '12px' }}
                                                onClick={() => handleDeleteRun(rec.id)}
                                            >
                                                delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {isModalOpen && (
                <div className="modal" style={{ display: 'flex' }}>
                    <div className="modal-content">
                        <h2>add new run telemetry</h2>
                        <form onSubmit={handlePostNewRunSubmit}>
                            <input className="input" type="number" placeholder="car id (from db)" value={carId} onChange={(e) => setCarId(e.target.value)} required />
                            <input className="input" type="number" placeholder="total time in milliseconds" value={totalTimeMs} onChange={(e) => setTotalTimeMs(e.target.value)} required />
                            <select className="input" style={{ background: '#141414' }} value={weather} onChange={(e) => setWeather(e.target.value)}>
                                <option value="clear">clear</option>
                                <option value="rain">rain</option>
                                <option value="fog">fog</option>
                                <option value="night">night</option>
                            </select>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button type="submit" className="button-primary" style={{ flex: 1 }}>publish</button>
                                <button type="button" className="button-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}