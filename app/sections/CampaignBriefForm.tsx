'use client'

import { useState } from 'react'
import { FiChevronRight } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export interface CampaignBrief {
  topic: string
  audience: string
  contentTypes: string[]
  tone: string
  instructions: string
}

interface CampaignBriefFormProps {
  onSubmit: (brief: CampaignBrief) => void
  isLoading: boolean
}

const contentTypeOptions = [
  { id: 'blog', label: 'Blog Post' },
  { id: 'social', label: 'Social Media' },
  { id: 'landing', label: 'Landing Page' },
  { id: 'meta', label: 'Meta Descriptions' },
]

const toneOptions = ['Professional', 'Casual', 'Persuasive', 'Technical']

export default function CampaignBriefForm({ onSubmit, isLoading }: CampaignBriefFormProps) {
  const [brief, setBrief] = useState<CampaignBrief>({
    topic: '',
    audience: '',
    contentTypes: ['blog', 'social', 'landing', 'meta'],
    tone: 'Professional',
    instructions: '',
  })
  const [validationError, setValidationError] = useState('')

  const handleContentTypeToggle = (typeId: string) => {
    setBrief(prev => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(typeId)
        ? prev.contentTypes.filter(t => t !== typeId)
        : [...prev.contentTypes, typeId],
    }))
  }

  const handleSubmit = () => {
    if (!brief.topic.trim()) {
      setValidationError('Please enter a campaign topic or title.')
      return
    }
    if (brief.contentTypes.length === 0) {
      setValidationError('Please select at least one content type.')
      return
    }
    setValidationError('')
    onSubmit(brief)
  }

  if (isLoading) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-12">
          <div className="flex flex-col items-center justify-center py-12 space-y-6">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <div className="text-center space-y-2">
              <p className="text-foreground font-semibold text-lg">Generating Your Campaign</p>
              <p className="text-muted-foreground text-sm max-w-sm">Analyzing keywords, writing content, and optimizing for SEO. This may take a minute...</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary animate-pulse" />SEO Analysis</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary/60 animate-pulse" />Content Writing</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary/30 animate-pulse" />Optimization</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">New Campaign</h2>
        <p className="text-sm text-muted-foreground mt-1">Fill in the brief to generate your marketing content package</p>
      </div>

      <div className="backdrop-blur-md bg-white/75 border border-white/[0.18] rounded-xl p-8 space-y-6 shadow-sm">
        <div className="space-y-2">
          <Label htmlFor="topic" className="text-sm font-medium">Campaign Topic / Title *</Label>
          <Input
            id="topic"
            placeholder="e.g., AI-Powered Customer Service Platform Launch"
            value={brief.topic}
            onChange={(e) => setBrief(prev => ({ ...prev, topic: e.target.value }))}
            className="rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
          <Textarea
            id="audience"
            placeholder="e.g., SaaS startup founders and CTOs aged 30-50 looking to improve customer support efficiency"
            value={brief.audience}
            onChange={(e) => setBrief(prev => ({ ...prev, audience: e.target.value }))}
            className="rounded-xl min-h-[80px]"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">Content Types</Label>
          <div className="grid grid-cols-2 gap-3">
            {contentTypeOptions.map(opt => (
              <label
                key={opt.id}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200 ${brief.contentTypes.includes(opt.id) ? 'border-primary/40 bg-primary/5' : 'border-border bg-transparent hover:border-primary/20'}`}
              >
                <Checkbox
                  checked={brief.contentTypes.includes(opt.id)}
                  onCheckedChange={() => handleContentTypeToggle(opt.id)}
                />
                <span className="text-sm font-medium text-foreground">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Tone of Voice</Label>
          <Select value={brief.tone} onValueChange={(val) => setBrief(prev => ({ ...prev, tone: val }))}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {toneOptions.map(tone => (
                <SelectItem key={tone} value={tone}>{tone}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="instructions" className="text-sm font-medium">Special Instructions (optional)</Label>
          <Textarea
            id="instructions"
            placeholder="e.g., Focus on ROI metrics, include competitor comparison, mention our free trial..."
            value={brief.instructions}
            onChange={(e) => setBrief(prev => ({ ...prev, instructions: e.target.value }))}
            className="rounded-xl min-h-[80px]"
          />
        </div>

        {validationError && (
          <p className="text-sm text-destructive font-medium">{validationError}</p>
        )}

        <Button onClick={handleSubmit} className="w-full gap-2 rounded-xl py-6 text-base shadow-md shadow-primary/20">
          <HiOutlineSparkles className="w-5 h-5" />
          Generate Content Package
          <FiChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
