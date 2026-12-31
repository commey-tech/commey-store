import { notFound } from "next/navigation";

/** Sends unknown addresses to the store's own "not found" page, with navigation intact. */
export default function Missing() {
  notFound();
}
