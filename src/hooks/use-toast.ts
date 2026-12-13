import { toast } from 'sonner'

export { toast }

// A failure, titled, with what went wrong below when the error says.
export function reportFailure(title: string, error: unknown) {
  toast.error(title, { description: error instanceof Error ? error.message : undefined })
}
