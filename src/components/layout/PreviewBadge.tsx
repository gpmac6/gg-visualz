import { isPreview } from '../../lib/preview.ts'
import { formsReady } from '../../lib/content.ts'

/** Visible only in preview mode, so the owner knows placeholders are showing. */
export default function PreviewBadge() {
  if (!isPreview) return null
  return (
    <details className="group fixed bottom-4 left-4 z-[96] max-w-[16rem] border border-volt/50 bg-ink/90 text-[11px] leading-snug text-paper/80 backdrop-blur">
      <summary className="eyebrow flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-[10px] text-volt [&::-webkit-details-marker]:hidden">
        <span className="size-1.5 animate-pulse bg-volt" /> Preview mode{!formsReady && <span className="text-[#ffb4a8]">· setup needed</span>}
      </summary>
      <div className="px-3 pb-3">
        Placeholders are visible only to you. Public visitors never see them.
        {!formsReady && <span className="mt-1 block text-[#ffb4a8]">Booking form not connected yet — add your EmailJS or Formspree details in src/config/site.ts.</span>}
        {!import.meta.env.DEV && (
          <a className="mt-1 block underline" href="?preview=0">
            Exit preview
          </a>
        )}
      </div>
    </details>
  )
}
