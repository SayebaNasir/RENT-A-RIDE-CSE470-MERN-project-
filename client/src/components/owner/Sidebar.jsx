import React, { useState } from 'react'
import { toast } from 'react-hot-toast';
import { assets, ownerMenuLinks } from '../../assets/assets'
import { NavLink, useLocation } from 'react-router-dom';
import { useAppcontext } from '../../context/AppContext';

const Sidebar = () => {
  const { user, axios, fetchUser } = useAppcontext()
  const location = useLocation();
  const [image, setImage] = useState(null);

  const updateImage = async () => {
    if (!image) return toast.error("No image selected!");
    
    try {
      const formData = new FormData()
      formData.append('image', image)

      // Added headers for file upload
      const { data } = await axios.post('/api/owner/update-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (data.success) {
        fetchUser()
        toast.success(data.message)
        setImage(null) // reset image
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  };

  return (
    <div className='relative min-h-screen md:flex flex-col items-center pt-8 max-w-13 md:max-w-60 w-full border-r border-borderColor text-sm'>

      {/* Profile Image Upload */}
      <div className='group relative'>
        <label htmlFor="image">
          <img
            src={image ? URL.createObjectURL(image) : user?.image || "https://images.unsplash.com/photo-1612831455544-5a3b77c3dbfc"}
            alt="profile"
            className="w-24 h-24 rounded-full object-cover"
          />
          <input
            type="file"
            id='image'
            accept="image/*"
            hidden
            onChange={e => setImage(e.target.files[0])}
          />
          <div className='absolute hidden top-0 right-0 left-0 bottom-0 bg-black/10 rounded-full group-hover:flex items-center justify-center cursor-pointer'>
            <img src={assets.edit_icon} alt="edit"/>
          </div>
        </label>

        {/* Save Button */}
        {image && (
          <button
            className='absolute -top-7 right-5 flex p-2 gap-1 bg-primary/10 text-primary cursor-pointer rounded'
            onClick={updateImage} >
            Save
            <img src={assets.check_icon} width={13} alt=""/>
          </button>
        )}
      </div>

      <p className='mt-2 text-base max-md:hidden'>{user?.name}</p>

      {/* Sidebar Menu */}
      <div className='w-full'>
        {ownerMenuLinks.map((link, index) => (
          <NavLink
            key={index}
            to={link.path}
            className={`relative flex items-center gap-2 w-full py-3 pl-4 first:mt-6 ${
              link.path === location.pathname ? 'bg-primary/10 text-primary' : 'text-gray-600'
            }`}
          >
            <img
              src={link.path === location.pathname ? link.coloredIcon : link.icon}
              alt="menu icon"
            />
            <span className='max-md:hidden'>{link.name}</span>
            {link.path === location.pathname && (
              <div className='bg-primary w-1.5 h-8 rounded-l right-0 absolute'></div>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
