import { familyOf } from "../../lib/formats";

export function FormatTile({ ext }: { ext: string }) {
  return (
    <span className={`tile tile-${familyOf(ext)}`} aria-hidden="true">
      {ext.slice(0, 4).toUpperCase() || "?"}
    </span>
  );
}
