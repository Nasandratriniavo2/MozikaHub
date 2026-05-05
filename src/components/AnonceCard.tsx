import '../styles/AnnonceCard.css'

function AnnonceCard({ donnees }) {
    const imageSource = donnees.image ? `/uploads/${donnees.image}` : "/placeholder-instrument.jpg";

    return (
        <div className="annonce-card">
            <div className="card-image">
                <img src={imageSource} alt={donnees.titre} />
            </div>
            <div className="card-content">
                <span className="category-badge">Instrument</span>
                <h4 title={donnees.titre}>{donnees.titre}</h4>
                
            <p className="description">
                {donnees.description}
            </p>

            <p className="price">
                {donnees.prix} <span>Ar</span>
            </p>
            </div>
        </div>
    );
}

export default AnnonceCard;
