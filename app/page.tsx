"use client"

import { useState } from "react"
import { Header } from "@/components/dashboard/header"
import { WebsiteVisualizer } from "@/components/dashboard/website-visualizer"
import { InspectorPanel } from "@/components/dashboard/inspector-panel"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

const fallbackIssues = [
  {
    id: "error-1",
    title: "분석 결과가 여기에 표시됩니다",
    currentContrast: "-",
    status: "warning" as const,
    suggestion: "상단 URL 입력 후 분석 버튼을 눌러주세요",
    suggestedColor: "rgb(255, 255, 255)",
  },
]

type ApiItem = {
  tag: string
  text: string
  ratio: number
  isLargeText: boolean
  isPassAA: boolean
  isPassAAA: boolean
  recommendationAA: string | null
  recommendationAAA: string | null
  rect: { x: number; y: number; width: number; height: number }
}

type AnalyzeResponse = {
  success: boolean
  data?: ApiItem[]
  screenshot?: string
  error?: string
}

type Issue = {
  id: string
  title: string
  tag?: string
  sourceText?: string
  rect?: { x: number; y: number; width: number; height: number }
  currentContrast: string
  status: "fail" | "warning"
  suggestion: string
  suggestedColor: string
}

export default function AccessiCheckDashboard() {
  const [url, setUrl] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [issues, setIssues] = useState<Issue[]>(fallbackIssues)
  const [score, setScore] = useState(100)
  const [screenshot, setScreenshot] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!url) return

    setIsAnalyzing(true)
    setSelectedIssueId(null)

    toast.info("웹사이트 분석 중...", {
      description: "대비 접근성 문제를 검사하고 있습니다",
    })

    try {
      const response = await fetch("/api/check-contrast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })

      const result = (await response.json()) as AnalyzeResponse
      if (!response.ok || !result.success) {
        throw new Error(result.error || "분석 중 오류가 발생했습니다.")
      }

      setScreenshot(result.screenshot ?? null)
      const report = result.data ?? []
      const nonPassAA = report.filter((item) => !item.isPassAA)

      if (report.length === 0) {
        setIssues([
          {
            id: "error-1",
            title: "분석 결과 없음",
            currentContrast: "-",
            status: "warning",
            suggestion: "분석 가능한 텍스트 요소를 찾지 못했습니다.",
            suggestedColor: "rgb(255, 255, 255)",
          },
        ])
        setScore(100)
        toast.info("분석 완료", { description: "검사 가능한 텍스트를 찾지 못했습니다." })
        return
      }

      const mappedIssues: Issue[] = nonPassAA.length
        ? nonPassAA.map((item, index) => ({
            id: `error-${index + 1}`,
            title: `${item.tag} 요소 대비 부족`,
            tag: item.tag,
            sourceText: item.text,
            rect: item.rect,
            currentContrast: `${item.ratio}:1`,
            status: item.isPassAAA ? "warning" : "fail",
            suggestion: item.ratio === 1
              ? `📸 [확인 필요] 명도비가 1:1로 측정되었습니다. 만약 글자 뒤 배경이 '이미지', '영상', '그라데이션'인 경우 자동 검사기가 색상을 읽지 못할 수 있으니, 이 영역은 CCA 프로그램으로 수동 검증을 권장합니다.`
              : item.isLargeText
                ? `💡 [큰 글씨 기준] 합격 기준은 3.0:1 이상입니다. 현재 명도비는 ${item.ratio}:1 로 기준보다 낮습니다. ${
                    item.recommendationAA ? `추천 색상(${item.recommendationAA})을 적용해 보세요.` : "색상을 더 어둡거나 밝게 조절해 주세요."
                  }`
                : `💡 [일반 본문 글씨 기준] 합격 기준은 4.5:1 이상이어야 안전하게 읽을 수 있습니다. 현재 명도비는 ${item.ratio}:1 로 기준에 미달합니다. ${
                    item.recommendationAA ? `추천 색상(${item.recommendationAA})으로 변경을 권장합니다.` : "색상 대비를 더 높여주세요."
                  }`,
            suggestedColor: item.recommendationAAA ?? item.recommendationAA ?? "rgb(255, 255, 255)",
          }))
        : [
            {
              id: "error-1",
              title: "AA 기준 대비 통과",
              currentContrast: `${report[0].ratio}:1`,
              status: "warning",
              suggestion: "모든 검사 항목이 웹 접근성 AA 기준을 통과했습니다.",
              suggestedColor: "rgb(255, 255, 255)",
            },
          ]

      setIssues(mappedIssues)

      const passedAA = report.filter((item) => item.isPassAA).length
      const nextScore = Math.round((passedAA / report.length) * 100)
      setScore(nextScore)

      toast.success("분석 완료!", {
        description: `${nonPassAA.length}개의 AA 미통과 요소를 발견했습니다`,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "분석 중 오류가 발생했습니다."
      toast.error("분석 실패", { description: message })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSelectIssue = (id: string | null) => {
    setSelectedIssueId(id === selectedIssueId ? null : id)
  }

  const handlePreviewFix = (id: string) => {
    toast.info("미리보기 모드", {
      description: "이 문제에 대한 제안된 수정사항을 표시합니다",
    })
  }

  const handleRefreshPreview = async () => {
    if (!url || isAnalyzing) return
    await handleAnalyze()
  }

  // 💡 [새 기능] 검색 초기화면으로 완벽하게 되돌려놓는 마법의 청소 함수
  const handleReset = () => {
    setUrl("")
    setScreenshot(null)
    setIssues(fallbackIssues)
    setScore(100)
    setSelectedIssueId(null)
    toast.success("초기화 완료", { description: "새로운 사이트를 분석할 준비가 되었습니다." })
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* 💡 헤더에 초기화 함수(onReset)를 바인딩하여 내려보냅니다. */}
      <Header
        url={url}
        onUrlChange={setUrl}
        onAnalyze={handleAnalyze}
        isAnalyzing={isAnalyzing}
        onReset={handleReset}
      />
      
      <main className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Panel */}
        <div className="flex-1 p-4 flex flex-col h-full min-h-0 overflow-hidden">
          <WebsiteVisualizer
            url={url}
            screenshot={screenshot}
            isAnalyzing={isAnalyzing}
            onRefreshPreview={handleRefreshPreview}
            markers={issues
              .filter((issue) => issue.rect)
              .map((issue) => ({
                id: issue.id,
                label: issue.tag ?? "TEXT",
                rect: issue.rect!,
                status: issue.status,
              }))}
            selectedMarkerId={selectedIssueId}
            onSelectMarker={handleSelectIssue}
          />
        </div>
        
        {/* Right Panel */}
        <div className="w-[380px] h-full min-h-0 flex-shrink-0">
          <InspectorPanel
            score={score}
            issues={issues}
            selectedIssueId={selectedIssueId}
            onSelectIssue={handleSelectIssue}
            onPreviewFix={handlePreviewFix}
          />
        </div>
      </main>
      
      <Toaster />
    </div>
  )
}