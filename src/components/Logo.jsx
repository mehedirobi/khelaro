import { Trophy } from "lucide-react";

const Logo = ({ light = false }) => {
  return (
    <span className="inline-flex shrink-0 items-center gap-3">
      {/* Brand icon */}
      <span
        aria-hidden="true"
        className={`flex h-11 w-11 shrink-0 items-center justify-center
          rounded-2xl ${
            light
              ? "bg-green-400 text-[#0B2E1B]"
              : "bg-green-600 text-white"
          }`}
      >
        <Trophy className="h-6 w-6" strokeWidth={2.2} />
      </span>

      {/* Brand identity */}
      <span className="flex flex-col gap-1.5">
        <span
          className={`text-[26px] font-extrabold leading-none tracking-tight ${
            light ? "text-white" : "text-[#0B2E1B]"
          }`}
        >
          Khelaro
        </span>

        <span
          className={`text-[10px] font-semibold uppercase leading-none tracking-[0.14em] ${
            light ? "text-green-100" : "text-gray-600"
          }`}
        >
          Play. Book. Enjoy.
        </span>
      </span>
    </span>
  );
};

export default Logo;