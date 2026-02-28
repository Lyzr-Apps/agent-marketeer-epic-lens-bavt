'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'

import Sidebar from './sections/Sidebar'
import DashboardView from './sections/DashboardView'
import CampaignBriefForm from './sections/CampaignBriefForm'
import type { CampaignBrief } from './sections/CampaignBriefForm'
import ContentReview from './sections/ContentReview'
import CampaignHistory from './sections/CampaignHistory'

// --- Types ---
interface SEOKeyword { keyword: string; search_volume: string; difficulty: string; intent: string }
interface MetaDescription { page_type: string; description: string }
interface Benefit { title: string; description: string }
interface ContentPackage {
  seo_analysis?: {
    primary_keywords?: SEOKeyword[]
    long_tail_keywords?: string[]
    meta_descriptions?: MetaDescription[]
    competitor_gaps?: string[]
    keyword_density_target?: string
  }
  blog_post?: { title?: string; content?: string; word_count?: string; keywords_used?: string[] }
  social_media?: { twitter?: string; linkedin?: string; instagram?: string; facebook?: string }
  landing_page?: { headline?: string; subheadline?: string; benefits?: Benefit[]; cta_text?: string; cta_description?: string }
  tone_applied?: string
  campaign_summary?: string
}
interface GeneratedImage { file_url: string; alt_text?: string; suggested_usage?: string; design_notes?: string }
interface Campaign {
  id: string
  title: string
  brief: CampaignBrief
  content: ContentPackage | null
  images: GeneratedImage[]
  status: 'draft' | 'generating' | 'complete'
  createdAt: string
}

type ViewType = 'dashboard' | 'newCampaign' | 'review' | 'history'

// --- Agent IDs ---
const COORDINATOR_AGENT_ID = '69a2781df18a4f26754c8ab2'
const DESIGNER_AGENT_ID = '69a2782e8e6d0e51fd5cd333'

// --- JSON Parsing ---
function parseResult(result: AIAgentResponse) {
  let data = result?.response?.result
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch {
      const jsonMatch = data.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) { try { data = JSON.parse(jsonMatch[1]) } catch { /* keep as string */ } }
    }
  }
  return data
}

