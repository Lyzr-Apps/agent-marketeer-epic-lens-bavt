'use client'

import { useState } from 'react'
import { FiCopy, FiCheck, FiDownload } from 'react-icons/fi'
import { HiOutlinePhotograph, HiOutlineSparkles } from 'react-icons/hi'
import { BsTwitterX, BsLinkedin, BsInstagram, BsFacebook } from 'react-icons/bs'
import { TbSeo } from 'react-icons/tb'
import { BiTargetLock } from 'react-icons/bi'
import { AiOutlineFileSearch } from 'react-icons/ai'
import { MdOutlineArticle, MdOutlineLandscape } from 'react-icons/md'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

interface SEOKeyword {
  keyword: string
  search_volume: string
  difficulty: string
  intent: string
}
interface MetaDescription {
  page_type: string
  description: string
}
interface Benefit {
  title: string
  description: string
}
interface ContentPackage {
  seo_analysis?: {
    primary_keywords?: SEOKeyword[]
    long_tail_keywords?: string[]
    meta_descriptions?: MetaDescription[]
    competitor_gaps?: string[]
    keyword_density_target?: string
  }
  blog_post?: {
    title?: string
    content?: string
    word_count?: string
    keywords_used?: string[]
  }
  social_media?: {
    twitter?: string
    linkedin?: string
    instagram?: string
    facebook?: string
  }
  landing_page?: {
    headline?: string
    subheadline?: string
    benefits?: Benefit[]
    cta_text?: string
    cta_description?: string
  }
  tone_applied?: string
  campaign_summary?: string
}
interface GeneratedImage {
  file_url: string
  alt_text?: string
  suggested_usage?: string
  design_notes?: string
}

interface ContentReviewProps {
  content: ContentPackage | null
  images: GeneratedImage[]
  campaignTopic: string
  isGeneratingImages: boolean
  onGenerateGraphics: () => void
  onBack: () => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* ignore */ }
  }
  return (
    <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors" title="Copy to clipboard">
      {copied ? <FiCheck className="w-4 h-4 text-green-600" /> : <FiCopy className="w-4 h-4" />}
    </button>
  )
}

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const d = (difficulty || '').toLowerCase()
  if (d.includes('low') || d.includes('easy')) return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs hover:bg-green-100">{difficulty}</Badge>
  if (d.includes('high') || d.includes('hard')) return <Badge className="bg-red-100 text-red-700 border-red-200 text-xs hover:bg-red-100">{difficulty}</Badge>
  return <Badge variant="secondary" className="text-xs">{difficulty}</Badge>
}

function SocialCard({ platform, content, icon }: { platform: string; content: string; icon: React.ReactNode }) {
  if (!content) return null
  return (
    <div className="backdrop-blur-md bg-white/60 border border-white/[0.18] rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold text-foreground">{platform}</span>
        </div>
        <CopyButton text={content} />
      </div>
      <div className="text-sm text-foreground/80 whitespace-pre-wrap">{content}</div>
    </div>
  )
}

