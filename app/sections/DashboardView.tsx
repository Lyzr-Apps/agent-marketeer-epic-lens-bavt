'use client'

import { FiPlus, FiChevronRight } from 'react-icons/fi'
import { MdOutlineArticle } from 'react-icons/md'
import { HiOutlineSparkles } from 'react-icons/hi'
import { Button } from '@/components/ui/button'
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

interface DashboardViewProps {
  campaigns: Campaign[]
  onNewCampaign: () => void
  onViewCampaign: (campaign: Campaign) => void
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'complete') return <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">Complete</Badge>
  if (status === 'generating') return <Badge className="bg-amber-100 text-amber-700 border-amber-200 animate-pulse hover:bg-amber-100">Generating</Badge>
  return <Badge variant="secondary">Draft</Badge>
}

export default function DashboardView({ campaigns, onNewCampaign, onViewCampaign }: DashboardViewProps) {
  const completedCount = campaigns.filter(c => c.status === 'complete').length
  const totalContent = campaigns.reduce((acc, c) => {
    if (!c.content) return acc
    let count = 0
    if (c.content?.blog_post?.title) count++
    if (c.content?.social_media?.twitter) count++
    if (c.content?.social_media?.linkedin) count++
    if (c.content?.social_media?.instagram) count++
    if (c.content?.social_media?.facebook) count++
    if (c.content?.landing_page?.headline) count++
    return acc + count
  }, 0)

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Overview of your marketing campaigns</p>
        </div>
        <Button onClick={onNewCampaign} className="gap-2 rounded-xl shadow-md shadow-primary/20">
          <FiPlus className="w-4 h-4" /> New Campaign
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-6 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Total Campaigns</p>
          <p className="text-3xl font-semibold text-foreground mt-2">{campaigns.length}</p>
        </div>
        <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-6 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Completed</p>
          <p className="text-3xl font-semibold text-green-600 mt-2">{completedCount}</p>
        </div>
        <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-6 shadow-sm">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Content Pieces</p>
          <p className="text-3xl font-semibold text-primary mt-2">{totalContent}</p>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Campaigns</h3>
        {campaigns.length === 0 ? (
          <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
              <HiOutlineSparkles className="w-8 h-8 text-muted-foreground" />
            </div>
            <h4 className="text-base font-semibold text-foreground mb-2">No campaigns yet</h4>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">Create your first marketing campaign to generate SEO-optimized content, social media posts, and landing pages.</p>
            <Button onClick={onNewCampaign} className="gap-2 rounded-xl">
              <FiPlus className="w-4 h-4" /> Create Your First Campaign
            </Button>
          </div>
        ) : (
          <ScrollArea className="max-h-[500px]">
            <div className="space-y-3">
              {campaigns.slice().reverse().map((campaign) => (
                <button
                  key={campaign.id}
                  onClick={() => onViewCampaign(campaign)}
                  className="w-full backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5 flex items-center gap-4 hover:shadow-md hover:border-primary/20 transition-all duration-200 text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MdOutlineArticle className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{campaign.brief?.topic || campaign.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{campaign.createdAt ? new Date(campaign.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown date'}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <StatusBadge status={campaign.status} />
                    <FiChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
