import Link from 'next/link'
import { formatPrice } from '@/lib/utils'

type SearchParams = Promise<{ search?: string; category?: string; page?: string }>

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

async function getProducts(searchParams: SearchParams) {
  const params = await searchParams
  const query = new URLSearchParams()
  if (params.search) query.set('search', params.search)
  if (params.category) query.set('category', params.category)
  if (params.page) query.set('page', params.page)

  const res = await fetch(`${API_URL}/api/products?${query}`, {
    next: { revalidate: 60 } // 缓存 60 秒
  })

  if (!res.ok) {
    throw new Error('获取商品列表失败')
  }

  return res.json()
}

async function getCategories() {
  const res = await fetch(`${API_URL}/api/categories`, {
    next: { revalidate: 300 } // 缓存 5 分钟
  })

  if (!res.ok) {
    throw new Error('获取分类列表失败')
  }

  return res.json()
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const [data, categories] = await Promise.all([
    getProducts(searchParams),
    getCategories()
  ])

  const params = await searchParams
  const { products, pagination } = data
  const currentCategory = params.category || ''
  const currentSearch = params.search || ''

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 搜索框 */}
        <form action="/" method="get" className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              name="search"
              defaultValue={currentSearch}
              placeholder="搜索商品..."
              className="flex-1 px-4 py-2 border rounded-lg"
            />
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              搜索
            </button>
          </div>
        </form>

        {/* 分类标签 */}
        <div className="flex gap-2 mb-8 flex-wrap">
          <Link
            href="/"
            className={`px-4 py-2 rounded-full ${!currentCategory ? 'bg-blue-600 text-white' : 'bg-white border'}`}
          >
            全部商品
          </Link>
          {categories.map((cat: any) => (
            <Link
              key={cat.id}
              href={`/?category=${cat.slug}`}
              className={`px-4 py-2 rounded-full ${currentCategory === cat.slug ? 'bg-blue-600 text-white' : 'bg-white border'}`}
            >
              {cat.name} ({cat.productCount})
            </Link>
          ))}
        </div>

        {/* 商品网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {products.map((product: any) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="bg-white rounded-lg shadow hover:shadow-lg transition"
            >
              <div className="aspect-square bg-gray-200 rounded-t-lg relative overflow-hidden">
                {product.images && JSON.parse(product.images)[0] && (
                  <img
                    src={JSON.parse(product.images)[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{product.category.name}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-red-600">{formatPrice(product.price)}</span>
                  <span className="text-sm text-gray-400">库存 {product.stock}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* 分页 */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
              <Link
                key={p}
                href={`/?${new URLSearchParams({ ...params, page: p.toString() })}`}
                className={`px-4 py-2 rounded ${pagination.page === p ? 'bg-blue-600 text-white' : 'bg-white border'}`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