// --- Sample Data ---
const SAMPLE_CONTENT: ContentPackage = {
  seo_analysis: {
    primary_keywords: [
      { keyword: 'AI customer service', search_volume: '12,100/mo', difficulty: 'Medium', intent: 'Commercial' },
      { keyword: 'automated support chatbot', search_volume: '6,600/mo', difficulty: 'Low', intent: 'Informational' },
      { keyword: 'customer experience platform', search_volume: '8,200/mo', difficulty: 'High', intent: 'Transactional' },
    ],
    long_tail_keywords: ['best AI customer service tool for startups', 'how to automate customer support with AI', 'reduce support ticket volume with chatbots'],
    meta_descriptions: [
      { page_type: 'Homepage', description: 'Transform customer support with our AI-powered platform. Reduce response times by 80% and boost satisfaction scores. Start your free trial today.' },
      { page_type: 'Blog Post', description: 'Discover how AI is revolutionizing customer service in 2025. Learn strategies, tools, and best practices for modern support teams.' },
    ],
    competitor_gaps: ['No competitor covers AI integration with legacy CRM systems', 'Limited content on multilingual AI support', 'Gap in video tutorial content for setup guides'],
    keyword_density_target: '1.5% - 2.5% for primary keywords',
  },
  blog_post: {
    title: 'How AI Is Transforming Customer Service in 2025: A Complete Guide',
    content: '## Introduction\n\nThe customer service landscape is undergoing a seismic shift. With **AI-powered platforms** reshaping how businesses interact with customers, companies that adapt early gain a massive competitive edge.\n\n## The Rise of AI in Customer Support\n\nArtificial intelligence isn\'t just a buzzword anymore. Today, **over 67% of consumers** have interacted with AI-powered support, and satisfaction rates are climbing.\n\n### Key Benefits\n\n- **80% faster response times** compared to traditional support\n- **24/7 availability** without increasing headcount\n- **Consistent quality** across every interaction\n- **Multilingual support** at no extra cost\n\n## Best Practices for Implementation\n\n1. Start with your highest-volume support queries\n2. Train your AI on your actual customer conversations\n3. Maintain a seamless handoff to human agents\n4. Monitor and iterate on AI responses weekly\n\n## Conclusion\n\nThe future of customer service is AI-augmented, not AI-replaced. Companies that find the right balance will lead their industries.',
    word_count: '850',
    keywords_used: ['AI customer service', 'automated support chatbot', 'customer experience platform'],
  },
  social_media: {
    twitter: 'Customer service is getting an AI upgrade. 80% faster responses, 24/7 availability, zero burnout. Our new platform makes it possible.\n\nDiscover how top companies are transforming support.',
    linkedin: 'Exciting news! We\'re launching our AI-Powered Customer Service Platform.\n\nAfter 18 months of development and beta testing with 200+ companies, we\'ve built something special:\n\n- 80% reduction in response times\n- 95% customer satisfaction scores\n- Seamless integration with existing CRM systems\n\nThe future of customer service is here. Learn how your team can benefit.',
    instagram: 'Meet the future of customer support. Our AI platform handles thousands of conversations simultaneously while maintaining that human touch your customers love.\n\nSwipe to see how it works.\n\n#AICustomerService #CustomerExperience #SaaS #TechInnovation #StartupLife',
    facebook: 'We\'re thrilled to announce the launch of our AI-Powered Customer Service Platform!\n\nAfter extensive testing with hundreds of businesses, we\'ve seen incredible results:\n- 80% faster response times\n- 40% reduction in support costs\n- 95% customer satisfaction\n\nReady to transform your customer service? Start your free 14-day trial today.',
  },
  landing_page: {
    headline: 'Transform Customer Service with the Power of AI',
    subheadline: 'Reduce response times by 80%, delight customers 24/7, and scale your support without scaling your team.',
    benefits: [
      { title: 'Lightning-Fast Responses', description: 'AI processes and responds to customer queries in under 3 seconds, eliminating wait times entirely.' },
      { title: 'Always-On Support', description: 'Your customers get help 24/7/365, regardless of time zones or holidays.' },
      { title: 'Smart Escalation', description: 'Complex issues are seamlessly routed to human agents with full context preserved.' },
      { title: 'Deep Analytics', description: 'Understand customer sentiment, common issues, and support trends in real-time.' },
    ],
    cta_text: 'Start Your Free Trial',
    cta_description: 'No credit card required. Full access for 14 days.',
  },
  tone_applied: 'Professional',
  campaign_summary: 'A comprehensive content package for the AI Customer Service Platform launch, targeting SaaS startup founders and CTOs. All content is optimized for the primary keyword cluster around "AI customer service" with supporting long-tail variations.',
}

const SAMPLE_CAMPAIGN: Campaign = {
  id: 'sample-1',
  title: 'AI Customer Service Platform Launch',
  brief: { topic: 'AI-Powered Customer Service Platform Launch', audience: 'SaaS startup founders and CTOs aged 30-50', contentTypes: ['blog', 'social', 'landing', 'meta'], tone: 'Professional', instructions: 'Focus on ROI metrics and include competitive advantages' },
  content: SAMPLE_CONTENT,
  images: [],
  status: 'complete',
  createdAt: '2025-02-25T10:30:00Z',
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: string }> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Storage Helpers ---
const STORAGE_KEY = 'mcc_campaigns'

function loadCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch { /* ignore */ }
  return []
}

function saveCampaigns(campaigns: Campaign[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns)) } catch { /* ignore */ }
}

