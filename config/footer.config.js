/* FOXPIPO v0.17.3.3 — site footer settings (the bar at the very bottom of every page)
   file: config/footer.config.js      code: js/ui/footer.js      styles: css/footer.css
   SOCIAL LINKS — two ways, use the easiest:
     A) NO CODE (recommended): edit  content/footer.txt  (one line per link:  telegram = https://t.me/yourchannel ).
        Add a line = add a link. Delete the line (or leave the address empty) = remove it. The site reads this file every time it opens; no build step.
        If content/footer.txt exists it REPLACES the list below completely.
     B) This file: the list below is the built-in default, used when content/footer.txt is missing or cannot be read (for example when the page is opened from file://).
   Known names with their own icon: telegram, instagram, x, discord, youtube, tiktok, whatsapp, github, linkedin, email, website. Any other name works too (generic link icon).
   Only https:// , http:// and mailto: addresses are accepted (anything else is ignored for safety). An empty address is hidden. */
FP.config.footer={
  enabled:true,
  links:[
    {id:'telegram', https://t.me/Foxpipo:''},
    {id:'instagram',url:''},
    {id:'x',        url:''},
    {id:'discord',  url:''}
  ]
};

FP.mod('config/footer.config.js');
