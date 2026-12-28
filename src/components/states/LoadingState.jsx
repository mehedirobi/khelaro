
import { motion, useReducedMotion } from "framer-motion";
import { Loader2 } from "lucide-react";
import ScrollReveal from "../ScrollReveal";

const LoadingState = ({
  message = "Loading...",
  description = "Please wait while we prepare everything for you.",
  fullScreen = false,
  showSpinner = true,
  className = "",
}) => {
  const reduceMotion = useReducedMotion();

  const transition = {
    duration: reduceMotion ? 0 : 0.4,
    ease: [0.22, 1, 0.36, 1],
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={[
        "relative flex w-full items-center justify-center overflow-hidden px-5 text-center",
        fullScreen
          ? "min-h-screen bg-gradient-to-b from-white via-green-50/30 to-white"
          : "min-h-[320px] rounded-2xl bg-white",
        className,
      ].join(" ")}
    >
      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-20 -top-20 h-52 w-52 rounded-full bg-green-100/30 blur-3xl" />
        <div className="absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-emerald-100/30 blur-3xl" />
      </div>

      <ScrollReveal
        className="relative z-10 flex w-full max-w-sm flex-col items-center"
      >
        {/* Loading Indicator */}
        {showSpinner && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              ...transition,
              delay: reduceMotion ? 0 : 0.05,
            }}
            className="relative mb-6 flex h-20 w-20 items-center justify-center"
          >
            {/* Outer Ring */}
            <motion.div
              aria-hidden="true"
              animate={
                reduceMotion
                  ? undefined
                  : { rotate: 360 }
              }
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 rounded-[26px] border border-dashed border-green-200"
            />

            {/* Inner Background */}
            <div className="absolute inset-2 rounded-[21px] border border-green-100 bg-gradient-to-br from-green-50 to-emerald-50 shadow-sm shadow-green-900/5" />

            {/* Spinner */}
            <Loader2
              size={30}
              strokeWidth={2.2}
              className="relative z-10 text-green-600"
              aria-hidden="true"
            />

            {/* Decorative Dot */}
            <motion.span
              aria-hidden="true"
              animate={
                reduceMotion
                  ? undefined
                  : {
                      scale: [1, 1.3, 1],
                      opacity: [0.6, 1, 0.6],
                    }
              }
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500"
            />
          </motion.div>
        )}

        {/* Loading Text */}
        <div>
          <h2 className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">
            {message}
          </h2>

          {description && (
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
              {description}
            </p>
          )}
        </div>

        {/* Animated Progress Indicator */}
        {showSpinner && (
          <div
            aria-hidden="true"
            className="mt-6 h-1 w-32 overflow-hidden rounded-full bg-green-100"
          >
            <motion.div
              animate={
                reduceMotion
                  ? { width: "100%" }
                  : {
                      x: ["-100%", "250%"],
                    }
              }
              transition={{
                duration: 1.5,
                repeat: reduceMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-green-500 to-emerald-400"
            />
          </div>
        )}
      </ScrollReveal>

      <span className="sr-only">
        Loading, please wait.
      </span>
    </div>
  );
};

export default LoadingState;
