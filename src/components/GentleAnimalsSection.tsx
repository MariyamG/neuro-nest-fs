import React, { useState } from "react";
import "./GentleAnimalsSection.css";

const animalImages = [
  "https://images.pexels.com/photos/45201/kitty-cat-kitten-pet-45201.jpeg",
  "https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg",
  "https://images.pexels.com/photos/45170/kittens-cat-cat-puppy-rush-45170.jpeg",
  "https://images.pexels.com/photos/45170/kittens-cat-cat-puppy-rush-45170.jpeg",
  "https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg",
];

const getRandomAnimalUrl = () => {
  return animalImages[Math.floor(Math.random() * animalImages.length)];
};

const GentleAnimalsSection: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnimal = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = getRandomAnimalUrl();
      // Preload image to handle loading state
      const img = new window.Image();
      img.onload = () => {
        setImageUrl(url);
        setLoading(false);
      };
      img.onerror = () => {
        setError("Failed to load image. Please try again.");
        setLoading(false);
      };
      img.src = url;
    } catch (e) {
      setError("Failed to load image. Please try again.");
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchAnimal();
  }, []);

  return (
    <div className="gentle-animals-section">
      <div className="gentle-animals-title">Gentle Animals</div>
      <div className="gentle-animals-subtitle">
        Browse through adorable little animal for relaxation
      </div>
      <div className="gentle-animals-image-area">
        {loading ? (
          <div className="gentle-animals-loading">Loading...</div>
        ) : error ? (
          <div className="gentle-animals-error">{error}</div>
        ) : imageUrl ? (
          <img
            src={imageUrl}
            alt="Random relaxing image"
            className="gentle-animals-image"
          />
        ) : null}
      </div>
      <button className="gentle-animals-btn" onClick={fetchAnimal} disabled={loading}>
        More Cutties
      </button>
    </div>
  );
};

export default GentleAnimalsSection; 