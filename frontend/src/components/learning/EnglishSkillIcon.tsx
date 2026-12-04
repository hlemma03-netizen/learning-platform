import {
  BookOpen,
  BookOpenCheck,
  BookOpenText,
  GraduationCap,
  Headphones,
  Languages,
  MessageCircle,
  MessagesSquare,
  Mic,
  PenLine,
  Target,
  type LucideIcon,
} from 'lucide-react'

const iconsBySkill: Record<string, LucideIcon> = {
  speaking: Mic,
  'speaking and pronunciation': Mic,
  'everyday english and conversation': MessageCircle,
  listening: Headphones,
  grammar: BookOpenCheck,
  vocabulary: Languages,
  reading: BookOpenText,
  'reading comprehension': BookOpenText,
  writing: PenLine,
  'beginner english': BookOpen,
  'business english': MessagesSquare,
  'academic english': GraduationCap,
  'ielts preparation': Target,
}

interface EnglishSkillIconProps {
  skill: string
  className?: string
}

export function EnglishSkillIcon({
  skill,
  className = 'h-5 w-5',
}: EnglishSkillIconProps) {
  const Icon = iconsBySkill[skill.trim().toLowerCase()] ?? BookOpen
  return <Icon className={className} aria-hidden="true" />
}
