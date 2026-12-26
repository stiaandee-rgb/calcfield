/* Optional Cloudflare Web Analytics; only included in HTML by an explicitly enabled build. */
(function(){
 const meta=document.querySelector('meta[name="calcfield-metrics-token"]');
 if(!meta||!/^[a-fA-F0-9]{32}$/.test(meta.content))return;
 // Skip shared input URLs, query strings and signal-based opt-outs.
 if(location.search||location.hash.startsWith('#cf=')||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 const s=document.createElement('script');
 s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';
 s.setAttribute('data-cf-beacon',JSON.stringify({token:meta.content}));
 document.head.appendChild(s);
})();
