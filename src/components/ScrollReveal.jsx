import { motion, useReducedMotion } from "motion/react";

function ScrollReveal({
  as = "div",
  children,
  className = "",
  delay = 0,
  ...motionProps
}) {
  const reduceMotion = useReducedMotion();
  const MotionElement = motion[as];

  return (
    <MotionElement
      {...motionProps}
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: -25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.55,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </MotionElement>
  );
}

export default ScrollReveal;
