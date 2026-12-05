import React from 'react'
import './Form.css'

function FormButton({ loading = false, disabled = false, loadingText = 'Cargando…', children }) {
  return (
    <button
      type='submit'
      className={`form-btn${loading ? ' form-btn--loading' : ''}`}
      disabled={loading || disabled}
    >
      {loading ? (
        <>
          <span className='form-btn__spinner' aria-hidden='true'></span>
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  )
}

export default FormButton
