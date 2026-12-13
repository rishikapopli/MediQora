export function RoomHead({ no, room, title, children, dark }: { no: string; room: string; title: React.ReactNode; children: React.ReactNode; dark?: boolean }) {
  return (
    <header className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
      <div>
        <p className={`plate ${dark ? 'border-porcelain/30' : 'border-plum/30'}`}><b>{no}</b> {room}</p>
        <h2 className="mt-6 text-[clamp(2.8rem,6.4vw,5.5rem)] leading-[0.95] tracking-[-0.015em]">{title}</h2>
      </div>
      <p className="max-w-md text-lg leading-relaxed">{children}</p>
    </header>
  )
}
