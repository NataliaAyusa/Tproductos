
import './Banner.css';

const Banner = () => {
  return (
    <div className="banner-container">
      <div className="banner-card">
        
        
        <div className="banner-left">
          <img className="banner-img" src="/images/alfajor_giga.png" alt="Alfajor Giga" />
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
        </div>

      </div>
    </div>
  );
};

export default Banner;