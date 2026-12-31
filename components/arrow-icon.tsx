type ArrowDirection = "north-east" | "right" | "up" | "down";

export function ArrowIcon({ direction = "north-east" }: { direction?: ArrowDirection }) {
  const paths: Record<ArrowDirection, string> = {
    "north-east": "M7 17 17 7M8 7h9v9",
    right: "M5 12h14m-6-6 6 6-6 6",
    up: "M12 19V5m-6 6 6-6 6 6",
    down: "M12 5v14m6-6-6 6-6-6",
  };

  return (
    <svg
      aria-hidden="true"
      className={`arrow-icon arrow-icon-${direction}`}
      fill="none"
      focusable="false"
      viewBox="0 0 24 24"
    >
      <path d={paths[direction]} />
    </svg>
  );
}
