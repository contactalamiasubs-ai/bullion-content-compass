export const GOOGLE_TAG_MANAGER_ID = "GTM-5CFD63CM";

// Shared SSR bootstrap: a GTM container uses gtm.js, not gtag.js/config.
export const googleTagManagerScript = `(function(w,d,s,l,i){
if(d.getElementById('goldcenter-gtm-loader'))return;
w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.id='goldcenter-gtm-loader';j.async=true;
j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GOOGLE_TAG_MANAGER_ID}');`;