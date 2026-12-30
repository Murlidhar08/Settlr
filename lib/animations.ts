import { type Transition, type Variants } from "framer-motion";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_EXIT = [0.4, 0, 1, 1] as const;

export const springTransition: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
};

export const fadeTransition: Transition = {
  duration: 0.2,
  ease: EASE_OUT,
};

export const staggerContainer: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

export const fadeInUp = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.15, ease: EASE_EXIT },
  },
};

export const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
    },
  },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: EASE_OUT,
    },
  },
};

// Kept static for calm auth/error hero panels and reduced-motion discipline
export const floatAnimate = {
  y: 0,
};

export const floatTransition: Transition = {
  duration: 0,
};
