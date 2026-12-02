
function StatCard({ title, value, icon, color }) {
    return (
        <div className={`stat-card ${color}`}>
            <div className="stat-card-top">
                <span>{title}</span>
                <span className="stat-icon">{icon}</span>
            </div>
            <h2>{value}</h2>
        </div>
    );
}

export default StatCard;

