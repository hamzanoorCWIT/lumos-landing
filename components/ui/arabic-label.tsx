import { getSiteData } from "@/lib/cms";
/** Language switch label. Placeholder until an Arabic locale exists. */
export async function ArabicLabel() {
  const { copy: uiCopy } = await getSiteData();

  return (
    <span lang="ar" dir="rtl">
      {uiCopy["components__ui__arabic-label"]["text_1"]}</span>
  );
}
