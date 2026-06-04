"use client"

import { useSession, signIn, signOut } from 'next-auth/react'
import {
  User,
  MapPin,
  Clock,
  Settings,
  ChevronRight,
  CreditCard,
  Heart,
  Bell,
  HelpCircle,
  LogOut,
} from "lucide-react"

export function ProfileScreen() {
  const { data: session } = useSession()
  const menuItems = [
    {
      icon: MapPin,
      label: "Endereços salvos",
      description: "Gerencie seus endereços de entrega",
    },
    {
      icon: CreditCard,
      label: "Formas de pagamento",
      description: "Cartões e outras formas de pagamento",
    },
    {
      icon: Clock,
      label: "Histórico de pedidos",
      description: "Veja seus pedidos anteriores",
    },
    {
      icon: Heart,
      label: "Favoritos",
      description: "Seus pratos favoritos",
    },
    {
      icon: Bell,
      label: "Notificações",
      description: "Configure suas notificações",
    },
    {
      icon: Settings,
      label: "Configurações",
      description: "Preferências do app",
    },
    {
      icon: HelpCircle,
      label: "Ajuda",
      description: "Central de ajuda e suporte",
    },
  ]

  const orderHistory = [
    { id: 1, date: "28/04/2025", items: "Combo Niran 30 peças", total: 79.90, status: "Entregue" },
    { id: 2, date: "20/04/2025", items: "Hot Roll Especial x2", total: 65.80, status: "Entregue" },
    { id: 3, date: "15/04/2025", items: "Combo Casal 40 peças", total: 109.90, status: "Entregue" },
  ]

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header with Profile */}
      <header className="flex-shrink-0 bg-gradient-to-b from-primary/20 to-background px-4 pb-6 pt-10">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
            <User className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">{session?.user?.name ?? 'Olá, Cliente!'}</h1>
            <p className="text-sm text-muted-foreground">{session?.user?.email ?? 'Faça login para ver seu email'}</p>
          </div>
        </div>

        {/* Address */}
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-card p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Endereço de entrega</p>
            <p className="text-sm font-medium text-foreground">
              Rua Principal, 123 - Centro
            </p>
            <p className="text-xs text-muted-foreground">Itabaiana - PB</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 pt-4">
        {/* Recent Orders */}
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Pedidos Recentes
          </h2>
          <div className="space-y-2">
            {orderHistory.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-xl bg-card p-3"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {order.items}
                  </p>
                  <p className="text-xs text-muted-foreground">{order.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">
                    R$ {order.total.toFixed(2).replace(".", ",")}
                  </p>
                  <span className="text-[10px] text-green-500">{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={index}
              className="flex w-full items-center gap-3 rounded-xl bg-card p-3 text-left transition-colors hover:bg-card/80"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                <item.icon className="h-5 w-5 text-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {item.label}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* Logout */}
        {session ? (
          <button onClick={() => signOut({ callbackUrl: '/' })} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-destructive/20 p-4 text-destructive transition-colors hover:bg-destructive/30">
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Sair da conta</span>
          </button>
        ) : (
          <button onClick={async () => {
            const identifier = window.prompt('Digite telefone ou email para entrar') || ''
            if (!identifier) return
            const isEmail = identifier.includes('@')
            const res = await signIn('credentials', { redirect: false, ...(isEmail ? { email: identifier } : { phone: identifier }) })
            if ((res as any)?.error) alert('Falha ao entrar')
            else window.location.reload()
          }} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary p-4 text-primary-foreground transition-colors hover:opacity-95">
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Entrar</span>
          </button>
        )}
      </div>
    </div>
  )
}
