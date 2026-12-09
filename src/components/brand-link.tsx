import Link from "next/link";
import { CatalystLogo } from "@/components/catalyst-logo";

export default function BrandLink() {
  return (
    <Link href="/" className="mr-auto flex min-h-12 items-center">
      <CatalystLogo className="h-5 sm:h-6" />
    </Link>
  );
}
