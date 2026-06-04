"use client"

interface ScoreChartProps {
  score: number
  maxScore: number
}

export function ScoreChart({ score, maxScore }: ScoreChartProps) {
  const percentage = (score / maxScore) * 100
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference
  
  const getScoreColor = () => {
    if (percentage >= 90) return "text-success"
    if (percentage >= 70) return "text-warning"
    return "text-destructive"
  }

  const getStrokeColor = () => {
    if (percentage >= 90) return "stroke-success"
    if (percentage >= 70) return "stroke-warning"
    return "stroke-destructive"
  }

  const getLabel = () => {
    if (percentage >= 90) return "우수"
    if (percentage >= 70) return "개선 필요"
    return "미흡"
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-secondary"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            className={getStrokeColor()}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.5s ease-in-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${getScoreColor()}`}>{score}</span>
          <span className="text-xs text-muted-foreground">/{maxScore}</span>
        </div>
      </div>
      <span className={`mt-2 text-sm font-medium ${getScoreColor()}`}>{getLabel()}</span>
    </div>
  )
}
