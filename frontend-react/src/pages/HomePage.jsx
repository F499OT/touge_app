import { Link } from 'react-router-dom';

export default function HomePage() {
    return (
        <main>
            <section className="hero">
                <div className="hero-grid">
                    <div>
                        <h1 className="hero-title">beamng touge leaderboards</h1>
                        <p className="text-muted">record your downhill and uphill runs</p>
                        <div className="hero-buttons">
                            <Link className="button-primary" to="/tracks">
                                view tracks
                            </Link>
                        </div>
                    </div>
                    <div>
                        <img
                            src="src/assets/hero.jpg"
                            alt="Touge mountain pass asphalt road backdrop"
                        />
                    </div>
                </div>
            </section>
        </main>
    );
}