/* Sound effects on/off when the page loads (the user can still toggle with the speaker button) */
const SOUND_ON = true;

/* Optional per-slide sound override, add this field inside a slide:
     sfx:"none"   -> silent slide
     sfx:"tri"    -> use another slide's sound: fan | rib | aur | orb | tri | bars | wav | reel
*/

/* How long each slide stays before auto-advancing (milliseconds).
   7000 = 7 seconds. To change one slide only, add  duration: 9000  to that slide. */
const SLIDE_DURATION = 13000;

/* ============ 1. NAMES & NUMBERS ============
   Use these inside any text like  {to}  {from}  {weeks}  */
const STATS = {
  to: "Shane",              // who the Wrapped is for
  from: "Megge",            // who it's from
  signoff: "Miguel Andrei", // name on the last slide
  weeks: 9,
  days: 63,
  hours: 1512,
  minutes: 90720,
  seconds: 5443200,         // starts here, then ticks up every second
  firstSong: "Mahal Magmahal"
};

/* ============ 2. LISTS ============
   text  = plain text row (no picture)
   title = row with a picture box + optional artist
   img   = "" gives an automatic gradient box.
           To use a real picture, put it in an images/ folder: img: "images/song1.jpg" */
const LISTS = {
  memories: [
    { text: "LNT Nights" },
    { text: "Duo moments😏" },
    { text: "So apat na beses po siyang umiinom ng tablet sa isang oras..." },
    { text: "Shami, Andres, Keara, Shandrei, Mikael😎" },
    { text: "Yung start game natin na sumasakit na cheeks natin kakatawa😆" }
  ],
  shaneSongs: [
    { title: "Blessed", artist: "Daniel Caesar", img: "blessed.jpg" },
    { title: "Dance With Me", artist: "Bruno Mars", img: "dancewithme.jpg" },
    { title: "Cinderella", artist: "Mac Miller, Ty Dolla $ign", img: "cinderella.jpg" },
    { title: "Who Knows", artist: "Daniel Caesar", img: "whoknows.jpg" },
    { title: "Libu-Libong Buwan", artist: "Kyle Raphael", img: "libulibongbuwan.jpg" }
  ]
};

/* ============ 3. COLOR LOOKS ============
   bg = slide background, colors = animation colors, ink = text color */
const LOOKS = {
  pink:   { bg: "#000",    colors: ["#ff2d95", "#ff5ec4", "#c4005f"] },
  blue:   { bg: "#000",    colors: ["#00e5ff", "#3a5bff", "#7a2cff"] },
  yellow: { bg: "#fff200", colors: ["#00e5ff", "#3a5bff", "#7a2cff"], ink: "#000" },
  red:    { bg: "#e8180c", colors: ["#1fe04a", "#9dff6a", "#0b8f2a"] },
  sky:    { bg: "#2aa8e8", colors: ["#ff2d95", "#ff5ec4", "#c4005f"], ink: "#000" },
  night:  { bg: "#050509", colors: ["#ffd000", "#ff2d95", "#7a2cff"] }
};

/* ============ 4. THE SLIDES (top to bottom) ============
   TEXT PLACEHOLDERS inside title / sub:
     {to}            -> plain text/number from STATS
     {count:days}    -> number that counts up
     {big:weeks}     -> BIG number that counts up
     {live:seconds}  -> counts up, then keeps ticking +1 every second
   FIELDS:
     look     : key from LOOKS
     fx       : fan | rib | aur | orb | tri | bars | wav | reel
     sfx      : (optional) "none" or another fx name to use its sound
     fxPos    : (fan only) "t", "b" or "tb"
     colors   : (optional) override animation colors, e.g. ["#fff","#f0f"]
     hue      : (rib only) ribbon color 0-360
     low      : true = text sits lower (use with rib and reel)
     hero     : true = bigger title
     cover    : { img:"", hue:330 } square album cover above the title
     list     : key from LISTS ("memories" or "shaneSongs")
     stats    : [{ n:"{count:hours}", label:"hours" }, ...] big number rows
     hint     : small hint text at the bottom
     button   : replay button label
     duration : (optional) milliseconds for this slide only
*/
const SLIDES = [
  /* 1 */
  { look:"pink", fx:"rib", hue:320, low:true, hero:true,
    title:"Hi {to}",
    sub:"It's the time of the year, {from} Wrap to boi",
    hint:"Tap to continue" },

  /* 2 */
  { look:"blue", fx:"orb",
    title:"{big:weeks} weeks",
    sub:"= {count:days} days<br>You have been with me from the month of October until December, and counting..." },

  /* 3 */
  { look:"night", fx:"bars", colors:["#ffd000", "#ff2d95"],
    title:"Ang haba nun ah",
    sub:"parang kailan lang eh nasa CODM lang tayo nagkekwentuhan" },

  /* 4 */
  { look:"yellow", fx:"reel", colors:["#ff2d95", "#3a1cff"], low:true,
    title:"Games you played",
    sub:"Grabe ang lakas, di ko na rin alam kung ilang games I have played with you" },

  /* 5 */
  { look:"yellow", fx:"fan", fxPos:"b",
    cover:{ img:"mahalmagmahal.jpg", hue:330 },
    title:"{firstSong}",
    sub:"is the first song you introduced to {from}. That's when you know love is indeed challenging to pursue, but for sure worth pursuing and fighting for, you know what I'm saying." },

  /* 6 */
  { look:"night", fx:"aur", colors:["#7a2cff", "#ff2d95"], list:"memories", duration:9000,
    title:"{from}'s favorite memories" },

  /* 7 */
  { look:"pink", fx:"rib", hue:350, low:true, hero:true, duration:10000,
    title:"I hope you stay",
    sub:"{from} is looking forward to being with you" },

  /* 8 */
  { look:"sky", fx:"fan", fxPos:"b", list:"shaneSongs", duration:10000,
    title:"{from}'s favorite songs to describe {to}" },

  /* 9 */
  { look:"night", fx:"tri", colors:["#ffd000", "#ffd000", "#1a1a1a"],
    title:"{from} will always try to be the Batman full of surprises" },

  /* 10 */
  { look:"blue", fx:"wav",
    title:"Thanks for being with {signoff}",
    sub:"you have stayed for 63 days...",
    stats:[
      { n:"{count:hours}",   label:"hours" },
      { n:"{count:minutes}", label:"minutes" },
      { n:"{live:seconds}",  label:"seconds" }
    ],
    button:"Replay from beginning" }
];