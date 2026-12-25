// A pencil scribbling a line, for a topic whose questions are still being written (TK-18).
export const PencilIcon = () => (
  <svg role="img" aria-label="writing questions" viewBox="0 0 28 22" className="h-5.5 w-7 shrink-0 self-center overflow-visible">
    <path
      d="M2 18q1.33-3.2 2.67 0t2.67 0t2.66 0t2.67 0t2.67 0t2.66 0"
      pathLength={1}
      fill="none"
      strokeWidth="1.8"
      strokeDasharray="1"
      className="animate-pencil-line stroke-bt-gold motion-reduce:animate-none"
    />
    <g className="animate-pencil motion-reduce:translate-x-4 motion-reduce:animate-none">
      <g transform="translate(2 18) rotate(40)">
        <path d="M0 0L-2.6-5h5.2z" className="fill-bt-cream" />
        <path d="M-2.6-14.2h5.2V-5h-5.2z" className="fill-bt-gold" />
        <path d="M-2.6-17h5.2v2.8h-5.2z" className="fill-bt-coral" />
      </g>
    </g>
  </svg>
);
