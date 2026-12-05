import React, { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FaArrowLeft } from 'react-icons/fa6'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { createCategory, getCategoryById, updateCategory } from '../../services/categoryService'
import TextField from '../../Components/Form/TextField'
import TextArea from '../../Components/Form/TextArea'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import '../Dashboard.css'

function CategoryFormScreen() {
  const { category_id } = useParams()
  const isEditing = Boolean(category_id)
  const navigate = useNavigate()

  const { formState, setFormState, handleChangeInput } = useForm({
    nombre: '',
    descripcion: '',
    color: '#481A54'
  })

  const { loading: loadingDetail, error: detailError, sendRequest: sendDetailRequest } = useRequest()
  const { loading, error, sendRequest } = useRequest()

  useEffect(() => {
    if (isEditing) {
      sendDetailRequest(async () => {
        const res = await getCategoryById(category_id)
        const category = res?.data?.category
        if (category) {
          setFormState({
            nombre: category.nombre || '',
            descripcion: category.descripcion || '',
            color: category.color || '#481A54'
          })
        }
        return res
      })
    }
  }, [category_id, isEditing, sendDetailRequest, setFormState])

  async function handleSubmit(event) {
    event.preventDefault()
    const res = await sendRequest(() => {
      if (isEditing) {
        return updateCategory(category_id, formState)
      }
      return createCategory(formState)
    })

    if (res) {
      navigate('/categories')
    }
  }

  return (
    <section>
      <div className='page-header'>
        <Link className='btn btn--secondary' to='/categories'>
          <FaArrowLeft />
          <span>Volver a categorías</span>
        </Link>
      </div>

      <div className='form-card form-card--embedded'>
        <h1 className='form-title'>{isEditing ? 'Editar categoría' : 'Nueva categoría'}</h1>
        <p className='form-subtitle'>
          {isEditing
            ? 'Actualizá el nombre, descripción o color de la categoría'
            : 'Creá una categoría para agrupar tus tareas'}
        </p>

        {loadingDetail && <Alert type='info'>Cargando datos de la categoría…</Alert>}
        {detailError && !loadingDetail && <Alert type='error'>{detailError}</Alert>}

        {!loadingDetail && !detailError && (
          <form className='form-stack' onSubmit={handleSubmit}>
            <TextField
              name='nombre'
              label='Nombre:'
              type='text'
              value={formState.nombre}
              onChange={handleChangeInput}
              maxLength={40}
              required
            />

            <TextArea
              name='descripcion'
              label='Descripción (opcional):'
              value={formState.descripcion}
              onChange={handleChangeInput}
              maxLength={200}
              rows={3}
            />

            <TextField
              name='color'
              label='Color identificador:'
              type='color'
              value={formState.color}
              onChange={handleChangeInput}
            />

            {error && !loading && <Alert type='error'>{error}</Alert>}

            <FormButton loading={loading} loadingText='Guardando…'>
              {isEditing ? 'Guardar cambios' : 'Crear categoría'}
            </FormButton>
          </form>
        )}
      </div>
    </section>
  )
}

export default CategoryFormScreen
