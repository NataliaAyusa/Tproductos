import Banner from "../Banner/Banner";
import HomeSecciones from "./HomeSecciones";
import { useCart } from "../Context/CartContext";

const Home = () => {
  const { agregarAlCarrito } = useCart();

  return (
    <>
      <Banner />
      <HomeSecciones onAgregarAlCarrito={(alfajor) => agregarAlCarrito(alfajor, 1)} />
    </>
  );
};

export default Home;