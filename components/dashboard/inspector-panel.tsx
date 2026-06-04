"use client"

import { ScoreChart } from "./score-chart"
import { IssueCard } from "./issue-card"
import { Badge } from "@/components/ui/badge"
import { FileWarning } from "lucide-react"

interface Issue {
  id: string
  title: string
  sourceText?: string
  currentContrast: string
  status: "fail" | "warning"
  suggestion: string
  suggestedColor: string
}

interface InspectorPanelProps {
  score: number
  issues: Issue[]
  selectedIssueId: string | null
  onSelectIssue: (id: string | null) => void
  onPreviewFix: (id: string) => void
}

export function InspectorPanel({
  score,
  issues,
  selectedIssueId,
  onSelectIssue,
  onPreviewFix,
}: InspectorPanelProps) {
  const failCount = issues.filter(i => i.status === "fail").length
  const warningCount = issues.filter(i => i.status === "warning").length

  return (
    <div className="w-[380px] h-full flex flex-col bg-card border-l border-border min-h-0">
      {/* Score Section */}
      <div className="p-6 border-b border-border flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">접근성 점수</h2>
          <Badge variant="outline" className="text-xs">WCAG 2.1 AA</Badge>
        </div>
        <ScoreChart score={score} maxScore={100} />
      </div>

      {/* Issues Summary */}
      <div className="px-6 py-4 border-b border-border flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileWarning className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">대비 문제</span>
          </div>
          <div className="flex items-center gap-2">
            {failCount > 0 && (
              <Badge variant="destructive" className="text-xs px-2 py-0.5">
                {failCount}개 오류
              </Badge>
            )}
            {warningCount > 0 && (
              <Badge className="text-xs px-2 py-0.5 bg-warning text-warning-foreground">
                {warningCount}개 경고
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="flex-1 overflow-y-auto min-h-0 content-scrollbar">
        <div className="p-4 space-y-3">
          {issues.map((issue, index) => (
            <IssueCard
              key={issue.id}
              id={issue.id}
              // 💡 [처방 3] 왼쪽 마커 숫자와 완벽 동기화되도록 제목 앞에 번호(1., 2., 3...)를 강제로 붙여줍니다!
              title={`${index + 1}. ${issue.title}`}
              sourceText={issue.sourceText}
              currentContrast={issue.currentContrast}
              status={issue.status}
              suggestion={issue.suggestion}
              suggestedColor={issue.suggestedColor}
              isSelected={selectedIssueId === issue.id}
              onSelect={onSelectIssue}
              onPreview={onPreviewFix}
            />
          ))}
        </div>
      </div>
    </div>
  )
}