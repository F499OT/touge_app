import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { trackService } from '../services/trackService';

export default function TracksPage() {
    const [tracks, setTracks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTracks = async () => {
            try {
                const data = await trackService.getAll();
                setTracks(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchTracks();
    }, []);

    return (
        <main className="page-container">
            <section>
                <h1 className="section-title">mountain passes</h1>
                <div className="track-list">
                    {loading && <div className="loader">loading tracks from server...</div>}
                    {error && <div className="error-notification">Failed to connect: {error}</div>}

                    {!loading && !error && tracks.map((track) => {
                        const dir = (track.direction || 'unk').toLowerCase();
                        const imgName = (track.name || '').toLowerCase().split(' ')[0];
                        const imageUrl = `src/assets/tracks/${imgName}.jpg`;

                        return (
                            <Link key={track.id} to={`/leaderboard?track_id=${track.id}`} className="track-card-link">
                                <article className="track-card">
                                    <img className="track-preview" src={imageUrl} alt={track.name} />
                                    <div className="track-body">
                                        <h2 className="track-name">{track.name.toLowerCase()}</h2>
                                        <div className="track-mode">
                                            <div className="track-tag">{dir}</div>
                                        </div>
                                        <div className="track-stats">
                                            <div className="track-stat">length<br />{track.length_km} km</div>
                                            <div className="track-stat">status<br />active</div>
                                        </div>
                                    </div>
                                </article>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}