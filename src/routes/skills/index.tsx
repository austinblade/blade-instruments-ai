import { createFileRoute, redirect } from '@tanstack/react-router'
import { skillHref, skills } from '@/lib/site'

export const Route = createFileRoute('/skills/')({
  beforeLoad: () => {
    throw redirect({ href: skillHref(skills[0].name) })
  },
})
