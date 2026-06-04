"use client"

import { AlertTriangle, AlertCircle, Sparkles, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface IssueCardProps {
  id: string
  title: string
  sourceText?: string
  currentContrast: string
  status: "fail" | "warning"
  suggestion: string
  suggestedColor: string
  isSelected: boolean
  onSelect: (id: string) => void
  onPreview: (id: string) => void
}

export function IssueCard({
  id,
  title,
  sourceText,
  currentContrast,
  status,
  suggestion,
  suggestedColor,
  isSelected,
  onSelect,
  onPreview,
}: IssueCardProps) {
  return (
    <Card 
      className={`cursor-pointer transition-all hover:border-ring ${
        isSelected ? "border-ring bg-accent/50" : ""
      }`}
      onClick={() => onSelect(id)}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 p-1.5 rounded ${
            status === "fail" ? "bg-destructive/20" : "bg-warning/20"
          }`}>
            {status === "fail" ? (
              <AlertCircle className="h-4 w-4 text-destructive" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-warning" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm text-foreground mb-1">{title}</h4>
            {sourceText ? (
              <p className="text-xs text-muted-foreground mb-2 truncate" title={sourceText}>
                원문: {sourceText}
              </p>
            ) : null}
            
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-muted-foreground">현재:</span>
              <span className={`text-xs font-mono font-medium ${
                status === "fail" ? "text-destructive" : "text-warning"
              }`}>
                {currentContrast} ({status === "fail" ? "실패" : "AA 대형만 통과"})
              </span>
            </div>
            
            <div className="bg-secondary/50 rounded-md p-3 mb-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-3 w-3 text-chart-2" />
                <span className="text-xs font-medium text-chart-2">AI 제안</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{suggestion}</p>
              <div className="flex items-center gap-2">
                <div 
                  className="w-5 h-5 rounded border border-border"
                  style={{ backgroundColor: suggestedColor }}
                />
                <code className="text-xs font-mono text-foreground">{suggestedColor}</code>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full text-xs h-8"
              onClick={(e) => {
                e.stopPropagation()
                onPreview(id)
              }}
            >
              <Eye className="h-3 w-3 mr-1.5" />
              수정 미리보기
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
