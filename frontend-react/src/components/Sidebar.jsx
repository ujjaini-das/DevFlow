
function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">✦</div>
                <h2>DevFlow</h2>
            </div>

            <p className="sidebar-label">WORKSPACE</p>

            <nav className="sidebar-nav">
                <a className="nav-link active" href="#dashboard">◈ Dashboard</a>
                <a className="nav-link" href="#projects">▦ Projects</a>
                <a className="nav-link" href="#tasks">✓ My Tasks</a>
            </nav>

            <div className="sidebar-bottom">
                <div className="profile-avatar">U</div>
                <div>
                    <strong>My Workspace</strong>
                    <p>Free plan</p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
