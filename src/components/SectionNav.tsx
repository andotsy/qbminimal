import { Button } from '@/components/ui/button'

// A page's section buttons, as on Settings, Add and RSS. Narrow buttons, so Settings' nine fit
// in two rows on a phone.
export function SectionNav<I extends string>({ label, sections, current, onChange }: {
  label: string
  sections: readonly { id: I; title: string }[]
  current: I
  onChange: (id: I) => void
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-0.5">
      {sections.map(section => (
        <Button key={section.id} size="sm" variant={current === section.id ? 'secondary' : 'ghost'} className="px-2" aria-current={current === section.id ? 'page' : undefined} onClick={() => onChange(section.id)}>
          {section.title}
        </Button>
      ))}
    </nav>
  )
}
