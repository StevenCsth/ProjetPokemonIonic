import { readableTextColor, typeColor } from "../lib/color";

type TypeBadgeProps = { type: string; className?: string };

export default function TypeBadge({ type, className = "type-badge" }: TypeBadgeProps) {
  const background = typeColor(type);
  return (
    <span className={className} style={{ background, color: readableTextColor(background) }}>
      {type}
    </span>
  );
}
