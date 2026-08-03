import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import "../../styles/AddAnnoncePage.css"

function AddAnnoncePage() {
    const [titre, setTitre] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [prix, setPrix] = useState("");
    const [idCategorie, setIdCategorie] = useState("");
    const [categories, setCategories] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchCategorie = async () => {
            try {
                const reponse = await fetch("/api/categories.php");
                if (reponse.ok) {
                    const data = await reponse.json();
                    setCategories(data.categories || []);
                }
            } catch (err) {
                console.log("Erreur serveur: ", err);
            }
        }
        fetchCategorie();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        setIsSubmitting(true);
        const formData = new FormData();
        formData.append("titre", titre);
        formData.append("description", description);
        formData.append("prix", prix);
        formData.append("idCategorie", idCategorie);
        if (image) {
            formData.append("image", image);
        }

        try {
            const reponse = await fetch("/api/user/marketplace/addannonce.php", {
                method: 'POST',
                credentials: 'include',
                body: formData
            });

            const data = await reponse.json();

            if (reponse.ok) {
                // 1. Alerte de confirmation
                alert(data.message || "L'annonce a bien été ajoutée !");
                // 2. Redirection vers la marketplace
                navigate('/user/marketplace');
            } else {
                alert(data.error || "Une erreur est survenue lors de la création de l'annonce.");
            }
        } catch(err) {
            console.log("Erreur serveur: ", err);
            alert("Erreur de connexion au serveur.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="split-layout">
            {/* Colonne gauche — Branding + conseils de publication */}
            <div className="split-branding">
                <div className="branding-content">
                    <div className="brand-logo">MozikaHub</div>
                    <p className="brand-tagline">
                        Partagez votre instrument avec la communauté.
                        Une annonce bien rédigée trouve preneur plus vite.
                    </p>
                    <div className="brand-divider"></div>
                    <ul className="publish-tips">
                        <li>
                            <span className="tip-number">01</span>
                            <span className="tip-text">Un titre clair et précis</span>
                        </li>
                        <li>
                            <span className="tip-number">02</span>
                            <span className="tip-text">Une photo nette et bien éclairée</span>
                        </li>
                        <li>
                            <span className="tip-number">03</span>
                            <span className="tip-text">Une description détaillée de l'état</span>
                        </li>
                        <li>
                            <span className="tip-number">04</span>
                            <span className="tip-text">Un prix juste et réaliste</span>
                        </li>
                    </ul>
                </div>
                <div className="branding-footer">
                    <span>&copy; 2026 MozikaHub</span>
                </div>
            </div>

            {/* Colonne droite — Formulaire sans carte */}
            <div className="split-form">
                <div className="form-wrapper">
                    <div className="form-header">
                        <h2>Vendre un instrument</h2>
                        <p className="form-subtitle">
                            Remplissez les informations ci-dessous pour publier votre annonce.
                        </p>
                    </div>

                    <form className="add-annonce-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="titre">Titre de l'annonce</label>
                            <input
                                id="titre"
                                type="text"
                                value={titre}
                                onChange={(e) => setTitre(e.target.value)}
                                required
                                placeholder="Ex: Valiha traditionnelle en palissandre"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="categorie">Catégorie</label>
                            <select
                                id="categorie"
                                value={idCategorie}
                                onChange={(e) => setIdCategorie(e.target.value)}
                                required
                            >
                                <option value="">-- Choisir une catégorie --</option>
                                {
                                    categories.map((categorie) => (
                                        <option key={categorie.id_categorie} value={categorie.id_categorie}>
                                            {categorie.nom_categorie}
                                        </option>
                                    ))
                                }
                            </select>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="prix">Prix</label>
                                <input
                                    id="prix"
                                    type="number"
                                    value={prix}
                                    onChange={(e) => setPrix(e.target.value)}
                                    required
                                    placeholder="0"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="image">Photo</label>
                                <input
                                    id="image"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files)
                                            setImage(e.target.files[0]);
                                    }}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                required
                                placeholder="Décrivez l'état, l'origine, les particularités de l'instrument..."
                            />
                        </div>

                        <button type="submit" className="submit-btn" disabled={isSubmitting}>
                            {isSubmitting ? "Publication..." : "Publier l'annonce"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AddAnnoncePage;