import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { notFound } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

async function getProduct(id: string) {
  const res = await fetch(`${API_URL}/api/products/${id}`, {
    next: { revalidate: 60 } // 缓存 60 秒
  })

  if (!res.ok) {
    if (res.status === 404) return null
    throw new Error('获取商品详情失败')
  }

  return res.json()
}

export default async function ProductDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    notFound()
  }

  const images = product.images ? JSON.parse(product.images) : []

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
          ← 返回首页
        </Link>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            {/* 商品图片 */}
            <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
              {images[0] ? (
                <img
                  src={images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  暂无图片
                </div>
              )}
            </div>

            {/* 商品信息 */}
            <div className="flex flex-col">
              <div className="mb-2">
                <span className="text-sm text-gray-500">{product.category.name}</span>
              </div>
              <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
              <div className="text-4xl font-bold text-red-600 mb-6">
                {formatPrice(product.price)}
              </div>

              <div className="mb-6">
                <span className="text-gray-600">库存：</span>
                <span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>
                  {product.stock > 0 ? `${product.stock} 件` : '已售罄'}
                </span>
              </div>

              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-2">商品描述</h2>
                <p className="text-gray-700 whitespace-pre-line">{product.description}</p>
              </div>

              <button
                disabled={product.stock === 0}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {product.stock > 0 ? '加入购物车' : '暂时缺货'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
