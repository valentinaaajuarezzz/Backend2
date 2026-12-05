import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FaEye, FaPen, FaPlus, FaTrash } from 'react-icons/fa6'
import useRequest from '../../hooks/useRequest'
import { deleteCategory, getAllCategories } from '../../services/categoryService'
import Alert from '../../Components/Alert/Alert'
import '../Dashboard.css'

function CategoriesListScreen() {
  const { loading, response, error, sendRequest } = useRequest()
  const { loading: deleting, error: deleteError, sendRequest: sendDeleteRequest } = useRequest()
  const [confirmId, setConfirmId] = useState(null)

  const loadCategories = useCallback(async () => {
    await sendRequest(() => getAllCategories())
  }, [sendRequest])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  async function handleConfirmDelete(category_id) {
    const res = await sendDeleteRequest(() => deleteCategory(category_id))
    if (res) {
      setConfirmId(null)
      await loadCategories()
    }
  }

  const categories = response?.data?.categories || []

  return (
    <section>
      <div className='page-header'>
        <div>
          <h1 className='page-title'>Categorías</h1>
          <p className='page-subtitle'>Organizá tus tareas por área o proyecto</p>
        </div>
        <Link className='btn btn--primary' to='/categories/new'>
          <FaPlus />
          <span>Nueva categoría</span>
        </Link>
      </div>

      {deleteError && !deleting && (
        <div style={{ marginBottom: 16 }}>
          <Alert type='error'>{deleteError}</Alert>
        </div>
      )}

      {loading && <Alert type='info'>Cargando categorías…</Alert>}

      {!loading && error && (
        <div className='card'>
          <Alert type='error'>{error}</Alert>
          <div style={{ marginTop: 12 }}>
            <button type='button' className='btn btn--secondary' onClick={loadCategories}>
              Reintentar
            </button>
          </div>
        </div>
      )}

      {!loading && !error && categories.length === 0 && (
        <div className='card empty-state'>
          <p>Todavía no creaste ninguna categoría.</p>
          <Link className='btn btn--primary' to='/categories/new'>
            <FaPlus />
            <span>Crear primera categoría</span>
          </Link>
        </div>
      )}

      {!loading && !error && categories.length > 0 && (
        <div className='cards-grid'>
          {categories.map((category) => (
            <article key={category._id} className='entity-card'>
              <div className='entity-card__top'>
                <Link className='entity-card__title' to={`/categories/${category._id}`}>
                  {category.nombre}
                </Link>
                <span className='category-pill'>
                  <span
                    className='category-pill__dot'
                    style={{ backgroundColor: category.color || '#481A54' }}
                  />
                  <span>{category.tasks_count ?? 0} tareas</span>
                </span>
              </div>

              <p className='entity-card__desc'>
                {category.descripcion || 'Sin descripción'}
              </p>

              <div className='entity-card__actions'>
                <Link className='btn btn--secondary' to={`/categories/${category._id}`}>
                  <FaEye />
                  <span>Ver</span>
                </Link>
                <Link className='btn btn--secondary' to={`/categories/${category._id}/edit`}>
                  <FaPen />
                  <span>Editar</span>
                </Link>
                <button
                  type='button'
                  className='btn btn--danger'
                  onClick={() => setConfirmId(category._id)}
                  disabled={deleting}
                >
                  <FaTrash />
                  <span>Eliminar</span>
                </button>
              </div>

              {confirmId === category._id && (
                <div className='inline-confirm'>
                  <span className='inline-confirm__text'>¿Confirmar eliminación?</span>
                  <div className='inline-confirm__buttons'>
                    <button
                      type='button'
                      className='btn btn--danger'
                      disabled={deleting}
                      onClick={() => handleConfirmDelete(category._id)}
                    >
                      Sí, eliminar
                    </button>
                    <button
                      type='button'
                      className='btn btn--secondary'
                      onClick={() => setConfirmId(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default CategoriesListScreen
