import React from 'react'
import './Form.css'

function TextArea({
  name,
  label,
  value = '',
  onChange,
  maxLength,
  ...props
}) {
  return (
    <div className='form-field'>
      <label className='form-field__label' htmlFor={name}>
        {label}
      </label>
      <textarea
        className='form-field__textarea'
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        {...props}
      />
      {maxLength && (
        <span className='form-field__counter'>
          {value.length}/{maxLength}
        </span>
      )}
    </div>
  )
}

export default TextArea
