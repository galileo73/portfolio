type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function Card({ children, className = "" }: Props) {
  return (
    <div className={`relative min-w-0 rounded-2xl p-[1px] ${className}`}>
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/14 via-white/6 to-transparent" />
      <div className="relative rounded-2xl border border-[#26394a] bg-[#0d1b29] backdrop-blur-xl shadow-none">
        {children}
      </div>
    </div>
  );
}