import React from 'react'
import { Outlet } from 'react-router'
import Navbar from '../Components/Navbar/Navbar'

function AppLayout() {
  return (
    <div className='app-shell'>
      <Navbar />
      <main className='app-main'>
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
