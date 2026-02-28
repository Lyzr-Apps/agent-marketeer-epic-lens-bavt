'use client'

import { RiDashboardLine, RiEditLine, RiHistoryLine } from 'react-icons/ri'
import { IoRocketOutline } from 'react-icons/io5'
import { Separator } from '@/components/ui/separator'

export type ViewType = 'dashboard' | 'newCampaign' | 'review' | 'history'

interface SidebarProps {
  activeView: ViewType
  onNavigate: (view: ViewType) => void
  campaignCount: number
}

const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine className="w-5 h-5" /> },
  { id: 'newCampaign', label: 'New Campaign', icon: <RiEditLine className="w-5 h-5" /> },
  { id: 'history', label: 'Campaign History', icon: <RiHistoryLine className="w-5 h-5" /> },
]

export default function Sidebar({ activeView, onNavigate, campaignCount }: SidebarProps) {
  return (
    <aside className="w-[260px] min-h-screen flex-shrink-0 backdrop-blur-md bg-white/75 border-r border-white/[0.18] flex flex-col">
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/25">
            <IoRocketOutline className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-foreground leading-tight">Marketing</h1>
            <p className="text-xs text-muted-foreground font-medium">Command Center</p>
          </div>
        </div>
      </div>

      <Separator className="mx-4 w-auto" />

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = activeView === item.id || (item.id === 'review' && activeView === 'review')
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="backdrop-blur-md bg-secondary/50 border border-white/[0.18] rounded-xl p-4">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Campaigns</p>
          <p className="text-2xl font-semibold text-foreground">{campaignCount}</p>
        </div>
      </div>
    </aside>
  )
}
