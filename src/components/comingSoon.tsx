/** Veil over a locked project's image: it is listed, but has no page yet. */
export const ComingSoonVeil: React.FC = () => (
  <span className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 text-[11px] text-white uppercase">
    Coming soon
  </span>
);
