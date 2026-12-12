/* FOXPIPO v0.17.4.3 — comment moderation settings (device-level) + the DEFAULT banned-word list
   file: config/moderation.config.js   logic: js/ui/cms-social.js   The admin panel can add / remove words on top of this list (saved on the device).
   How matching works (so ordinary polite sentences are NOT blocked): text is normalised (Arabic/Persian letter variants, diacritics, tatweel, zero-width
   characters, digits, look-alike symbols 0->o 1->i 3->e 4->a 5->s 7->t @->a $->s, repeated letters) and compared WORD BY WORD; spaced-out spelling
   ("f u c k", "ک_ص") is caught by joining runs of single characters. A word is never matched inside a longer innocent word.
   A comment that matches is NOT published: it goes to the moderation queue ("pending"); an admin approves or deletes it. */
FP.config.moderation={
  minLen:2,maxLen:500,cooldownMs:15000,maxSameText:1,maxLinks:1,
  words:{
    fa:['کصکش','کس‌کش','کیر','کیری','کون','کونی','جنده','جندع','گوه','گه','ممه','حرومزاده','حروم‌زاده','پدرسگ','مادرجنده','مادرقحبه','قحبه','عوضی','کثافت','احمق','کصافت','دیوث','بیشرف','بی‌شرف','خرفت','آشغال','لجن','حیوان','الاغ','گاو','بی‌ناموس','ناموس','گایید','گاییدم','بکن','بکنمت','سکس'],
    en:['fuck','fucking','fucker','motherfucker','shit','bullshit','bitch','bastard','asshole','dick','cunt','slut','whore','retard','idiot','moron','stupid','scum','nigger','faggot','porn']
  }
};

FP.mod('config/moderation.config.js');
