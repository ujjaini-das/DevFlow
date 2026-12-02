
function ProjectCard({ name, description, progress, color, tasks }) {
    return (
        <div className={`project-card ${color}`}>
            <div className="project-card-top">
                <span className="project-symbol">✦</span>
                <span>{tasks} tasks</span>
            </div>

            <h3>{name}</h3>
            <p>{description}</p>

            <div className="progress-info">
                <span>Progress</span>
                <strong>{progress}%</strong>
            </div>

            <div className="progress-track">
                <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>
    );
}

export default ProjectCard;
