import React from 'react';
import Navbar from './components/Navbar';
import Login from './components/Login';
import { Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import CarDetails from './pages/CarDetails';
import Cars from './pages/Cars';
import MyBookings from './pages/MyBookings';
import Layout from './pages/owner/Layout'
import Dashboard from './pages/owner/Dashboard';
import AddCar from './pages/owner/AddCar';
import ManageCars from './pages/owner/ManageCars';
import ManageBookings from './pages/owner/ManageBookings';
import Footer from './components/Footer';
import Wishlist from './pages/Wishlist';
import { Toaster } from 'react-hot-toast';
import { useAppcontext } from './context/AppContext';

const App = () => {
  const { showLogin } = useAppcontext();
  const location = useLocation();
  const isOwnerPath = location.pathname.startsWith('/owner');

  return (
    <>
      <Toaster />

      {/* Login modal controlled by context */}
      {showLogin && <Login />}

      {/* Navbar visible only outside /owner */}
      {!isOwnerPath && <Navbar />}

      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/car-details/:id' element={<CarDetails />} />
        <Route path='/cars' element={<Cars />} />
        <Route path='/my-bookings' element={<MyBookings />} />
        <Route path='/wishlist' element={<Wishlist />} />


        <Route path='/owner' element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path='add-car' element={<AddCar />} />
          <Route path='manage-cars' element={<ManageCars />} />
          <Route path='manage-bookings' element={<ManageBookings />} />
        </Route>
      </Routes>

      {/* Footer visible only outside /owner */}
      {!isOwnerPath && <Footer />}
    </>
  );
};

export default App;
