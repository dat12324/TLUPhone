import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { loadCatalogReferences } from '../../helpers/catalog'

const categorySlugs = ['dien-thoai-thong-minh', 'dien-thoai-gap', 'dien-thoai-pho-thong']

const ProductsCategories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchParams] = useSearchParams()
  const selected = searchParams.get('category')

  useEffect(() => {
    let active = true
    loadCatalogReferences('categories')
      .then(items => {
        if (active) setCategories(categorySlugs.flatMap(slug =>
          items.filter(item => item.slug === slug && item.status === 'active')))
      })
      .catch(() => { if (active) setError('Không thể tải danh mục. Vui lòng tải lại trang.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section className="mb-7" aria-labelledby="product-categories-title" aria-busy={loading}>
      <h2 id="product-categories-title" className="mb-4 text-2xl font-bold text-secondary">Danh mục</h2>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="grid grid-cols-3 gap-2.5 sm:flex">
        {loading ? categorySlugs.map(slug => (
          <div key={slug} className="h-36 animate-pulse rounded-2xl bg-slate-100 sm:w-40" aria-hidden="true" />
        )) : categories.map(category => {
          const active = selected === category.slug
          const next = new URLSearchParams(searchParams)
          if (active) next.delete('category')
          else next.set('category', category.slug)
          return (
            <Link key={category._id} to={{ pathname: '/products', search: next.toString() }}
              aria-current={active ? 'true' : undefined}
              className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center text-xs font-medium text-secondary transition-colors focus-visible:outline-primary sm:w-40 sm:px-3 sm:text-sm ${active ? 'border-primary bg-rose-50' : 'border-transparent bg-slate-100 hover:border-slate-300'}`}>
              <img src={category.image?.url || '/images/products/placeholder.svg'} alt="" loading="lazy"
                className="h-16 w-16 object-contain sm:h-20 sm:w-20"
                onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/products/placeholder.svg' }} />
              <span className="flex min-h-10 items-center justify-center">{category.name}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default ProductsCategories