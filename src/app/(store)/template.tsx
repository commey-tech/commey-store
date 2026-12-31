"use client";

import { useEffect, useState } from "react";

let visited = false;

/** Re-mounts on navigation, giving each page a short, quiet entrance. The first page shows at once. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => visited);
  useEffect(() => { visited = true; }, []);
  return <div className={animate ? "enter" : undefined}>{children}</div>;
}
