import { QuizTimer } from './components/QuizTimer'
import { useQuizTimeRemaining } from './quizTimer'

interface QuizCountdownProps {
  startedAt: string
  timeLimitMinutes: number
  onExpire: () => void
}

export function QuizCountdown({
  startedAt,
  timeLimitMinutes,
  onExpire,
}: QuizCountdownProps) {
  const remainingMs = useQuizTimeRemaining(startedAt, timeLimitMinutes, onExpire)
  return <QuizTimer remainingMs={remainingMs} />
}
