import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import TracksPage from './pages/TracksPage';
import LeaderboardPage from './pages/LeaderboardPage';
import UsersPage from './pages/UsersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function Layout() {
    return (
        <>
            <Header />
            <Outlet />
            <footer className="site-footer">
                <div className="footer-content">
                    <div>beamng touge</div>
                    <div>2026</div>
                </div>
            </footer>
        </>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="tracks" element={<TracksPage />} />
                    <Route path="leaderboard" element={<LeaderboardPage />} />
                    <Route path="users" element={<UsersPage />} />
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} /> {/* 2. Новий роут */}
                </Route>
            </Routes>
        </BrowserRouter>
    );
}