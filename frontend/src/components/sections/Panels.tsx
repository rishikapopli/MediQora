import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

export type PanelId = 'privacy' | 'terms' | 'medical'

const PANELS: Record<PanelId, { title: string; body: string[] }> = {
  privacy: { title: 'Privacy, in this preview', body: ['This early version is for trying out. On the demo website, visits are counted with Vercel Web Analytics: it records that the home address was opened, with the country, browser and device, without cookies. Nothing inside the app is sent to it: not a page you open, a search, a report or your account. On your own computer nothing is counted. If you create an account, your name, email address, mobile number, questions and reports are stored encrypted on this computer, and your password is kept only as a salted hash. Nothing is emailed to you. You can delete them under your profile and settings.', 'Nothing is sent to an AI service unless you ask for an explanation, a translation or an AI voice, or tick the box to analyse on upload. Blood reports send test names, numbers, ranges, age, sex and pregnancy answer. Other documents send their text with recognised personal details removed, which may miss some.', 'Searching the glossary, medicines or research sends your search words to public medical databases.', 'A full privacy policy will be published before MediQora is offered to other people.'] },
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
