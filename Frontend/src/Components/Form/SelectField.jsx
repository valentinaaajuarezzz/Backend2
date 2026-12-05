import React from 'react'
import './Form.css'

function SelectField({
  name,
  label,
  value,
  onChange,
  options = [],
  placeholder,
  ...props
}) {
  return (
    <div className='form-field'>
      <label className='form-field__label' htmlFor={name}>
        {label}
      </label>
      <select
        className='form-field__select'
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        {...props}
      >
        {placeholder && <option value=''>{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default SelectField