export default function ContentReview({ content, images, campaignTopic, isGeneratingImages, onGenerateGraphics, onBack }: ContentReviewProps) {
  if (!content) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">No content generated yet.</p>
          <Button onClick={onBack} variant="outline" className="rounded-xl">Go Back</Button>
        </div>
      </div>
    )
  }

  const seo = content.seo_analysis
  const blog = content.blog_post
  const social = content.social_media
  const landing = content.landing_page
  const primaryKeywords = Array.isArray(seo?.primary_keywords) ? seo.primary_keywords : []
  const longTailKeywords = Array.isArray(seo?.long_tail_keywords) ? seo.long_tail_keywords : []
  const metaDescs = Array.isArray(seo?.meta_descriptions) ? seo.meta_descriptions : []
  const competitorGaps = Array.isArray(seo?.competitor_gaps) ? seo.competitor_gaps : []
  const benefits = Array.isArray(landing?.benefits) ? landing.benefits : []
  const keywordsUsed = Array.isArray(blog?.keywords_used) ? blog.keywords_used : []
  const imageList = Array.isArray(images) ? images : []

  return (
    <div className="p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground">{campaignTopic}</h2>
          {content.tone_applied && <p className="text-xs text-muted-foreground mt-1">Tone: {content.tone_applied}</p>}
        </div>
        <Button onClick={onBack} variant="outline" className="rounded-xl text-sm">Back to Dashboard</Button>
      </div>

      {content.campaign_summary && (
        <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5 mb-6">
          <h3 className="text-sm font-semibold text-foreground mb-2">Campaign Summary</h3>
          <div className="text-sm text-foreground/80">{renderMarkdown(content.campaign_summary)}</div>
        </div>
      )}

      <div className="flex gap-6 min-h-0">
        {/* SEO Sidebar */}
        <div className="w-[320px] flex-shrink-0">
          <ScrollArea className="h-[calc(100vh-260px)]">
            <div className="space-y-5 pr-3">
              <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TbSeo className="w-5 h-5 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">Primary Keywords</h3>
                </div>
                {primaryKeywords.length === 0 ? <p className="text-xs text-muted-foreground">No keywords found</p> : (
                  <div className="space-y-3">
                    {primaryKeywords.map((kw, i) => (
                      <div key={i} className="p-3 bg-secondary/40 rounded-lg space-y-1.5">
                        <p className="text-sm font-medium text-foreground">{kw.keyword ?? ''}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {kw.search_volume && <Badge variant="outline" className="text-xs">{kw.search_volume}</Badge>}
                          {kw.difficulty && <DifficultyBadge difficulty={kw.difficulty} />}
                          {kw.intent && <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs hover:bg-blue-100">{kw.intent}</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {longTailKeywords.length > 0 && (
                <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <BiTargetLock className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Long-tail Keywords</h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {longTailKeywords.map((kw, i) => <Badge key={i} variant="secondary" className="text-xs">{kw}</Badge>)}
                  </div>
                </div>
              )}

              {competitorGaps.length > 0 && (
                <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AiOutlineFileSearch className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Competitor Gaps</h3>
                  </div>
                  <ul className="space-y-2">
                    {competitorGaps.map((gap, i) => (
                      <li key={i} className="text-xs text-foreground/80 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                        {gap}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {seo?.keyword_density_target && (
                <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-4">
                  <p className="text-xs text-muted-foreground font-medium">Keyword Density Target</p>
                  <p className="text-sm font-semibold text-foreground mt-1">{seo.keyword_density_target}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Main Content Tabs */}
        <div className="flex-1 min-w-0">
          <Tabs defaultValue="blog" className="h-full">
            <TabsList className="mb-4 bg-white/60 backdrop-blur-md rounded-xl border border-white/[0.18]">
              <TabsTrigger value="blog" className="gap-1.5 rounded-lg text-xs"><MdOutlineArticle className="w-4 h-4" />Blog</TabsTrigger>
              <TabsTrigger value="social" className="gap-1.5 rounded-lg text-xs"><BsTwitterX className="w-3.5 h-3.5" />Social</TabsTrigger>
              <TabsTrigger value="landing" className="gap-1.5 rounded-lg text-xs"><MdOutlineLandscape className="w-4 h-4" />Landing Page</TabsTrigger>
              <TabsTrigger value="seo" className="gap-1.5 rounded-lg text-xs"><TbSeo className="w-4 h-4" />SEO Meta</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[calc(100vh-320px)]">
              <TabsContent value="blog" className="mt-0 space-y-4">
                <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{blog?.title ?? 'Untitled Blog Post'}</h3>
                      {blog?.word_count && <p className="text-xs text-muted-foreground mt-1">{blog.word_count} words</p>}
                    </div>
                    <CopyButton text={`${blog?.title ?? ''}\n\n${blog?.content ?? ''}`} />
                  </div>
                  {keywordsUsed.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {keywordsUsed.map((kw, i) => <Badge key={i} variant="outline" className="text-xs">{kw}</Badge>)}
                    </div>
                  )}
                  <Separator className="mb-4" />
                  <div className="prose prose-sm max-w-none text-foreground/85">
                    {renderMarkdown(blog?.content ?? '')}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="social" className="mt-0 space-y-4">
                <SocialCard platform="Twitter / X" content={social?.twitter ?? ''} icon={<BsTwitterX className="w-4 h-4" />} />
                <SocialCard platform="LinkedIn" content={social?.linkedin ?? ''} icon={<BsLinkedin className="w-4 h-4 text-blue-600" />} />
                <SocialCard platform="Instagram" content={social?.instagram ?? ''} icon={<BsInstagram className="w-4 h-4 text-pink-500" />} />
                <SocialCard platform="Facebook" content={social?.facebook ?? ''} icon={<BsFacebook className="w-4 h-4 text-blue-500" />} />
              </TabsContent>

              <TabsContent value="landing" className="mt-0 space-y-4">
                <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-6 space-y-4">
                  <div className="flex justify-end"><CopyButton text={`${landing?.headline ?? ''}\n${landing?.subheadline ?? ''}\n\n${benefits.map(b => `${b.title}: ${b.description}`).join('\n')}\n\nCTA: ${landing?.cta_text ?? ''}\n${landing?.cta_description ?? ''}`} /></div>
                  <div className="text-center py-6 space-y-3">
                    <h3 className="text-2xl font-bold text-foreground">{landing?.headline ?? ''}</h3>
                    <p className="text-base text-muted-foreground max-w-lg mx-auto">{landing?.subheadline ?? ''}</p>
                  </div>
                  {benefits.length > 0 && (
                    <>
                      <Separator />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        {benefits.map((b, i) => (
                          <div key={i} className="p-4 bg-secondary/30 rounded-xl">
                            <h4 className="text-sm font-semibold text-foreground mb-1">{b.title ?? ''}</h4>
                            <p className="text-xs text-muted-foreground">{b.description ?? ''}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {(landing?.cta_text || landing?.cta_description) && (
                    <div className="text-center py-4 space-y-2">
                      <div className="inline-block px-8 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm shadow-md shadow-primary/25">{landing?.cta_text ?? 'Get Started'}</div>
                      {landing?.cta_description && <p className="text-xs text-muted-foreground">{landing.cta_description}</p>}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="seo" className="mt-0 space-y-4">
                {metaDescs.length === 0 ? (
                  <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-8 text-center">
                    <p className="text-sm text-muted-foreground">No meta descriptions generated</p>
                  </div>
                ) : metaDescs.map((meta, i) => (
                  <div key={i} className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">{meta.page_type ?? 'Page'}</Badge>
                      <CopyButton text={meta.description ?? ''} />
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-border">
                      <p className="text-sm text-blue-600 font-medium mb-0.5">{campaignTopic} - {meta.page_type ?? ''}</p>
                      <p className="text-xs text-green-700 mb-1">example.com/{(meta.page_type ?? '').toLowerCase().replace(/\s+/g, '-')}</p>
                      <p className="text-xs text-foreground/70">{meta.description ?? ''}</p>
                    </div>
                  </div>
                ))}
              </TabsContent>
            </ScrollArea>
          </Tabs>

          {/* Generate Graphics Section */}
          <div className="mt-6">
            <Separator className="mb-6" />
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HiOutlinePhotograph className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Campaign Graphics</h3>
              </div>
              <Button onClick={onGenerateGraphics} disabled={isGeneratingImages} variant="outline" className="gap-2 rounded-xl text-sm">
                {isGeneratingImages ? (
                  <><div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> Generating...</>
                ) : (
                  <><HiOutlineSparkles className="w-4 h-4" /> Generate Graphics</>
                )}
              </Button>
            </div>
            {imageList.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {imageList.map((img, i) => (
                  <div key={i} className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl overflow-hidden">
                    {img.file_url && (
                      <div className="aspect-video bg-muted relative">
                        <img src={img.file_url} alt={img.alt_text ?? 'Campaign graphic'} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-4 space-y-2">
                      {img.alt_text && <p className="text-xs text-muted-foreground">{img.alt_text}</p>}
                      {img.suggested_usage && <Badge variant="secondary" className="text-xs">{img.suggested_usage}</Badge>}
                      {img.design_notes && <p className="text-xs text-foreground/70">{img.design_notes}</p>}
                      {img.file_url && (
                        <a href={img.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium">
                          <FiDownload className="w-3.5 h-3.5" /> Download
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
