import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

export type PanelId = 'start' | 'login' | 'privacy' | 'terms' | 'medical'

const PANELS: Record<PanelId, { title: string; body: string[] }> = {
  start: { title: 'MediQora is not open yet', body: ['This is an early preview, so there are no accounts to create and we are not collecting your details.', 'You can explore the product with a fictional record.'] },
  login: { title: 'Log in opens later', body: ['Accounts have not been built yet. Please do not send medical documents anywhere on the strength of this preview.'] },
  privacy: { title: 'Privacy, in this preview', body: ['This page has no accounts, no analytics and no upload. What you type into the demonstrations stays in your browser’s memory and is gone when you reload.', 'Links to outside sources open those websites, which have their own policies. A full privacy policy will be published before any real data is accepted.'] },
  terms: { title: 'Terms', body: ['This is a demonstration with fictional data, offered for viewing only. No service is being provided yet.', 'Terms of service will be published before accounts open.'] },
  medical: { title: 'Medical disclaimer', body: ['MediQora explains and organises health information. It does not diagnose conditions, recommend treatment or replace a qualified doctor.', 'All people, labs and results shown here are fictional. If you have urgent symptoms, contact a doctor or emergency services. In India, dial 112.'] },
}

export function Panels({ open, onClose }: { open: PanelId | null; onClose: () => void }) {
  const panel = open ? PANELS[open] : null
  return (
    <Dialog open={!!panel} title={panel?.title ?? ''} onClose={onClose}>
      {panel?.body.map((p) => <p key={p}>{p}</p>)}
      {open === 'start' ? (
        <a href="#product" onClick={onClose} className="inline-flex min-h-11 items-center rounded-full bg-plum px-5 text-sm font-semibold text-card hover:bg-plum-soft">Explore the product</a>
      ) : (
        <Button onClick={onClose}>Close</Button>
      )}
    </Dialog>
  )
}
