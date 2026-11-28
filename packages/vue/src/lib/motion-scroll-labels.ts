/** Default name of a carousel slide, and of its position when the dots do not fit: "2 of 6". */
export const slideOf = (position: number, total: number): string => `${position} of ${total}`;

/** Default name of a carousel's position dot: "Go to slide 2". */
export const goToSlide = (position: number): string => `Go to slide ${position}`;
