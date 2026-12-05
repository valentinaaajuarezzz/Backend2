import React, { useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { FaArrowLeft } from 'react-icons/fa6'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { getAllCategories } from '../../services/categoryService'
import { createTask, getTaskById, updateTask } from '../../services/taskService'
import TextField from '../../Components/Form/TextField'
import TextArea from '../../Components/Form/TextArea'
import SelectField from '../../Components/Form/SelectField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import '../Dashboard.css'

function TaskFormScreen() {
  const { task_id } = useParams()
  const [searchParams] = useSearchParams()
  const initialCategoryId = searchParams.get('category_id') || ''
  const isEditing = Boolean(task_id)
  const navigate = useNavigate()

  const { formState, setFormState, handleChangeInput } = useForm({
    titulo: '',
    descripcion: '',
    estado: 'pendiente',
    prioridad: 'media',
    fecha_limite: '',
    fk_id_categoria: initialCategoryId
  })

  const {
    loading: loadingCategories,
    response: categoriesResponse,
    error: categoriesError,
    sendRequest: sendCategoriesRequest
  } = useRequest()
  const { loading: loadingDetail, error: detailError, sendRequest: sendDetailRequest } = useRequest()
  const { loading, error, sendRequest } = useRequest()

  useEffect(() => {
    sendCategoriesRequest(() => getAllCategories())
  }, [sendCategoriesRequest])

  useEffect(() => {
    if (isEditing) {
      sendDetailRequest(async () => {
        const res = await getTaskById(task_id)
        const task = res?.data?.task
        if (task) {
          setFormState({
            titulo: task.titulo || '',
            descripcion: task.descripcion || '',
            estado: task.estado || 'pendiente',
            prioridad: task.prioridad || 'media',
            fecha_limite: task.fecha_limite ? task.fecha_limite.slice(0, 10) : '',
            fk_id_categoria: task.fk_id_categoria?._id || ''
          })
        }
        return res
      })
    }
  }, [task_id, isEditing, sendDetailRequest, setFormState])

  async function handleSubmit(event) {
    event.preventDefault()
    const res = await sendRequest(() => {
      if (isEditing) {
        return updateTask(task_id, formState)
      }
      return createTask(formState)
    })

    if (res) {
      navigate('/tasks')
    }
  }

  const categories = categoriesResponse?.data?.categories || []
  const categoryOptions = categories.map((cat) => ({
    value: cat._id,
    label: cat.nombre
  }))

  return (
    <section>
      <div className='page-header'>
        <Link className='btn btn--secondary' to='/tasks'>
          <FaArrowLeft />
          <span>Volver a tareas</span>
        </Link>
      </div>

      <div className='form-card form-card--embedded'>
        <h1 className='form-title'>{isEditing ? 'Editar tarea' : 'Nueva tarea'}</h1>
        <p className='form-subtitle'>
          {isEditing
            ? 'Modificá los detalles de tu tarea'
            : 'Registrá una nueva tarea y asociala a una categoría'}
        </p>

        {(loadingCategories || loadingDetail) && (
          <Alert type='info'>Cargando información…</Alert>
        )}

        {(categoriesError || detailError) && (
          <Alert type='error'>{categoriesError || detailError}</Alert>
        )}

        {!loadingCategories && !categoriesError && categories.length === 0 && (
          <div className='form-stack'>
            <Alert type='info'>
              Necesitás tener al menos una categoría para poder crear una tarea.{' '}
              <Link to='/categories/new'>Crear categoría ahora</Link>
            </Alert>
          </div>
        )}

        {!loadingCategories && !loadingDetail && !detailError && categories.length > 0 && (
          <form className='form-stack' onSubmit={handleSubmit}>
            <TextField
              name='titulo'
              label='Título:'
              type='text'
              value={formState.titulo}
              onChange={handleChangeInput}
              maxLength={80}
              required
            />

            <TextArea
              name='descripcion'
              label='Descripción (opcional):'
              value={formState.descripcion}
              onChange={handleChangeInput}
              maxLength={500}
              rows={4}
            />

            <SelectField
              name='fk_id_categoria'
              label='Categoría:'
              value={formState.fk_id_categoria}
              onChange={handleChangeInput}
              options={categoryOptions}
              placeholder='Seleccioná una categoría'
              required
            />

            <div className='form-row'>
              <SelectField
                name='estado'
                label='Estado:'
                value={formState.estado}
                onChange={handleChangeInput}
                options={[
                  { value: 'pendiente', label: 'Pendiente' },
                  { value: 'en_progreso', label: 'En progreso' },
                  { value: 'completada', label: 'Completada' }
                ]}
              />

              <SelectField
                name='prioridad'
                label='Prioridad:'
                value={formState.prioridad}
                onChange={handleChangeInput}
                options={[
                  { value: 'baja', label: 'Baja' },
                  { value: 'media', label: 'Media' },
                  { value: 'alta', label: 'Alta' }
                ]}
              />
            </div>

            <TextField
              name='fecha_limite'
              label='Fecha límite (opcional):'
              type='date'
              value={formState.fecha_limite}
              onChange={handleChangeInput}
            />

            {error && !loading && <Alert type='error'>{error}</Alert>}

            <FormButton loading={loading} loadingText='Guardando…'>
              {isEditing ? 'Guardar cambios' : 'Crear tarea'}
            </FormButton>
          </form>
        )}
      </div>
    </section>
  )
}

export default TaskFormScreen
