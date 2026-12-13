import { ArrowRight, Cpu, Drama, Music2, Palette, Sparkles, Trophy } from 'lucide-react'

const categoryIcons = {
  music: Music2,
  cpu: Cpu,
  trophy: Trophy,
  drama: Drama,
  palette: Palette,
  sparkles: Sparkles,
}

export default function CategoryCard({ category, active, onClick }) {
  const Icon = categoryIcons[category.icon] || Sparkles
  return (
    <button className={`category-card tone-${category.tone} ${active ? 'category-card-active' : ''}`} onClick={onClick}>
      <span className="category-icon"><Icon size={20} strokeWidth={1.8} /></span>
      <span>{category.label}</span>
      <ArrowRight className="category-arrow" size={15} />
    </button>
  )
}
