interface Props {
  text: string;
}

export function RichText({ text }: Props) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <span
              key={idx}
              className="mx-0.5 inline-block rounded-md bg-teal-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-teal-900 ring-1 ring-teal-200/70"
            >
              {part.slice(1, -1)}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
