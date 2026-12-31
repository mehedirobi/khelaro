import { createContext, useContext } from "react";
import { motion, useReducedMotion } from "framer-motion";

const ScrollRevealContext = createContext(false);

function ScrollReveal({
  as = "div",
  children,
  className = "",
  delay = 0,
  ...motionProps
}) {
  const reduceMotion = useReducedMotion();
  const isNestedReveal = useContext(ScrollRevealContext);
  const shouldReveal = !reduceMotion && !isNestedReveal;
  const MotionElement = motion[as];

  return (
    <ScrollRevealContext.Provider value={true}>
      <MotionElement
        {...motionProps}
        className={className}
        initial={shouldReveal ? { opacity: 0, y: -20 } : false}
        whileInView={
          shouldReveal ? { opacity: 1, y: 0 } : undefined
        }
        viewport={{ once: true }}
        transition={{
          duration: shouldReveal ? 0.55 : 0,
          delay: shouldReveal ? delay : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </MotionElement>
    </ScrollRevealContext.Provider>
  );
}

export default ScrollReveal;
