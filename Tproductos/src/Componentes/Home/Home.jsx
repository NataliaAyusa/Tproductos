
import Productos from '../Productos/Productos'
import Banner from '../Banner/Banner';

const Home = () => {
  return (
    <>
    <Banner /> 
    <div className="product-card-conteiner">
      <Productos />
    </div>
    </>
  )
}

export default Home