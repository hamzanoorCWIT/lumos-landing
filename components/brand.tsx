import { getSiteData } from "@/lib/cms";
import Image from "next/image";
import Link from "next/link";

export async function Brand() {
  const { copy: uiCopy, site } = await getSiteData();

  return (
    <Link className="brand" href={uiCopy["components__brand"]["text_1"]} aria-label={`${site.name} home`}>
      <Image src="/media/clinic/lumos-logo.png" width={751} height={163} alt={site.name} loading="eager" />
    </Link>
  );
}
