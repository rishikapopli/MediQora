export function RoomHead({ no, title, children }: { no: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <header className="mx-auto max-w-3xl text-center">
      <p className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-plum font-serif text-xl text-porcelain">{no}</p>
      <h2 className="mt-5 text-[clamp(2.8rem,6vw,5rem)] leading-[0.96] tracking-[-0.015em]">{title}</h2>
      <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-soft">{children}</p>
    </header>
  )
}
