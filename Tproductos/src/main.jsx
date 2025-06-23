import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter,RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import Home from './Componentes/Home/Home.jsx'
import DetalleProducto from './Componentes/DetalleProducto/DetalleProducto.jsx'
import './index.css'
import Info from './Componentes/Info/Info.jsx'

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
        path: '/producto/:id', 
        element: <DetalleProducto />, 
      },
      {
        path:'/Info',
        element: <Info />
      }
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);