import React from 'react'
import { assets, dummyUserData } from '../../assets/assets'
import { Link } from 'react-router-dom';
import { useAppcontext } from '../../context/AppContext';

const NavbarOwner = () => {
    const {user}= useAppcontext()

  return (
    <div className='flex items-center justify-between px-6 md:px-10 py-4 tetx-gray-500 border-b border-bprderColor relative transition-all'>
      <Link to='/'>
      <img src={assets.logo} alt="" className='w-50 h-[100px]'/>
      </Link>
      <p>Welcome, {user?.name || "Owner"} 🌻 </p>
    </div>
  )
}

export default NavbarOwner
