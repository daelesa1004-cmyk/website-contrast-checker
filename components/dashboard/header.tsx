"use client"

import { Search, Bell, Settings, User } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  url: string
  onUrlChange: (url: string) => void
  onAnalyze: () => void
  isAnalyzing: boolean
  onReset: () => void // 💡 부모에게서 받아온 초기화 함수 정의
}

export function Header({ url, onUrlChange, onAnalyze, isAnalyzing, onReset }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card flex-shrink-0">
      {/* 💡 로고 영역: 이름을 변경하고 클릭 시 초기화 화면으로 리다이렉트 시킵니다. */}
      <button 
        onClick={onReset}
        className="flex items-center gap-2 font-bold text-foreground hover:opacity-80 transition-all bg-transparent border-none p-0 cursor-pointer text-left focus:outline-none"
      >
        <div className="flex items-center justify-center w-6 h-6 rounded bg-foreground text-background font-black text-xs">
          A
        </div>
        <span className="text-base font-semibold tracking-tight">웹사이트 명도대비 검사기</span>
      </button>

      {/* 중앙 검색/분석 바 */}
      <div className="flex-1 max-w-xl mx-4 flex items-center gap-2 bg-background border border-border rounded-md px-3 py-1">
        <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          placeholder="분석할 웹사이트 주소(URL)를 입력하세요"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          className="flex-1 bg-transparent border-none text-xs text-foreground focus:outline-none placeholder:text-muted-foreground"
          onKeyDown={(e) => e.key === "Enter" && !isAnalyzing && onAnalyze()}
        />
        <Button 
          size="sm" 
          onClick={onAnalyze} 
          disabled={isAnalyzing || !url.trim()}
          className="bg-foreground text-background hover:bg-foreground/90 h-7 text-xs px-3 font-medium flex-shrink-0"
        >
          {isAnalyzing ? "분석 중..." : "분석"}
        </Button>
      </div>

      {/* 우측 유틸 아이콘 영역 */}
      <div className="flex items-center gap-4 text-muted-foreground">
        <Bell className="h-4 w-4 hover:text-foreground cursor-pointer transition-colors" />
        <Settings className="h-4 w-4 hover:text-foreground cursor-pointer transition-colors" />
        <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-foreground cursor-pointer hover:bg-muted/80 transition-all">
          <User className="h-3.5 w-3.5" />
        </div>
      </div>
    </header>
  )
}