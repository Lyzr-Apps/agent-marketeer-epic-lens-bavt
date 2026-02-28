'use client'

import { useState } from 'react'
import { FiSearch, FiTrash2, FiChevronRight, FiPlus } from 'react-icons/fi'
import { MdOutlineArticle } from 'react-icons/md'
import { HiOutlineSparkles } from 'react-icons/hi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Campaign {
  id: string
  title: string
  brief: {
    topic: string
    audience: string
    contentTypes: string[]
    tone: string
    instructions: string
  }
  content: Record<string, any> | null
  images: { file_url: string; alt_text?: string; suggested_usage?: string; design_notes?: string }[]
  status: 'draft' | 'generating' | 'complete'
  createdAt: string
}

interface CampaignHistoryProps {
  campaigns: Campaign[]
  onViewCampaign: (campaign: Campaign) => void
  onDeleteCampaign: (id: string) => void
  onNewCampaign: () => void
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'complete') return <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">Complete</Badge>
  if (status === 'generating') return <Badge className="bg-amber-100 text-amber-700 border-amber-200 animate-pulse hover:bg-amber-100">Generating</Badge>
  return <Badge variant="secondary">Draft</Badge>
}

export default function CampaignHistory({ campaigns, onViewCampaign, onDeleteCampaign, onNewCampaign }: CampaignHistoryProps) {
  const [search, setSearch] = useState('')

  const filtered = campaigns.filter(c => {
    const q = search.toLowerCase()
    return (c.brief?.topic || '').toLowerCase().includes(q) || (c.title || '').toLowerCase().includes(q)
  })

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Campaign History</h2>
          <p className="text-sm text-muted-foreground mt-1">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} total</p>
        </div>
        <Button onClick={onNewCampaign} className="gap-2 rounded-xl shadow-md shadow-primary/20">
          <FiPlus className="w-4 h-4" /> New Campaign
        </Button>
      </div>

      <div className="relative">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search campaigns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11 rounded-xl backdrop-blur-md bg-white/75 border-white/[0.18]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <HiOutlineSparkles className="w-8 h-8 text-muted-foreground" />
          </div>
          <h4 className="text-base font-semibold text-foreground mb-2">
            {search ? 'No campaigns match your search' : 'No campaigns yet'}
          </h4>
          <p className="text-sm text-muted-foreground mb-6">
            {search ? 'Try a different search term.' : 'Create your first campaign to get started.'}
          </p>
          {!search && (
            <Button onClick={onNewCampaign} className="gap-2 rounded-xl">
              <FiPlus className="w-4 h-4" /> Create Campaign
            </Button>
          )}
        </div>
      ) : (
        <ScrollArea className="max-h-[600px]">
          <div className="space-y-3">
            {filtered.slice().reverse().map((campaign) => (
              <div
                key={campaign.id}
                className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5 flex items-center gap-4 hover:shadow-md hover:border-primary/20 transition-all duration-200 group"
              >
                <button
                  onClick={() => onViewCampaign(campaign)}
                  className="flex-1 flex items-center gap-4 text-left min-w-0"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MdOutlineArticle className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{campaign.brief?.topic || campaign.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-muted-foreground">{campaign.createdAt ? new Date(campaign.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</p>
                      <span className="text-xs text-muted-foreground">|</span>
                      <p className="text-xs text-muted-foreground capitalize">{campaign.brief?.tone || ''}</p>
                    </div>
                  </div>
                  <StatusBadge status={campaign.status} />
                  <FiChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteCampaign(campaign.id) }}
                  className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                  title="Delete campaign"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
