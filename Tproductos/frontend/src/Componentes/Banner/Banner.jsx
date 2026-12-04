import { useNavigate } from 'react-router-dom';
import './Banner.css';

const Banner = () => {
  const navigate = useNavigate();

  const handleComprarAhora = () => {
    navigate('/catalogo');
  };

  return (
    <div className="banner-container">
      <div className="banner-card">
        <div className="banner-left">
          <img
            className="banner-img"
            src="/images/alfajor_giga.png"
            alt="Alfajor Giga"
          />
        </div>

        <div className="banner-right">
          <div className="guinness-badge">
            <img
              src="/images/record_guinnes.webp"
              alt="Guinness World Records"
              className="logo-guinness"
            />
            <span>RÉCORD GUINNESS</span>
          </div>

          <h1>GIGA by Spreen</h1>
          <h2>El alfajor más grande del mundo</h2>

          <button
            type="button"
            className="banner-btn-comprar"
            onClick={handleComprarAhora}
          >
            Comprar ahora
          </button>
        </div>
      </div>
    </div>
  );
};

export default Banner;