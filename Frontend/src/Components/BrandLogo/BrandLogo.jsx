import React from 'react'
import { FaCheckDouble } from 'react-icons/fa6'
import '../Form/Form.css'

function BrandLogo() {
  return (
    <div className='form-brand'>
      <span className='form-brand__icon' aria-hidden='true'>
        <FaCheckDouble />
      </span>
      <span>TaskFlow</span>
    </div>
  )
}

export default BrandLogo
