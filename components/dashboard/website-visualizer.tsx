"use client"

import { useEffect } from "react" // 💡 스크롤 감지를 위해 useEffect를 불러옵니다.
import { Globe, Lock, RotateCw, Maximize2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type Marker = {
  id: string
  label: string
  rect: { x: number; y: number; width: number; height: number }
  status: "fail" | "warning"
}

interface WebsiteVisualizerProps {
  url: string
  screenshot: string | null
  isAnalyzing: boolean
  onRefreshPreview: () => void
  markers: Marker[]
  selectedMarkerId: string | null
  onSelectMarker: (id: string | null) => void
}

export function WebsiteVisualizer({
  url,
  screenshot,
  isAnalyzing,
  onRefreshPreview,
  markers,
  selectedMarkerId,
  onSelectMarker,
}: WebsiteVisualizerProps) {
  const hasUrl = Boolean(url.trim())

  // 💡 [핵심 기능] 오른쪽에서 카드가 선택되거나 왼쪽 마커가 클릭되면 자동으로 스르륵 스크롤 정중앙 이동!
  useEffect(() => {
    if (selectedMarkerId) {
      // 선택된 마커 번호의 ID를 추적합니다.
      const targetMarker = document.getElementById(`marker-${selectedMarkerId}`)
      if (targetMarker) {
        // block: "center"를 주어 해당 마커가 무조건 화면의 정중앙에 배치되도록 부드럽게 스크롤합니다.
        targetMarker.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "center",
        })
      }
    }
  }, [selectedMarkerId]) // selectedMarkerId가 바뀔 때마다 이 마법이 실시간 실행됩니다.

  return (
    <div className="flex-1 flex flex-col bg-card rounded-lg border border-border overflow-hidden">
      {/* 브라우저 상단 주소창 탭 영역 */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-secondary/50">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-destructive/60" />
          <div className="w-3 h-3 rounded-full bg-warning/60" />
          <div className="w-3 h-3 rounded-full bg-success/60" />
        </div>
        <div className="flex-1 flex items-center gap-2 ml-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground"
            onClick={onRefreshPreview}
            disabled={!hasUrl || isAnalyzing}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </Button>
          <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-md bg-input border border-border">
            <Lock className="h-3 w-3 text-success" />
            <Globe className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground truncate">{url || "분석할 URL을 입력하세요"}</span>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground">
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* 웹사이트 스크린샷 및 마커 레이어 영역 */}
      <div className="flex-1 bg-background overflow-auto content-scrollbar">
        {isAnalyzing ? (
          <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground">
            화면 캡처 및 대비 도 분석 중입니다...
          </div>
        ) : screenshot ? (
          <div className="relative w-full">
            <img src={screenshot} alt="웹사이트 미리보기" className="w-full h-auto block bg-muted/20" />
            {markers.map((marker, index) => {
              const left = marker.rect.x * 100
              const top = marker.rect.y * 100
              const width = marker.rect.width * 100
              const height = marker.rect.height * 100
              const isSelected = selectedMarkerId === marker.id
              const borderClass =
                marker.status === "fail"
                  ? isSelected
                    ? "border-destructive bg-destructive/20 ring-4 ring-destructive/30 z-50 scale-105 transition-all"
                    : "border-destructive/80 z-10"
                  : isSelected
                    ? "border-warning bg-warning/20 ring-4 ring-warning/30 z-50 scale-105 transition-all"
                    : "border-warning/80 z-10"

              return (
                <button
                  key={marker.id}
                  // 💡 [수정] useEffect가 스크롤 타겟으로 삼을 수 있도록 개별 ID 명찰을 달아줍니다.
                  id={`marker-${marker.id}`}
                  type="button"
                  className={`absolute border-2 rounded-sm ${borderClass}`}
                  style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
                  onClick={() => onSelectMarker(marker.id)}
                  title={`${index + 1}. ${marker.label}`}
                >
                  <span
                    className={`absolute -top-5 left-0 text-[10px] font-bold px-1 py-0.5 rounded text-white ${
                      marker.status === "fail" ? "bg-destructive" : "bg-warning"
                    }`}
                  >
                    {index + 1}
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground">
            URL 입력 후 분석 버튼을 누르면 캡처 화면이 표시됩니다.
          </div>
        )}
      </div>
      <div className="px-4 py-2 text-xs text-muted-foreground border-t border-border bg-secondary/30 flex-shrink-0">
        보안 정책으로 iframe이 막히는 사이트도 서버 캡처 이미지로 표시됩니다.
      </div>
    </div>
  )
}