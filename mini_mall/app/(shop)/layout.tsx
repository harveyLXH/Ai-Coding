import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="text-2xl font-bold text-blue-600">
              Mini Mall
            </Link>

            {/* 右侧功能区 */}
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm">
                  欢迎，<span className="font-semibold">{user.name}</span>
                </span>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                  {user.vipLevel === 0 ? "普通会员" : `心悦${user.vipLevel}`}
                </span>
                <Link
                  href="/cart"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  购物车
                </Link>
                <LogoutButton />
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                登录
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* 页面内容 */}
      {children}
    </div>
  );
}
