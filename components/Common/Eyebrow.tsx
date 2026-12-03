// Small section label used on the home page: a short rule followed by the text.
const Eyebrow = ({ children, light }: { children: React.ReactNode; light?: boolean }) => (
  <div className="mb-3 flex items-center gap-3">
    <span className={`h-px w-6 ${light ? "bg-white/60" : "bg-primary"}`} />
    <span className={`text-sm font-semibold ${light ? "text-white/80" : "text-primary"}`}>
      {children}
    </span>
  </div>
);

export default Eyebrow;
