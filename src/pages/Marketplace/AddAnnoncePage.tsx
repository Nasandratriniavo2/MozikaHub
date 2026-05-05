import { useState, useEffect } from 'react'
import "../../styles/AddAnnoncePage.css"

function AddAnnoncePage() {
    const [titre, setTitre] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [prix, setPrix] = useState("");
    const [idCategorie, setIdCategorie] = useState("");
    const [categories, setCategories] = useState([]);

    //Charge les categories depuis la bdd
    useEffect(() => {
        const fetchCategorie = async () => {
            try {
                const reponse = await fetch("/api/categories.php");
                if (reponse.ok) {
                    const data = await reponse.json();
                    console.log("Categorie: ", data.categories);
                    setCategories(data.categories);
                }
            } catch (err) {
                console.log("Erreur serveur: ", err);
            }
        }
        fetchCategorie();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        //Envoyer les donner mais pas en json vu qu'on a un fichier binaire(l'image)

        //L'objet formData nous permettra d'envoyer des fichiers(ici l'image)
        const formData = new FormData();
        formData.append("titre", titre);    
        formData.append("description", description);
        formData.append("prix", prix);
        formData.append("idCategorie", idCategorie);
        if (image) {
            formData.append("image", image);
            console.log("L'image n'est pas null!!");
        }

        //Envoyer les données au back pour ajouter l'annonce dans la bdd
        try {
            const reponse = await fetch("/api/user/addannonce", {
                method: 'POST',
                credentials: 'include', 
                body: formData
            });

            if (reponse.ok) {
                console.log("Annonce publié");
            }
        } catch(err) {
            console.log("Erreur serveur: ", err);
        }
    };

    return (
        <div className="add-annonce-container">
            <form className="add-annonce-form" onSubmit={handleSubmit}>
                <h2>Vendre un instrument</h2>

                <div className="form-group">
                    <label>Titre de l'annonce</label>
                    <input 
                        type="text" 
                        value={titre} 
                        onChange={(e) => setTitre(e.target.value)} 
                        required 
                    />
                </div>

                <div className="form-group">
                    <label>Catégorie</label>
                    
                    <select 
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

                <div className="form-group">
                    <label>URL de l'image</label>
                    <input 
                        type="file"  
                        onChange={(e) => {
                            if (e.target.files)
                                setImage(e.target.files[0]); // Stocke le fichier lui-même 
                        }} 
                        placeholder="Lien de la photo"
                    />
                </div>

                <div className="form-group">
                    <label>Prix (Ar)</label>
                    <input 
                        type="number" 
                        value={prix} 
                        onChange={(e) => setPrix(e.target.value)} 
                        required 
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        rows={4}
                        required
                    />
                </div>

                <button type="submit" className="submit-btn">
                    Publier l'annonce
                </button>
            </form>
        </div>
    );
}

export default AddAnnoncePage;