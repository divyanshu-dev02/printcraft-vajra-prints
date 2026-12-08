import type { ComponentProps } from "react";
import { Link } from "react-router-dom";

export default function BrowserLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "to"> & { href: string }) {
  return <Link {...props} to={href} />;
}