// --- Main Page ---
export default function Page() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard')
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [currentCampaign, setCurrentCampaign] = useState<Campaign | null>(null)
  const [isGeneratingContent, setIsGeneratingContent] = useState(false)
  const [isGeneratingImages, setIsGeneratingImages] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [showSample, setShowSample] = useState(false)

  useEffect(() => {
    setCampaigns(loadCampaigns())
  }, [])

  const updateCampaigns = useCallback((updater: (prev: Campaign[]) => Campaign[]) => {
    setCampaigns(prev => {
      const next = updater(prev)
      saveCampaigns(next)
      return next
    })
  }, [])

  const handleNavigate = useCallback((view: ViewType) => {
    setActiveView(view)
    setErrorMsg('')
  }, [])

  const handleNewCampaign = useCallback(() => {
    setCurrentCampaign(null)
    setActiveView('newCampaign')
    setErrorMsg('')
  }, [])

  const handleViewCampaign = useCallback((campaign: Campaign) => {
    setCurrentCampaign(campaign)
    setActiveView('review')
    setErrorMsg('')
  }, [])

  const handleDeleteCampaign = useCallback((id: string) => {
    updateCampaigns(prev => prev.filter(c => c.id !== id))
    if (currentCampaign?.id === id) {
      setCurrentCampaign(null)
      setActiveView('dashboard')
    }
  }, [currentCampaign, updateCampaigns])

  const handleSubmitBrief = useCallback(async (brief: CampaignBrief) => {
    setIsGeneratingContent(true)
    setErrorMsg('')
    setActiveAgentId(COORDINATOR_AGENT_ID)

    const newCampaign: Campaign = {
      id: `campaign-${Date.now()}`,
      title: brief.topic,
      brief,
      content: null,
      images: [],
      status: 'generating',
      createdAt: new Date().toISOString(),
    }
    setCurrentCampaign(newCampaign)
    updateCampaigns(prev => [...prev, newCampaign])

    const message = `Campaign Brief:
Topic: ${brief.topic}
Target Audience: ${brief.audience || 'General audience'}
Content Types Needed: ${brief.contentTypes.join(', ')}
Tone of Voice: ${brief.tone}
Special Instructions: ${brief.instructions || 'None'}

Please perform comprehensive SEO keyword research and create all requested content types with SEO optimization. Include primary keywords with search volume and difficulty estimates, long-tail keywords, meta descriptions for each page type, competitor gap analysis, and optimized content for blog, social media, and landing page.`

    try {
      const result = await callAIAgent(message, COORDINATOR_AGENT_ID)
      setActiveAgentId(null)
      if (result.success) {
        const data = parseResult(result) as ContentPackage | null
        const updated: Campaign = { ...newCampaign, content: data ?? null, status: 'complete' }
        setCurrentCampaign(updated)
        updateCampaigns(prev => prev.map(c => c.id === newCampaign.id ? updated : c))
        setActiveView('review')
      } else {
        setErrorMsg(result.error || 'Failed to generate content. Please try again.')
        const updated: Campaign = { ...newCampaign, status: 'draft' }
        setCurrentCampaign(updated)
        updateCampaigns(prev => prev.map(c => c.id === newCampaign.id ? updated : c))
      }
    } catch {
      setActiveAgentId(null)
      setErrorMsg('An unexpected error occurred. Please try again.')
      const updated: Campaign = { ...newCampaign, status: 'draft' }
      setCurrentCampaign(updated)
      updateCampaigns(prev => prev.map(c => c.id === newCampaign.id ? updated : c))
    }
    setIsGeneratingContent(false)
  }, [updateCampaigns])

  const handleGenerateGraphics = useCallback(async () => {
    if (!currentCampaign) return
    setIsGeneratingImages(true)
    setErrorMsg('')
    setActiveAgentId(DESIGNER_AGENT_ID)

    const kws = Array.isArray(currentCampaign.content?.seo_analysis?.primary_keywords)
      ? currentCampaign.content!.seo_analysis!.primary_keywords!.map(k => k.keyword).join(', ')
      : ''

    const message = `Generate marketing visuals for the following campaign:
Topic: ${currentCampaign.brief.topic}
Campaign Summary: ${currentCampaign.content?.campaign_summary || ''}
Blog Title: ${currentCampaign.content?.blog_post?.title || ''}
Key Keywords: ${kws}
Tone: ${currentCampaign.content?.tone_applied || currentCampaign.brief.tone}

Create a professional, eye-catching marketing graphic that captures the essence of this campaign. The visual should be modern, clean, and suitable for social media and blog use.`

    try {
      const result = await callAIAgent(message, DESIGNER_AGENT_ID)
      setActiveAgentId(null)
      if (result.success) {
        const data = parseResult(result)
        const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs!.artifact_files : []
        const newImages: GeneratedImage[] = artifactFiles.map((f: { file_url: string }) => ({
          file_url: f.file_url ?? '',
          alt_text: data?.alt_text ?? '',
          suggested_usage: data?.suggested_usage ?? '',
          design_notes: data?.design_notes ?? '',
        }))
        const updated: Campaign = { ...currentCampaign, images: [...currentCampaign.images, ...newImages] }
        setCurrentCampaign(updated)
        updateCampaigns(prev => prev.map(c => c.id === currentCampaign.id ? updated : c))
      } else {
        setErrorMsg(result.error || 'Failed to generate graphics. Please try again.')
      }
    } catch {
      setActiveAgentId(null)
      setErrorMsg('An unexpected error occurred generating graphics.')
    }
    setIsGeneratingImages(false)
  }, [currentCampaign, updateCampaigns])

  const displayCampaigns = showSample ? [SAMPLE_CAMPAIGN, ...campaigns] : campaigns
  const displayCurrent = showSample && !currentCampaign ? SAMPLE_CAMPAIGN : currentCampaign

  const agents = [
    { id: COORDINATOR_AGENT_ID, name: 'Marketing Coordinator', role: 'Manages SEO & content writing' },
    { id: DESIGNER_AGENT_ID, name: 'Graphic Designer', role: 'Generates campaign visuals' },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex bg-gradient-to-br from-[hsl(30,50%,97%)] via-[hsl(20,45%,95%)] to-[hsl(40,40%,96%)] text-foreground">
        <Sidebar activeView={activeView} onNavigate={handleNavigate} campaignCount={displayCampaigns.length} />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-8 py-4 border-b border-white/[0.18]">
            <div className="flex items-center gap-3">
              {agents.map(a => (
                <div key={a.id} className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${activeAgentId === a.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-xs text-muted-foreground">{a.name}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="mx-8 mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-sm text-destructive">
              {errorMsg}
              <button onClick={() => setErrorMsg('')} className="ml-3 underline text-xs">Dismiss</button>
            </div>
          )}

          {/* Views */}
          <div className="flex-1 overflow-y-auto">
            {activeView === 'dashboard' && (
              <DashboardView campaigns={displayCampaigns} onNewCampaign={handleNewCampaign} onViewCampaign={handleViewCampaign} />
            )}
            {activeView === 'newCampaign' && (
              <CampaignBriefForm onSubmit={handleSubmitBrief} isLoading={isGeneratingContent} />
            )}
            {activeView === 'review' && displayCurrent && (
              <ContentReview
                content={displayCurrent.content}
                images={displayCurrent.images}
                campaignTopic={displayCurrent.brief?.topic ?? displayCurrent.title}
                isGeneratingImages={isGeneratingImages}
                onGenerateGraphics={handleGenerateGraphics}
                onBack={() => setActiveView('dashboard')}
              />
            )}
            {activeView === 'history' && (
              <CampaignHistory campaigns={displayCampaigns} onViewCampaign={handleViewCampaign} onDeleteCampaign={handleDeleteCampaign} onNewCampaign={handleNewCampaign} />
            )}
          </div>

          {/* Agent Status Footer */}
          <div className="px-8 py-3 border-t border-white/[0.18] backdrop-blur-md bg-white/40">
            <div className="flex items-center gap-6">
              <span className="text-xs text-muted-foreground font-medium">Agents:</span>
              {agents.map(a => (
                <div key={a.id} className="flex items-center gap-2">
                  <Badge variant={activeAgentId === a.id ? 'default' : 'secondary'} className={`text-xs ${activeAgentId === a.id ? 'animate-pulse' : ''}`}>
                    {a.name}
                  </Badge>
                  <span className="text-xs text-muted-foreground hidden md:inline">{a.role}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
