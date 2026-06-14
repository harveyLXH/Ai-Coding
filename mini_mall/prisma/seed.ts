import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 清空现有数据
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.cart.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  console.log('已清空数据库')

  // 创建用户
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: '管理员',
      role: 'admin',
      vipLevel: 0,
      totalSpent: 0
    }
  })

  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      password: await bcrypt.hash('user123', 10),
      name: '测试用户',
      role: 'user',
      vipLevel: 0,
      totalSpent: 0
    }
  })

  console.log('已创建用户:', { admin: admin.email, user: user.email })

  // 创建分类
  const categories = await Promise.all([
    prisma.category.create({
      data: { name: '电子产品', slug: 'electronics' }
    }),
    prisma.category.create({
      data: { name: '服装鞋包', slug: 'fashion' }
    }),
    prisma.category.create({
      data: { name: '食品饮料', slug: 'food' }
    }),
    prisma.category.create({
      data: { name: '家居生活', slug: 'home' }
    })
  ])

  console.log('已创建分类:', categories.length, '个')

  // 创建商品
  const products = [
    {
      name: 'iPhone 15 Pro',
      slug: 'iphone-15-pro',
      description: '全新 A17 Pro 芯片，钛金属设计，ProMotion 自适应刷新率显示屏',
      price: 7999,
      stock: 50,
      categoryId: categories[0].id,
      images: JSON.stringify(['https://picsum.photos/seed/iphone/400'])
    },
    {
      name: 'MacBook Air M3',
      slug: 'macbook-air-m3',
      description: 'M3 芯片，13.6 英寸液态视网膜显示屏，轻薄便携',
      price: 9499,
      stock: 30,
      categoryId: categories[0].id,
      images: JSON.stringify(['https://picsum.photos/seed/macbook/400'])
    },
    {
      name: 'AirPods Pro 2',
      slug: 'airpods-pro-2',
      description: '主动降噪，自适应通透模式，空间音频',
      price: 1899,
      stock: 100,
      categoryId: categories[0].id,
      images: JSON.stringify(['https://picsum.photos/seed/airpods/400'])
    },
    {
      name: '休闲T恤',
      slug: 'casual-tshirt',
      description: '100% 纯棉，舒适透气，多色可选',
      price: 199,
      stock: 200,
      categoryId: categories[1].id,
      images: JSON.stringify(['https://picsum.photos/seed/tshirt/400'])
    },
    {
      name: '牛仔裤',
      slug: 'jeans',
      description: '经典直筒版型，耐磨耐穿，百搭款式',
      price: 399,
      stock: 150,
      categoryId: categories[1].id,
      images: JSON.stringify(['https://picsum.photos/seed/jeans/400'])
    },
    {
      name: '运动鞋',
      slug: 'sneakers',
      description: '轻量化设计，透气网面，舒适缓震',
      price: 599,
      stock: 80,
      categoryId: categories[1].id,
      images: JSON.stringify(['https://picsum.photos/seed/shoes/400'])
    }
  ]

  for (const product of products) {
    await prisma.product.create({ data: product })
  }

  console.log('已创建商品:', products.length, '个')
}

main()
  .catch((e) => {
    console.error('种子数据创建失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
