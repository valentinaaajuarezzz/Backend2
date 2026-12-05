import React, { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router'
import { FaBars, FaCheckDouble, FaFolderOpen, FaListCheck, FaRightFromBracket, FaXmark } from 'react-icons/fa6'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  let userName = ''
  try {
    const rawUser = localStorage.getItem('auth_user')
    if (rawUser) {
      userName = JSON.parse(rawUser)?.nombre || ''
    }
  } catch {
    userName = ''
  }

  function handleLogout() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    navigate('/login')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className='navbar'>
      <div className='navbar__inner'>
        <Link className='navbar__brand' to='/tasks' onClick={closeMenu}>
          <span className='navbar__brand-icon' aria-hidden='true'>
            <FaCheckDouble />
          </span>
          <span>TaskFlow</span>
        </Link>

        <button
          type='button'
          className='navbar__toggle'
          aria-label={menuOpen ? 'Cerrar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <FaXmark /> : <FaBars />}
        </button>

        <div className={`navbar__menu${menuOpen ? ' navbar__menu--open' : ''}`}>
          <nav className='navbar__links' aria-label='Navegacion principal'>
            <NavLink
              to='/tasks'
              onClick={closeMenu}
              className={({ isActive }) => `navbar__link${isActive ? ' navbar__link--active' : ''}`}
            >
              <FaListCheck />
              <span>Tareas</span>
            </NavLink>
            <NavLink
              to='/categories'
              onClick={closeMenu}
              className={({ isActive }) => `navbar__link${isActive ? ' navbar__link--active' : ''}`}
            >
              <FaFolderOpen />
              <span>Categorías</span>
            </NavLink>
          </nav>

          <div className='navbar__user-area'>
            {userName && <span className='navbar__user-name'>Hola, {userName}</span>}
            <button type='button' className='navbar__logout' onClick={handleLogout}>
              <FaRightFromBracket />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
