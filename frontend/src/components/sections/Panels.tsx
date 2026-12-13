import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

export type PanelId = 'start' | 'login' | 'privacy' | 'terms' | 'medical'

const PANELS: Record<PanelId, { title: string; body: string[] }> = {
  start: { title: 'MediQora is not open yet', body: ['This is an early preview. There are no accounts to create and we are not collecting your details.'] },
  login: { title: 'Log in opens later', body: ['Accounts have not been built yet. Please do not send medical documents anywhere on the strength of this preview.'] },
  privacy: { title: 'Privacy, in this preview', body: ['This page has no accounts, no analytics and no upload. What you tap in the demonstrations stays in your browser and is gone when you reload.', 'A full privacy policy will be published before any real data is accepted.'] },
  terms: { title: 'Terms', body: ['This is a demonstration with fictional data, offered for viewing only. No service is being provided yet.', 'Terms of service will be published before accounts open.'] },
  medical: { title: 'Medical disclaimer', body: ['MediQora explains and organises health information. It does not diagnose conditions, recommend treatment or replace a qualified doctor.', 'Everything shown here is made up. If you have urgent symptoms, contact a doctor or emergency services. In India, dial 112.'] },
}

export function Panels({ open, onClose }: { open: PanelId | null; onClose: () => void }) {
  const panel = open ? PANELS[open] : null
  return (
    <Dialog open={!!panel} title={panel?.title ?? ''} onClose={onClose}>
      {panel?.body.map((p) => <p key={p}>{p}</p>)}
      <Button onClick={onClose}>Close</Button>
    </Dialog>
  )
}
