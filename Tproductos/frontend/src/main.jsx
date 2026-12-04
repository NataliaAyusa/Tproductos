import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import Home from './Componentes/Home/Home.jsx'
import ListaProductos from './Componentes/ListaProductos/listaProductos.jsx'
import DetalleProducto from './Componentes/DetalleProducto/DetalleProducto.jsx'
import Info from './Componentes/Info/Info.jsx'
import Carrito from './Componentes/Carrito/Carrito.jsx'
import Admin from './Componentes/Admin/Admin.jsx'
import './index.css'
import Login from './Componentes/Admin/Login.jsx'
import RutaProtegida from './Componentes/RutaProtegida.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: '/Productos',
        element: <ListaProductos />,
      },
      {
        path: '/alfajores/:id',
        element: <DetalleProducto />,
      },
      {
        path: '/Info',
        element: <Info />,
      },
      {
        path: '/Carrito',
        element: <Carrito />,
      },
      {
        path: "Admin",
        element: (
          <RutaProtegida>
            <Admin />
          </RutaProtegida>
        ),
      },
      {
        path: '/Login',
        element: <Login />,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);