/* Shared, dependency-free config validator. Browser and Node use identical rules. */
(function(g){
 const defaults=()=>({siteUrl:'',searchConsoleToken:'',adsensePublisherId:'',publishAdsTxt:false,analyticsEnabled:false,analyticsToken:'',analyticsReviewed:false,operatorName:'',contactEmail:''});
 function validate(input={},env={}){
  if(input===null||typeof input!=='object'||Array.isArray(input))throw Error('Configuration must be a JSON object.');
  const out=defaults();for(const k of Object.keys(out)){
   if(input[k]===undefined)continue;
   if(typeof input[k]!==typeof out[k])throw Error('Wrong value type: '+k);
   out[k]=typeof out[k]==='string'?input[k].trim():input[k];
  }
  if(env.SITE_URL!==undefined)out.siteUrl=String(env.SITE_URL).trim();
  if(env.GOOGLE_SITE_VERIFICATION!==undefined)out.searchConsoleToken=String(env.GOOGLE_SITE_VERIFICATION).trim();
  if(out.siteUrl){let u;try{u=new URL(out.siteUrl)}catch{throw Error('Enter a valid HTTPS site URL.')}
   if(u.protocol!=='https:'||u.pathname!=='/'||u.search||u.hash||u.username||u.password||u.port)throw Error('Site URL must be an HTTPS origin without a path or port.');out.siteUrl=u.origin;
  }
  if(out.searchConsoleToken&&!/^[A-Za-z0-9_-]{8,256}$/.test(out.searchConsoleToken))throw Error('Search Console: paste the token only.');
  if(out.adsensePublisherId){out.adsensePublisherId=out.adsensePublisherId.replace(/^ca-/,'');if(!/^pub-\d{16}$/.test(out.adsensePublisherId))throw Error('AdSense ID must use pub- followed by 16 digits.')}
  if(out.publishAdsTxt&&!out.adsensePublisherId)throw Error('Ads.txt requires your actual publisher ID.');
  if(out.analyticsToken&&!/^[A-Fa-f0-9]{32}$/.test(out.analyticsToken))throw Error('Cloudflare Web Analytics token must be 32 hexadecimal characters.');
  if(out.analyticsEnabled&&(!out.analyticsToken||!out.analyticsReviewed||!out.siteUrl||!out.operatorName||!out.contactEmail))throw Error('To enable analytics, enter the site URL, valid token, public operator and contact, and confirm privacy review.');
  if(out.operatorName.length>150||/[\r\n\x00-\x1f]/.test(out.operatorName))throw Error('Operator name must be a single line of up to 150 characters.');
  if(out.contactEmail&&(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(out.contactEmail)||out.contactEmail.length>254||/[:;?&#"'\\]/.test(out.contactEmail)))throw Error('Enter a valid public contact email address.');
  return out;
 }
 g.CalcfieldConfig={defaults,validate};
 if(typeof module!=='undefined'&&module.exports)module.exports=g.CalcfieldConfig;
})(globalThis);
