import Script from "next/script";
import { analyticsTag } from "@/lib/analytics";

/** Renders nothing unless NEXT_PUBLIC_GA_ID was set at build time to a GA4 or GTM id. */
export function Analytics() {
  const tag = analyticsTag(process.env.NEXT_PUBLIC_GA_ID);
  if (!tag) return null;
  if (tag.kind === "ga4") {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${tag.id}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${tag.id}');`}
        </Script>
      </>
    );
  }
  return (
    <Script id="gtm" strategy="afterInteractive">
      {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${tag.id}');`}
    </Script>
  );
}
