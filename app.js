/* Level Up — a disciplined real-life challenge. Plain JavaScript, no build step.
   Rules: everyone moves up one level every 3 days together. EXP is only for ranking.
   Every missed EXP is a fine (default ৳1). #1 = Conqueror, #2 = Warrior. */
(() => {
'use strict';
const CFG = window.LEVELUP_CONFIG || {};
const DEMO = !CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY || !window.supabase;
const sb = DEMO ? null : window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);

/* ---------- helpers ---------- */
const BN = '০১২৩৪৫৬৭৮৯', bn = x => String(x).replace(/\d/g, d => BN[d]);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const TZ = 6; // Bangladesh, UTC+6
const store = {get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k, v){try{v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v)}catch{}}};
const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const uid36 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- language ---------- */
let lang = store.get('lvup:lang') || 'en';
const num = x => lang === 'bn' ? bn(x) : String(x);
const r1 = x => Math.round(x*10)/10;
const fx1 = x => num(Number.isInteger(r1(x)) ? r1(x) : r1(x).toFixed(1));
const taka = v => '৳' + num((Math.round(v*100)/100).toLocaleString('en-US', {maximumFractionDigits:2}));
const S = {
en: {brand:'Level Up', sub:'Real-life challenge', toggle:'বাংলা',
 mon:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
 conq:'Conqueror', warr:'Warrior',
 kinds:{wake:'Wake at Fajr (timed)',check:'Tick',timer:'Timer',before:'Before a set time',confirm:'Confirm next morning'},
 slots:{m:'Morning',n:'Night'},
 tabs:{today:'Today',live:'Live',board:'Ranks',fines:'Fines',hub:'Hub',admin:'Admin'},
 demo:'Demo mode: your account and edits are saved on this device only; the other players are samples. Add the Supabase keys to config.js to go live.',
 loginSignup:'Log in / Sign up', authHint:'To play, tap the 👤 account icon at the top right to sign up or log in.', account:'Account',
 demoIn:'Demo account created on this device only. Real accounts work once the Supabase keys are added.', fillAll:'Enter your email and a password of at least 6 characters.', demoReset:'Demo mode: no email is sent.',
 allLv:n=>`See all ${n} levels`, allLvP:r=>`Dates, EXP and tasks of every level. Each missed EXP = ${r}, so a level’s EXP is also its biggest possible fine.`, maxFine:f=>`max fine ${f}`, comingSoon:'Tasks coming soon. The admin adds them before the level starts.',
 offline:'Connection problem. Your last change may not be saved; it keeps trying.',
 hero:'Level Up', heroP:'A disciplined real-life game. Everyone plays the same level on the same day and moves up together every 3 days. Finish your tasks to earn EXP for your rank. Every missed EXP is a fine.',
 login:'Log in', signup:'Sign up', email:'Email (Gmail works)', password:'Password', password2:'Repeat password', minPw:'At least 6 characters',
 google:'Continue with Google', or:'or', forgot:'Forgot password?', sendReset:'Send reset link', back:'Back to log in',
 pwMismatch:'The passwords do not match.', checkMail:'Check your email and tap the confirmation link, then log in.', resetSent:'If that email has an account, a reset link is on its way.',
 newPw:'Set a new password', savePw:'Save password', pwSaved:'Password changed.',
 publicBoard:'Live ranking', publicP:'Everyone can see everyone.',
 joinH:'Create your player', joinP:'Pick your name. It shows on the ranking and in every notification.', gamer:'Player name', colour:'Colour', join:'Enter the game',
 welcome:n=>`Welcome, ${n}!`, saveFail:m=>`Not saved: ${m}`,
 meH:'Your profile', soundOn:'Sound on', soundOff:'Sound off', notif:'Phone notifications', notifOn:'On', notifAsk:'Turn on', notifBlocked:'Blocked in browser settings',
 install:'Install as an app', installHow:'Android: browser menu ⋮ → “Install app” / “Add to Home screen”. iPhone (Safari): Share → “Add to Home Screen”.',
 logout:'Log out', saveProfile:'Save', close:'Close',
 bellH:'Notifications', bellEmpty:'Nothing yet.', seeProof:'See proof in WhatsApp', isNew:'new',
 gaugeTop:'EXP RESERVE', gaugeBot:m=>`today / ${m} EXP`,
 subWake:(f,b)=>`Fajr ~ ${f} · tap before ${b}`, subBefore:b=>`Tap before ${b}`, subConfirm:'Confirm next morning, by 12 PM',
 subTimer:m=>`Run the ${m}-minute timer in the app`, subCheckM:'Can be ticked until 9 PM', subCheckN:'Can be ticked until 12 PM next day',
 undo:'Undo', missed:f=>`Missed · −${f}`, opens:(nx,t)=>`Opens ${nx?'next day ':''}${t}`, running:'In progress',
 startTimer:'Start timer', stop:'Stop', finish:'Finish ✓', btn:{wake:"I'm up",before:'Done',confirm:'I kept it',check:'Done',timer:'Done'},
 kick:(l,n,d,dn,dt)=>`Level ${l} of ${n} · Day ${d}/${dn} · ${dt}`, startsOn:d=>`Level 1 starts ${d} at Fajr`, lvl:n=>`Level ${n}`,
 fajr:'Fajr', left:(t,h,m)=>`${t} · ${h}h ${m}m left`, place:'Place', streak:'Streak', days:n=>`${n} day${n==1?'':'s'}`, day:n=>`Day ${n}`,
 lvExp:'Level EXP', fineSoFar:'Fine this level', totalExp:'Total EXP', nextLevel:d=>`Everyone moves to the next level on ${d}`,
 preview:'<b>Preview:</b> tasks are locked until Level 1 starts. They open at Fajr on day one.',
 noTasks:'The admin has not added tasks for this day yet.',
 lastNight:"Last night's check-in", lastNightS:'confirm by 12 PM', morning:'Morning', night:'Night', nTasks:(n,e)=>`${n} tasks · ${e} EXP`,
 fineNote:(r,p)=>`Each task is worth <b>${p} EXP</b> today. EXP decides your rank only; everyone moves up together. Every missed EXP = <b>${r}</b> fine. Post your proof in the WhatsApp group.`,
 allDone:'All levels finished', allDoneP:d=>`The last level ended on ${d}.`, noLevels:'No levels yet.',
 notSet:'The game is not set up yet', notSetAdmin:'You are an admin. Tap below to create the 45 levels with the Level 1–3 tasks.', notSetOther:'Waiting for the admin to set up the game.', seed:'Create 45 levels',
 liveH:'Everyone, live', liveP:'Who has done which task. ✓ done · ✗ missed · • still open. Check the proof in WhatsApp.', today:'Today', yesterday:'Yesterday', doneOf:(a,b)=>`${a}/${b}`,
 legend:'Tasks', recent:'Latest activity', noActivity:'No activity yet.', did:(n,t)=>`${n} finished “${t}”`,
 board:'Ranking', boardP:'Ranked by total EXP. #1 is the Conqueror, #2 the Warrior. On a tie, the smaller fine goes first.', you:'(you)',
 rowSub:(a,b,s,f)=>`Today ${a}/${b} · Streak ${s} · Fine ${f}`, noOne:'Nobody has joined yet.',
 ledger:'Fines & bKash', pot:'Total fines', paidAll:'Paid', dueAll:'Still due',
 perExp:r=>`Each missed EXP = ${r}`, player:'Player', fine:'Fine', paid:'Paid', due:'Due', pending:'Waiting',
 myFine:'My fine', myPaid:'Confirmed paid', myPending:'Waiting for admin', myDue:'I still owe',
 payH:'Pay with bKash', payHow:n=>n?`Send money by bKash to <b>${n}</b>, then enter the amount and the TrxID here, and post the screenshot in the WhatsApp group.`:'Send by bKash as the admin says, then enter the amount and the TrxID here, and post the screenshot in the WhatsApp group.',
 amount:'Amount (৳)', trx:'bKash TrxID', submitPay:'Submit payment', paySent:'Payment sent. An admin will confirm it.',
 pendingH:'Payments to confirm', confirm:'Confirm', reject:'Remove', noPending:'Nothing to confirm.', historyH:'Payment history',
 ledgerNote:r=>`Only tasks whose time has passed count. Fine = missed EXP × ${r}. Days before a player joined are not fined. Everyone moves to the next level anyway; the fine is the punishment. <b>Money goes by bKash; the app keeps the tally.</b>`,
 hubH:'Hub', hubP:'Announcements, rules, resources and stories from the admins.', noPosts:'Nothing posted yet.', postTitle:'Title', postBody:'Text', postLink:'Link (optional, https://…)', addPost:'Post', delPost:'Delete', open:'Open link',
 settings:'Admin panel', settingsP:'Change everything here: levels, tasks for any day, EXP, fines, links, titles. Save and every player’s app updates at once.',
 general:'General', startDate:'Level 1, day 1', rate:'Fine per missed EXP (৳)', city:'City (for Fajr time)', adj:'Adjust Fajr time (± minutes)', grace:'Minutes to wake after Fajr',
 waLink:'WhatsApp group invite link', bkash:'bKash number for fines',
 fajrNow:t=>`Today’s Fajr shows as ${t}. If it does not match your mosque’s adhan, fix it with ± minutes.`,
 levelsH:n=>`Levels (${n})`, nameEn:'Name (English)', nameBn:'Name (বাংলা)', howDays:'Days', lvExpIn:'Level EXP', perTask:p=>`= ${p} EXP per task`, noTasksYet:'no tasks yet',
 taskEn:'Task (English)', taskBn:'Task (বাংলা)', when:'When', type:'Type', mins:'Minutes', deadline:'Deadline', onDays:'Days',
 delTask:'Delete task', addTask:'+ Add task', copyPrev:'Copy tasks from the level before', delLevel:'Delete level', addLevel:'+ Add level',
 save:'Save everything', unsaved:'Unsaved changes', saved:'Saved ✓ Everyone’s app is updated', savedDemo:'Saved in the demo only',
 playersH:'Players, titles & admins', titleIn:'Title (given by admin)', setTitle:'Save title', makeAdmin:'Make admin', removeAdmin:'Remove admin', admin:'Admin',
 newTask:'New task'},
bn: {brand:'লেভেল আপ', sub:'রিয়েল লাইফ চ্যালেঞ্জ', toggle:'English',
 mon:['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],
 conq:'কনকারার', warr:'ওয়ারিয়র',
 kinds:{wake:'ফজরে ওঠা (সময় মাপা)',check:'টিক',timer:'টাইমার',before:'নির্দিষ্ট সময়ের আগে',confirm:'পরদিন সকালে কনফার্ম'},
 slots:{m:'ভোর',n:'রাত'},
 tabs:{today:'আজ',live:'লাইভ',board:'র‍্যাঙ্ক',fines:'জরিমানা',hub:'হাব',admin:'অ্যাডমিন'},
 demo:'ডেমো মোড: তোমার অ্যাকাউন্ট আর বদল শুধু এই ডিভাইসে সেভ হয়; অন্য প্লেয়াররা নমুনা। আসল খেলার জন্য config.js-এ Supabase কী বসাও।',
 loginSignup:'লগ ইন / সাইন আপ', authHint:'খেলতে উপরের ডান কোণের 👤 অ্যাকাউন্ট আইকনে চাপো, তারপর সাইন আপ বা লগ ইন করো।', account:'অ্যাকাউন্ট',
 demoIn:'ডেমো অ্যাকাউন্ট শুধু এই ডিভাইসে তৈরি হলো। Supabase কী বসালে আসল অ্যাকাউন্ট চলবে।', fillAll:'ইমেইল আর কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দাও।', demoReset:'ডেমো মোড: কোনো ইমেইল যায় না।',
 allLv:n=>`সব ${n}টা লেভেল দেখো`, allLvP:r=>`প্রতিটা লেভেলের তারিখ, EXP আর টাস্ক। প্রতি মিস হওয়া EXP = ${r}, তাই লেভেলের EXP-ই তার সর্বোচ্চ জরিমানা।`, maxFine:f=>`সর্বোচ্চ জরিমানা ${f}`, comingSoon:'টাস্ক আসছে। লেভেল শুরুর আগে অ্যাডমিন যোগ করবে।',
 offline:'কানেকশনে সমস্যা। শেষ বদল সেভ নাও হতে পারে, নিজে থেকে আবার চেষ্টা করছে।',
 hero:'লেভেল আপ', heroP:'শৃঙ্খলার রিয়েল লাইফ গেম। সবাই একই দিনে একই লেভেলে খেলে, প্রতি ৩ দিনে একসাথে পরের লেভেলে যায়। টাস্ক শেষ করে র‍্যাঙ্কের জন্য EXP নাও। প্রতিটা মিস হওয়া EXP-র জন্য জরিমানা।',
 login:'লগ ইন', signup:'সাইন আপ', email:'ইমেইল (Gmail চলবে)', password:'পাসওয়ার্ড', password2:'আবার পাসওয়ার্ড', minPw:'কমপক্ষে ৬ অক্ষর',
 google:'Google দিয়ে চালিয়ে যাও', or:'অথবা', forgot:'পাসওয়ার্ড ভুলে গেছো?', sendReset:'রিসেট লিঙ্ক পাঠাও', back:'লগ ইনে ফিরে যাও',
 pwMismatch:'দুইটা পাসওয়ার্ড মিলছে না।', checkMail:'ইমেইলে যাওয়া কনফার্মেশন লিঙ্কে চাপো, তারপর লগ ইন করো।', resetSent:'এই ইমেইলে অ্যাকাউন্ট থাকলে রিসেট লিঙ্ক যাচ্ছে।',
 newPw:'নতুন পাসওয়ার্ড দাও', savePw:'পাসওয়ার্ড সেভ করো', pwSaved:'পাসওয়ার্ড বদলানো হয়েছে।',
 publicBoard:'লাইভ র‍্যাঙ্কিং', publicP:'সবাই সবারটা দেখতে পায়।',
 joinH:'তোমার প্লেয়ার বানাও', joinP:'তোমার নাম দাও। র‍্যাঙ্কিং আর প্রতিটা নোটিফিকেশনে এই নাম দেখাবে।', gamer:'প্লেয়ারের নাম', colour:'রং', join:'খেলায় ঢোকো',
 welcome:n=>`স্বাগতম, ${n}!`, saveFail:m=>`সেভ হয়নি: ${m}`,
 meH:'তোমার প্রোফাইল', soundOn:'সাউন্ড চালু', soundOff:'সাউন্ড বন্ধ', notif:'ফোনে নোটিফিকেশন', notifOn:'চালু', notifAsk:'চালু করো', notifBlocked:'ব্রাউজার সেটিংসে বন্ধ করা',
 install:'অ্যাপ হিসেবে ইনস্টল', installHow:'Android: ব্রাউজারের মেনু ⋮ → “Install app” / “Add to Home screen”। iPhone (Safari): Share → “Add to Home Screen”।',
 logout:'লগ আউট', saveProfile:'সেভ', close:'বন্ধ',
 bellH:'নোটিফিকেশন', bellEmpty:'এখনো কিছু নেই।', seeProof:'WhatsApp-এ প্রমাণ দেখো', isNew:'নতুন',
 gaugeTop:'EXP রিজার্ভ', gaugeBot:m=>`আজ / ${m} EXP`,
 subWake:(f,b)=>`ফজর ~ ${f} · ${b} এর মধ্যে বাটন চাপো`, subBefore:b=>`${b} এর আগে বাটন চাপো`, subConfirm:'পরদিন সকালে কনফার্ম · দুপুর ১২টা পর্যন্ত',
 subTimer:m=>`অ্যাপের ${m} মিনিটের টাইমার চালাও`, subCheckM:'রাত ৯টা পর্যন্ত টিক দেওয়া যাবে', subCheckN:'পরদিন দুপুর ১২টা পর্যন্ত টিক দেওয়া যাবে',
 undo:'বাতিল', missed:f=>`মিস · −${f}`, opens:(nx,t)=>`খুলবে ${nx?'পরদিন ':''}${t}`, running:'চলছে',
 startTimer:'টাইমার শুরু', stop:'থামাও', finish:'শেষ ✓', btn:{wake:'উঠেছি',before:'করেছি',confirm:'নিয়ম মেনেছি',check:'সম্পন্ন',timer:'সম্পন্ন'},
 kick:(l,n,d,dn,dt)=>`লেভেল ${l} / ${n} · দিন ${d}/${dn} · ${dt}`, startsOn:d=>`লেভেল ১ শুরু ${d} ফজরে`, lvl:n=>`লেভেল ${n}`,
 fajr:'ফজর', left:(t,h,m)=>`${t} · ${h}ঘ ${m}মি বাকি`, place:'অবস্থান', streak:'স্ট্রিক', days:n=>`${n} দিন`, day:n=>`দিন ${n}`,
 lvExp:'লেভেলে EXP', fineSoFar:'এই লেভেলের জরিমানা', totalExp:'মোট EXP', nextLevel:d=>`${d} তারিখে সবাই পরের লেভেলে যাবে`,
 preview:'<b>প্রিভিউ:</b> লেভেল ১ শুরুর আগে টাস্ক লক থাকবে। প্রথম দিন ফজরের সময় খুলবে।',
 noTasks:'অ্যাডমিন এই দিনের টাস্ক এখনো দেয়নি।',
 lastNight:'গত রাতের হিসাব', lastNightS:'দুপুর ১২টার মধ্যে কনফার্ম করো', morning:'ভোর', night:'রাত', nTasks:(n,e)=>`${n}টা টাস্ক · ${e} EXP`,
 fineNote:(r,p)=>`আজ প্রতিটা টাস্ক <b>${p} EXP</b>। EXP শুধু র‍্যাঙ্কের জন্য; সবাই একসাথে পরের লেভেলে যায়। প্রতি মিস হওয়া EXP = <b>${r}</b> জরিমানা। প্রমাণ WhatsApp গ্রুপে দাও।`,
 allDone:'সব লেভেল শেষ', allDoneP:d=>`শেষ লেভেল শেষ হয়েছে ${d}।`, noLevels:'এখনো কোনো লেভেল নেই।',
 notSet:'গেম এখনো সেটআপ হয়নি', notSetAdmin:'তুমি অ্যাডমিন। নিচে চাপ দিলে লেভেল ১–৩ এর টাস্কসহ ৪৫টা লেভেল তৈরি হবে।', notSetOther:'অ্যাডমিনের সেটআপের অপেক্ষা।', seed:'৪৫টা লেভেল তৈরি করো',
 liveH:'সবাই, লাইভ', liveP:'কে কোন টাস্ক করেছে। ✓ করেছে · ✗ মিস · • এখনো খোলা। প্রমাণ WhatsApp-এ দেখো।', today:'আজ', yesterday:'গতকাল', doneOf:(a,b)=>`${a}/${b}`,
 legend:'টাস্ক', recent:'সর্বশেষ', noActivity:'এখনো কোনো অ্যাক্টিভিটি নেই।', did:(n,t)=>`${n} শেষ করলো “${t}”`,
 board:'র‍্যাঙ্কিং', boardP:'মোট EXP দিয়ে র‍্যাঙ্ক। ১ নম্বর কনকারার, ২ নম্বর ওয়ারিয়র। সমান হলে যার জরিমানা কম সে উপরে।', you:'(তুমি)',
 rowSub:(a,b,s,f)=>`আজ ${a}/${b} · স্ট্রিক ${s} · জরিমানা ${f}`, noOne:'এখনো কেউ জয়েন করেনি।',
 ledger:'জরিমানা ও বিকাশ', pot:'মোট জরিমানা', paidAll:'পরিশোধ', dueAll:'বাকি',
 perExp:r=>`প্রতি মিস হওয়া EXP = ${r}`, player:'প্লেয়ার', fine:'জরিমানা', paid:'দিয়েছে', due:'বাকি', pending:'অপেক্ষায়',
 myFine:'আমার জরিমানা', myPaid:'কনফার্ম হওয়া পেমেন্ট', myPending:'অ্যাডমিনের অপেক্ষায়', myDue:'আমার বাকি',
 payH:'বিকাশে পেমেন্ট', payHow:n=>n?`<b>${n}</b> নম্বরে বিকাশে সেন্ড মানি করো, তারপর এখানে টাকা আর TrxID দাও, স্ক্রিনশট WhatsApp গ্রুপে দাও।`:'অ্যাডমিনের কথামতো বিকাশে পাঠাও, তারপর এখানে টাকা আর TrxID দাও, স্ক্রিনশট WhatsApp গ্রুপে দাও।',
 amount:'টাকা (৳)', trx:'বিকাশ TrxID', submitPay:'পেমেন্ট জমা দাও', paySent:'পেমেন্ট জমা হয়েছে। অ্যাডমিন কনফার্ম করবে।',
 pendingH:'কনফার্ম করার পেমেন্ট', confirm:'কনফার্ম', reject:'মুছো', noPending:'কনফার্ম করার কিছু নেই।', historyH:'পেমেন্টের ইতিহাস',
 ledgerNote:r=>`শুধু যেগুলোর সময় পার হয়েছে সেগুলো ধরা হয়। জরিমানা = মিস হওয়া EXP × ${r}। জয়েন করার আগের দিনের জরিমানা হয় না। সবাই এমনিতেই পরের লেভেলে যায়; জরিমানাই শাস্তি। <b>টাকা বিকাশে যায়, অ্যাপ শুধু হিসাব রাখে।</b>`,
 hubH:'হাব', hubP:'অ্যাডমিনদের ঘোষণা, নিয়ম, রিসোর্স আর গল্প।', noPosts:'এখনো কিছু পোস্ট হয়নি।', postTitle:'শিরোনাম', postBody:'লেখা', postLink:'লিঙ্ক (ইচ্ছা হলে, https://…)', addPost:'পোস্ট করো', delPost:'মুছো', open:'লিঙ্ক খোলো',
 settings:'অ্যাডমিন প্যানেল', settingsP:'সবকিছু এখান থেকে বদলাও: লেভেল, যেকোনো দিনের টাস্ক, EXP, জরিমানা, লিঙ্ক, টাইটেল। সেভ করলে সবার অ্যাপে সাথে সাথে বদলাবে।',
 general:'সাধারণ', startDate:'লেভেল ১, দিন ১', rate:'প্রতি মিস EXP-এ জরিমানা (৳)', city:'শহর (ফজরের সময়ের জন্য)', adj:'ফজরের সময় ঠিক করো (± মিনিট)', grace:'ফজরের পর ওঠার সুযোগ (মিনিট)',
 waLink:'WhatsApp গ্রুপের ইনভাইট লিঙ্ক', bkash:'জরিমানার বিকাশ নম্বর',
 fajrNow:t=>`আজকের ফজর দেখাচ্ছে ${t}। মসজিদের আজানের সাথে না মিললে ± মিনিট দিয়ে ঠিক করো।`,
 levelsH:n=>`লেভেল (${bn(n)}টা)`, nameEn:'নাম (English)', nameBn:'নাম (বাংলা)', howDays:'কতদিন', lvExpIn:'লেভেলের EXP', perTask:p=>`= প্রতি টাস্কে ${p} EXP`, noTasksYet:'এখনো টাস্ক নেই',
 taskEn:'টাস্ক (English)', taskBn:'টাস্ক (বাংলা)', when:'সময়', type:'ধরন', mins:'মিনিট', deadline:'শেষ সময়', onDays:'দিন',
 delTask:'টাস্ক মুছো', addTask:'+ টাস্ক যোগ করো', copyPrev:'আগের লেভেলের টাস্ক কপি করো', delLevel:'লেভেল মুছো', addLevel:'+ লেভেল যোগ করো',
 save:'সব সেভ করো', unsaved:'সেভ করা হয়নি এমন বদল আছে', saved:'সেভ হয়েছে ✓ সবার অ্যাপে বদলে গেছে', savedDemo:'শুধু ডেমোতে সেভ হলো',
 playersH:'প্লেয়ার, টাইটেল ও অ্যাডমিন', titleIn:'টাইটেল (অ্যাডমিন দেবে)', setTitle:'টাইটেল সেভ', makeAdmin:'অ্যাডমিন বানাও', removeAdmin:'অ্যাডমিন সরাও', admin:'অ্যাডমিন',
 newTask:'নতুন টাস্ক'}};
const T = k => S[lang][k];
const tt = t => lang === 'en' ? (t.te || t.t) : (t.t || t.te);
const ln = L => lang === 'en' ? (L.ne || L.name) : (L.name || L.ne);

const CITIES = {dhaka:['Dhaka','ঢাকা',23.8103,90.4125],ctg:['Chattogram','চট্টগ্রাম',22.3569,91.7832],syl:['Sylhet','সিলেট',24.8949,91.8687],raj:['Rajshahi','রাজশাহী',24.3745,88.6042],khu:['Khulna','খুলনা',22.8456,89.5403],bar:['Barishal','বরিশাল',22.701,90.3535],ran:['Rangpur','রংপুর',25.7439,89.2752],mym:['Mymensingh','ময়মনসিংহ',24.7471,90.4203],cum:['Cumilla','কুমিল্লা',23.4607,91.1809]};
const COLORS = {gold:'#d9b874',silver:'#c4c8d0',coral:'#ff8a72',sap:'#8aa2ff',jade:'#6fd3a2',rose:'#f2a0bf'};
const WA_DEFAULT = 'https://chat.whatsapp.com/BfM5sNxiC2eLmiZHwGujaT';

/* ---------- default game: 45 levels × 3 days from Dec 20, Level n = n×100 EXP ---------- */
const DAILY = [
 {id:'wake',t:'ফজরের আজানে ঘুম থেকে ওঠা',te:'Wake up at the Fajr adhan',slot:'m',kind:'wake'},
 {id:'fajr',t:'ফজরের নামাজ',te:'Fajr prayer',slot:'m',kind:'check'},
 {id:'run',t:'২০ মিনিট রানিং',te:'20-minute run',slot:'m',kind:'timer',min:20},
 {id:'shower',t:'ঠান্ডা পানিতে গোসল',te:'Cold shower',slot:'m',kind:'check'},
 {id:'med',t:'১০ মিনিট মেডিটেশন',te:'10-minute meditation',slot:'m',kind:'timer',min:10},
 {id:'dinner',t:'রাত ৯টার আগে ডিনার শেষ',te:'Finish dinner before 9 PM',slot:'n',kind:'before',at:'21:00'},
 {id:'phone',t:'রাত ৯টার মধ্যে মোবাইল অফ',te:'Phone off by 9 PM',slot:'n',kind:'before',at:'21:00'},
 {id:'isha',t:'এশার নামাজ',te:'Isha prayer',slot:'n',kind:'check'},
 {id:'clean',t:'নো পর্ন',te:'No porn',slot:'n',kind:'confirm'},
 {id:'sleep',t:'রাত ১০টার মধ্যে ঘুম',te:'Asleep by 10 PM',slot:'n',kind:'confirm'}];
function buildDefault(){
  const levels = [];
  for (let n = 1; n <= 45; n++) levels.push({id:'l'+n, name:n === 1 ? 'ফজর ওয়ারিয়র' : '', ne:n === 1 ? 'Fajr Warrior' : '', days:3, exp:n*100,
    tasks:n <= 3 ? JSON.parse(JSON.stringify(DAILY)) : []});
  return {start:'2026-12-20', rate:1, city:'dhaka', fajrAdj:0, grace:30, whatsapp:WA_DEFAULT, bkash:'', levels, posts:[]};
}

/* ---------- state ---------- */
let session = null, myId = null, profiles = {}, counts = {}, recent = {}, feed = [], payments = [];
let cfg = null, loaded = false, netBad = false;
let tab = store.get('lvup:tab') || 'today', lastTab = '', lastAng = 210, draft = null, dirty = false;
let joinColor = 'gold', justDone = '', authMode = 'login', authErr = '', authMsg = '', recovering = false;
let sched = [], openLv = -1, liveDay = 'today';
let sound = store.get('lvup:sound') !== 'off';
let seenAt = store.get('lvup:seen') || new Date(0).toISOString();
const me = () => profiles[myId];
const isAdmin = () => !!me()?.is_admin;

/* ---------- time ---------- */
const nowDk = () => {const t = new Date(Date.now() + TZ*36e5); return {ymd:t.toISOString().slice(0,10), min:t.getUTCHours()*60 + t.getUTCMinutes() + t.getUTCSeconds()/60}};
const addD = (s, n) => new Date(Date.parse(s+'T00:00:00Z') + n*864e5).toISOString().slice(0,10);
const diffD = (a, b) => Math.round((Date.parse(a+'T00:00:00Z') - Date.parse(b+'T00:00:00Z'))/864e5);
const rel = D => {const n = nowDk(); return diffD(n.ymd, D)*1440 + n.min};
const hm = s => {const [h, m] = String(s || '21:00').split(':').map(Number); return h*60 + (m || 0)};
const dLabel = D => {const [, m, d] = D.split('-').map(Number); return num(d) + ' ' + T('mon')[m-1]};
const dkDate = ts => new Date(new Date(ts).getTime() + TZ*36e5).toISOString().slice(0,10);
const dkMin = ts => {const t = new Date(new Date(ts).getTime() + TZ*36e5); return t.getUTCHours()*60 + t.getUTCMinutes()};
function tLabel(m){m = ((Math.round(m)%1440)+1440)%1440; const h = Math.floor(m/60), mm = String(m%60).padStart(2,'0'), h12 = h%12 || 12;
  if (lang === 'en') return `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
  const p = h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকাল':h<19?'সন্ধ্যা':'রাত'; return p + ' ' + bn(h12) + ':' + bn(mm)}
const tsLabel = ts => dLabel(dkDate(ts)) + ', ' + tLabel(dkMin(ts));

/* ---------- Fajr time (18°, as used in Bangladesh) ---------- */
const R = Math.PI/180, sn = d => Math.sin(d*R), cs = d => Math.cos(d*R), fx = (a, b) => ((a%b)+b)%b;
const fajrCache = {};
function fajr(D){
  const key = D + cfg.city + cfg.fajrAdj; if (fajrCache[key]) return fajrCache[key];
  let [Y, M, Dd] = D.split('-').map(Number); if (M <= 2){Y--; M += 12}
  const A = Math.floor(Y/100), B = 2 - A + Math.floor(A/4);
  const c = CITIES[cfg.city] || CITIES.dhaka, lat = c[2], lng = c[3];
  const jd = Math.floor(365.25*(Y+4716)) + Math.floor(30.6001*(M+1)) + Dd + B - 1524.5 - lng/360 + 5/24;
  const d = jd - 2451545, g = fx(357.529 + .98560028*d, 360), q = fx(280.459 + .98564736*d, 360);
  const L = fx(q + 1.915*sn(g) + .02*sn(2*g), 360), e = 23.439 - .00000036*d;
  const RA = fx(Math.atan2(cs(e)*sn(L), cs(L))/R/15, 24), dec = Math.asin(sn(e)*sn(L))/R;
  const eqt = fx(q/15 - RA + 12, 24) - 12, noon = 12 + TZ - lng/15 - eqt;
  const Tt = Math.acos((-sn(18) - sn(dec)*sn(lat))/(cs(dec)*cs(lat)))/R/15;
  return fajrCache[key] = Math.round((noon - Tt)*60) + (+cfg.fajrAdj || 0);
}

/* ---------- rules ---------- */
function norm(c){
  c = JSON.parse(JSON.stringify(c || {}));
  c.start = c.start || '2026-12-20'; c.rate = +c.rate >= 0 ? +c.rate : 1; c.city = CITIES[c.city] ? c.city : 'dhaka';
  c.fajrAdj = +c.fajrAdj || 0; c.grace = +c.grace || 30; c.whatsapp = c.whatsapp ?? WA_DEFAULT; c.bkash = c.bkash || '';
  c.levels = (c.levels || []).map((L, i) => {const days = Math.max(1, Math.round(+L.days || 3));
    return {id:L.id || 'l'+(i+1), name:L.name || '', ne:L.ne || '', days, exp:Math.max(0, +L.exp || 0),
      tasks:(L.tasks || []).filter(t => t && t.id).map(t => {const on = Array.isArray(t.on) ? [...new Set(t.on.map(Number).filter(d => d >= 1 && d <= days))].sort((a, b) => a - b) : null;
        return {id:String(t.id), t:t.t || '', te:t.te || '', slot:t.slot === 'n' ? 'n' : 'm', kind:t.kind || 'check', ...(t.min ? {min:+t.min} : {}), ...(t.at ? {at:t.at} : {}), ...(on && on.length && on.length < days ? {on} : {})}})}});
  c.posts = (c.posts || []).filter(p => p && p.id).slice(0, 200);
  return c;
}
function mkSched(){let s = cfg.start; sched = cfg.levels.map((L, i) => {const o = {L, i, from:s, to:addD(s, L.days-1)}; s = addD(s, L.days); return o})}
const levelOf = D => sched.find(o => D >= o.from && D <= o.to);
const tasksOn = (L, k) => L.tasks.filter(t => !t.on || t.on.includes(k+1));   // k = 0-based day of level
const slotsIn = L => {let n = 0; for (let k = 0; k < L.days; k++) n += tasksOn(L, k).length; return n};
const perTask = L => {const n = slotsIn(L); return n ? L.exp/n : 0};
const dayInfo = D => {const o = levelOf(D); if (!o) return null; const k = diffD(D, o.from), ts = tasksOn(o.L, k), pt = perTask(o.L); return {o, k, ts, pt, max:ts.length*pt}};
function win(t, D){const f = fajr(D);
  if (t.kind === 'wake') return [180, f + cfg.grace];
  if (t.kind === 'before'){const a = hm(t.at); return [Math.max(0, a - 300), a]}
  if (t.kind === 'confirm') return [1440 + 180, 1440 + 720];
  return t.slot === 'm' ? [f - 10, 1260] : [1020, 1440 + 720];
}
const doneAt = (uid, D, id) => recent[uid]?.[D]?.[id] || null;
function status(t, D, uid){if (doneAt(uid, D, t.id)) return 'done'; const r = rel(D), [a, b] = win(t, D); return r < a ? 'soon' : r > b ? 'miss' : 'open'}
const joinDay = uid => profiles[uid]?.created_at ? dkDate(profiles[uid].created_at) : cfg.start;
const statCache = new Map(); let statStamp = 0;
function stats(uid){
  const key = uid + '|' + statStamp; if (statCache.has(key)) return statCache.get(key);
  const n = nowDk(), today = n.ymd, yday = addD(today, -1), jd = joinDay(uid);
  let total = 0, fine = 0; const lv = [];
  for (const o of sched){
    const pt = perTask(o.L); let earned = 0, miss = 0; const days = [];
    for (let k = 0; k < o.L.days; k++){
      const D = addD(o.from, k), ts = tasksOn(o.L, k); let de = 0;
      if (D <= today && D >= jd){
        if (D < yday){const c = Math.min(counts[uid]?.[D] || 0, ts.length); de = c*pt; miss += (ts.length - c)*pt}
        else for (const t of ts){const st = status(t, D, uid); if (st === 'done') de += pt; else if (st === 'miss') miss += pt}
      }
      earned += de; days.push({D, de, dm:ts.length*pt});
    }
    total += earned; fine += miss*cfg.rate; lv.push({o, earned, miss, max:o.L.exp, fine:miss*cfg.rate, days});
  }
  let streak = 0;
  for (let D = today; D >= cfg.start && D >= jd; D = addD(D, -1)){
    const di = dayInfo(D); if (!di || !di.ts.length) continue;
    if (D < yday){if ((counts[uid]?.[D] || 0) >= di.ts.length) streak++; else break}
    else {const sts = di.ts.map(t => status(t, D, uid)); if (sts.every(s => s === 'done')) streak++; else if (sts.includes('miss')) break}
  }
  const di = dayInfo(today); let tE = 0, tM = 0;
  if (di){tM = di.max; tE = di.ts.filter(t => doneAt(uid, today, t.id)).length*di.pt}
  const paid = payments.filter(p => p.user_id === uid && p.confirmed).reduce((a, p) => a + +p.amount, 0);
  const pend = payments.filter(p => p.user_id === uid && !p.confirmed).reduce((a, p) => a + +p.amount, 0);
  const out = {total, fine, lv, streak, tE, tM, paid, pend, due:Math.max(0, fine - paid)};
  statCache.set(key, out); return out;
}
const bump = () => {statStamp++; statCache.clear()};
function ranked(){
  const r = Object.keys(profiles).map(id => ({id, p:profiles[id], s:stats(id)})).sort((a, b) => b.s.total - a.s.total || a.s.fine - b.s.fine || a.p.name.localeCompare(b.p.name));
  r.forEach((x, i) => {x.pos = i + 1; x.rank = x.s.total > 0 ? (i === 0 ? 'conq' : i === 1 ? 'warr' : '') : ''}); return r;
}
const rankOf = uid => ranked().find(x => x.id === uid);
const rankTag = k => k ? `<span class="rk ${k}">${k === 'conq' ? '♛ ' : '⚔ '}${T(k)}</span>` : '';
const titleTag = p => p?.title ? `<span class="tag">${esc(p.title)}</span>` : '';

/* ---------- data: load + live ---------- */
async function fetchAll(build){const out = []; for (let i = 0; ; i += 1000){const {data, error} = await build().range(i, i + 999); if (error) throw error; out.push(...data); if (data.length < 1000) break} return out}
function addCheck(r){
  const u = r.user_id, D = r.day; recent[u] ??= {}; recent[u][D] ??= {};
  if (recent[u][D][r.task_id]) return false;
  recent[u][D][r.task_id] = r.done_at || new Date().toISOString(); counts[u] ??= {}; counts[u][D] = (counts[u][D] || 0) + 1; return true;
}
function delCheck(r){
  const u = r.user_id, D = r.day; if (!recent[u]?.[D]?.[r.task_id]) return false;
  delete recent[u][D][r.task_id]; counts[u][D] = Math.max(0, (counts[u][D] || 1) - 1);
  feed = feed.filter(f => !(f.user_id === u && f.day === D && f.task_id === r.task_id)); return true;
}
const PCOLS = 'id,name,color,is_admin,title,created_at';
async function loadAll(){
  const y = addD(nowDk().ymd, -1);
  try {
    const [st, pr, dc, rc, fd, pay] = await Promise.all([
      sb.from('settings').select('data').eq('id', 1).maybeSingle(),
      fetchAll(() => sb.from('profiles').select(PCOLS).order('created_at')),
      fetchAll(() => sb.from('user_days').select('user_id,days').order('user_id')),
      fetchAll(() => sb.from('checks').select('user_id,day,task_id,done_at').gte('day', y).order('done_at')),
      sb.from('checks').select('user_id,day,task_id,done_at').order('done_at', {ascending:false}).limit(80),
      fetchAll(() => sb.from('payments').select('id,user_id,amount,trx,confirmed,created_at').order('created_at'))]);
    if (st.error) throw st.error; if (fd.error) throw fd.error;
    cfg = st.data ? norm(st.data.data) : null;
    profiles = Object.fromEntries(pr.map(p => [p.id, p]));
    counts = {}; for (const r of dc) counts[r.user_id] = {...(r.days || {})};
    recent = {}; for (const r of rc){(recent[r.user_id] ??= {})[r.day] ??= {}; recent[r.user_id][r.day][r.task_id] = r.done_at}
    feed = fd.data; payments = pay; netBad = false;
  } catch (e){console.error(e); netBad = true}
  loaded = true; bump(); render();
}
async function refresh(){ // after the phone slept: re-read only recent, small data
  const y = addD(nowDk().ymd, -1);
  try {
    const [st, pr, rc, fd, pay] = await Promise.all([
      sb.from('settings').select('data').eq('id', 1).maybeSingle(),
      fetchAll(() => sb.from('profiles').select(PCOLS).order('created_at')),
      fetchAll(() => sb.from('checks').select('user_id,day,task_id,done_at').gte('day', y).order('done_at')),
      sb.from('checks').select('user_id,day,task_id,done_at').order('done_at', {ascending:false}).limit(80),
      fetchAll(() => sb.from('payments').select('id,user_id,amount,trx,confirmed,created_at').order('created_at'))]);
    if (st.data && !dirty) cfg = norm(st.data.data);
    profiles = Object.fromEntries(pr.map(p => [p.id, p]));
    for (const u in recent) for (const D in recent[u]) if (D >= y) delete recent[u][D];
    for (const u in counts) for (const D in counts[u]) if (D >= y) delete counts[u][D];
    for (const r of rc){(recent[r.user_id] ??= {})[r.day] ??= {}; recent[r.user_id][r.day][r.task_id] = r.done_at; (counts[r.user_id] ??= {})[r.day] = (counts[r.user_id][r.day] || 0) + 1}
    if (!fd.error) feed = fd.data; payments = pay; netBad = false;
  } catch (e){console.error(e); netBad = true}
  bump(); render();
}
function live(){
  sb.channel('levelup-live')
    .on('postgres_changes', {event:'*', schema:'public', table:'checks'}, p => {
      if (p.eventType === 'INSERT'){const r = p.new, fresh = addCheck(r);
        if (!feed.some(f => f.user_id === r.user_id && f.day === r.day && f.task_id === r.task_id)){feed.unshift(r); feed = feed.slice(0, 120)}
        if (fresh && r.user_id !== myId) notify(r)}
      else if (p.eventType === 'DELETE') delCheck(p.old);
      soon()})
    .on('postgres_changes', {event:'*', schema:'public', table:'profiles'}, p => {if (p.eventType === 'DELETE') delete profiles[p.old.id]; else profiles[p.new.id] = p.new; soon()})
    .on('postgres_changes', {event:'*', schema:'public', table:'payments'}, p => {
      if (p.eventType === 'DELETE') payments = payments.filter(x => x.id !== p.old.id);
      else {payments = payments.filter(x => x.id !== p.new.id); payments.push(p.new)} soon()})
    .on('postgres_changes', {event:'*', schema:'public', table:'settings'}, p => {if (p.new?.data){const before = cfg?.posts?.[0]?.id; cfg = norm(p.new.data); for (const k in fajrCache) delete fajrCache[k];
      const top = cfg.posts[0]; if (top && top.id !== before && top.by !== myId){chime(); toast('📌 ' + top.title)} soon()}})
    .subscribe(s => {if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT'){netBad = true; render()} else if (s === 'SUBSCRIBED' && netBad) refresh()});
}
let soonT = 0; const soon = () => {bump(); clearTimeout(soonT); soonT = setTimeout(render, 120)};

/* ---------- writes ---------- */
function demoSave(){if (DEMO) store.set('lvup:demo', JSON.stringify({cfg, me:profiles.me || null, mine:recent.me || {}, signed:!!session}))}
async function tick(D, id){
  const row = {user_id:myId, day:D, task_id:id, done_at:new Date().toISOString()};
  if (DEMO){addCheck(row); feed.unshift(row); demoSave(); bump(); render(); return}
  const {data, error} = await sb.from('checks').insert({user_id:myId, day:D, task_id:id}).select().single();
  if (error) return toast(T('saveFail')(error.message));
  addCheck(data); if (!feed.some(f => f.user_id === myId && f.day === D && f.task_id === id)) feed.unshift(data); bump(); render();
}
async function untick(D, id){
  if (!DEMO){const {error} = await sb.from('checks').delete().match({user_id:myId, day:D, task_id:id}); if (error) return toast(T('saveFail')(error.message))}
  delCheck({user_id:myId, day:D, task_id:id}); demoSave(); bump(); render();
}
async function saveSettings(c){ // admins only; returns true on success
  c = norm(c);
  if (DEMO){cfg = c; for (const k in fajrCache) delete fajrCache[k]; demoSave(); bump(); return true}
  const {error} = await sb.from('settings').upsert({id:1, data:c, updated_at:new Date().toISOString()});
  if (error){toast(T('saveFail')(error.message)); return false}
  cfg = c; for (const k in fajrCache) delete fajrCache[k]; bump(); return true;
}
function toast(m){const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.append(el); setTimeout(() => el.remove(), 3600)}

/* ---------- sound + notifications ---------- */
let actx = null;
function chime(){
  if (!sound) return;
  try {actx ??= new (window.AudioContext || window.webkitAudioContext)(); const t0 = actx.currentTime;
    [[880, 0], [1320, .12], [1760, .24]].forEach(([f, d]) => {const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(.18, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + d + .5); o.connect(g).connect(actx.destination); o.start(t0 + d); o.stop(t0 + d + .55)})} catch {}
}
addEventListener('pointerdown', () => {try {actx ??= new (window.AudioContext || window.webkitAudioContext)(); actx.resume()} catch {}}, {once:true});
function taskById(D, id){const o = levelOf(D); return o?.L.tasks.find(x => x.id === id)}
const unread = () => feed.filter(f => f.user_id !== myId && f.done_at > seenAt).length;
function notify(r){
  const p = profiles[r.user_id], t = cfg && taskById(r.day, r.task_id); if (!p) return;
  const msg = T('did')(p.name, t ? tt(t) : r.task_id); toast('🔔 ' + msg); chime();
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted')
    navigator.serviceWorker?.getRegistration().then(reg => reg ? reg.showNotification('Level Up', {body:msg, icon:'icons/icon-192.png', tag:'lvup-' + Date.now()}) : new Notification('Level Up', {body:msg})).catch(() => {});
}

/* ---------- timers (this device) ---------- */
const tKey = (D, id) => 'lvup:t:' + D + ':' + id;
const tGet = (D, id) => +store.get(tKey(D, id)) || 0;
const tSet = (D, id, v) => store.set(tKey(D, id), v || null);
const mmss = s => num(String(Math.floor(s/60)).padStart(2,'0')) + ':' + num(String(Math.floor(s%60)).padStart(2,'0'));

/* ---------- views ---------- */
const avatar = p => `<span class="av" style="background:${COLORS[p?.color] || COLORS.gold}">${esc((p?.name || '?').trim().slice(0,1))}</span>`;
const band = (h, p, extra = '') => `<section class="band"><div class="wrap"><h1>${h}</h1><p>${p}</p>${extra}</div></section>`;
function gauge(v, max){
  const cx = 160, cy = 160, r = 120, P = (a, rr) => [cx + rr*Math.cos(a*R), cy - rr*Math.sin(a*R)];
  const frac = max ? Math.min(1, v/max) : 0;
  const [sx, sy] = P(210, r), [ex, ey] = P(-30, r), [px, py] = P(210 - 240*frac, r);
  let ticks = '';
  for (let i = 0; i <= 50; i++){const a = 210 - 240*i/50, maj = i%10 === 0, [x1, y1] = P(a, r - 14), [x2, y2] = P(a, r - (maj ? 30 : 22));
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${maj ? '#e9dcc0' : '#5b5b66'}" stroke-width="${maj ? 2.2 : 1.2}"/>`;
    if (maj){const [tx, ty] = P(a, r - 46); ticks += `<text x="${tx}" y="${ty + 5}" text-anchor="middle" font-size="13" fill="#b9b4a9" font-family="Manrope,Hind Siliguri">${fx1(max*i/50)}</text>`}}
  const arc = frac > 0 ? `<path d="M${sx} ${sy}A${r} ${r} 0 ${240*frac > 180 ? 1 : 0} 1 ${px} ${py}" stroke="url(#ga)" stroke-width="8" fill="none" stroke-linecap="round"/>` : '';
  return `<svg class="gauge" viewBox="0 0 320 236" role="img" aria-label="EXP ${r1(v)} / ${r1(max)}">
  <defs><linearGradient id="ga" x1="0" x2="1"><stop offset="0" stop-color="#8f6f2e"/><stop offset="1" stop-color="#f3e2b8"/></linearGradient>
  <radialGradient id="hub"><stop offset="0" stop-color="#f3e2b8"/><stop offset="1" stop-color="#8f6f2e"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="rgba(8,8,11,.58)" stroke="rgba(255,255,255,.14)" stroke-width="1.5"/>
  <path d="M${sx} ${sy}A${r} ${r} 0 1 1 ${ex} ${ey}" stroke="rgba(255,255,255,.12)" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${arc}${ticks}
  <text x="${cx}" y="${cy - 40}" text-anchor="middle" font-size="11" letter-spacing="${lang === 'en' ? 2 : 0}" fill="#b9b4a9" font-family="Manrope,Hind Siliguri">${T('gaugeTop')}</text>
  <g class="needle" id="needle" style="transform-origin:${cx}px ${cy}px;transform:rotate(${-lastAng}deg)">
   <path d="M${cx - 14} ${cy - 3}L${cx + r - 24} ${cy - 1}L${cx + r - 24} ${cy + 1}L${cx - 14} ${cy + 3}z" fill="#f3e2b8"/>
   <path d="M${cx + r - 44} ${cy - 2}L${cx + r - 24} ${cy - 1}L${cx + r - 24} ${cy + 1}L${cx + r - 44} ${cy + 2}z" fill="#ff6b52"/></g>
  <circle cx="${cx}" cy="${cy}" r="11" fill="url(#hub)"/><circle cx="${cx}" cy="${cy}" r="4" fill="#0a0a0e"/>
  <text x="${cx}" y="${cy + 52}" text-anchor="middle" font-size="40" fill="#f1ede4" font-family="Cormorant Garamond,Tiro Bangla" font-weight="600">${fx1(v)}</text>
  <text x="${cx}" y="${cy + 72}" text-anchor="middle" font-size="13" fill="#b9b4a9" font-family="Manrope,Hind Siliguri">${T('gaugeBot')(fx1(max))}</text></svg>`;
}
function taskRow(t, i, D, pt){
  const st = status(t, D, myId), [a, b] = win(t, D), ts = doneAt(myId, D, t.id), dd = `data-d="${D}" data-t="${esc(t.id)}"`;
  const sub = t.kind === 'wake' ? T('subWake')(tLabel(fajr(D)), tLabel(b)) : t.kind === 'before' ? T('subBefore')(tLabel(b)) : t.kind === 'confirm' ? T('subConfirm') : t.kind === 'timer' ? T('subTimer')(num(t.min || 10)) : t.slot === 'm' ? T('subCheckM') : T('subCheckN');
  let side;
  if (st === 'done') side = `<span class="pill done">✓ ${tLabel(dkMin(ts))}</span>${rel(D) <= b ? `<button class="btn ghost" data-a="undo" ${dd}>${T('undo')}</button>` : ''}`;
  else if (st === 'miss') side = `<span class="pill miss">${T('missed')(taka(pt*cfg.rate))}</span>`;
  else if (st === 'soon') side = `<span class="pill soon">${T('opens')(a >= 1440, tLabel(a))}</span>`;
  else if (t.kind === 'timer'){const s = tGet(D, t.id), need = (t.min || 10)*60;
    if (!s) side = `<button class="btn go" data-a="tstart" ${dd}>${T('startTimer')}</button>`;
    else {const el = (Date.now() - s)/1e3; side = `<span class="tmr" data-timer="${s}" data-need="${need}">${mmss(Math.max(0, need - el))}</span>` +
      (el >= need ? `<button class="btn go" data-a="done" ${dd}>${T('finish')}</button>` : `<button class="btn ghost" data-a="tstop" ${dd}>${T('stop')}</button>`)}}
  else side = `<button class="btn go" data-a="done" ${dd}>${T('btn')[t.kind] || T('btn').check}</button>`;
  return `<div class="task st-${st}${justDone === D + t.id ? ' just' : ''}"><span class="n">${num(i)}</span><div class="tx"><b>${esc(tt(t))}</b><small>${sub}</small></div><div class="side"><span class="xp">+${fx1(pt)}</span>${side}</div></div>`;
}
function todayView(){
  const n = nowDk(), pre = n.ymd < cfg.start, D = pre ? cfg.start : n.ymd, di = dayInfo(D);
  if (!di){const last = sched[sched.length - 1]; return band(T('allDone'), last ? T('allDoneP')(dLabel(last.to)) : T('noLevels')) + `<main class="wrap">${boardRows()}</main>`}
  const {o, k, ts, pt} = di, s = stats(myId), L = s.lv[o.i], rk = rankOf(myId);
  const tE = pre ? 0 : s.tE, tM = di.max;
  let next = null;
  const yD = addD(D, -1), ydi = dayInfo(yD);
  for (const [DD, tl] of [[yD, ydi?.ts || []], [D, ts]]) for (const t of tl){
    if (status(t, DD, myId) !== 'open') continue; const left = win(t, DD)[1] - rel(DD); if (!next || left < next.left) next = {t, left}}
  const chips = [`<span class="chip">${T('fajr')} <b>${tLabel(fajr(D))}</b></span>`,
    next ? `<span class="chip hot">${T('left')(esc(tt(next.t)), num(Math.floor(next.left/60)), num(Math.floor(next.left%60)))}</span>` : '',
    rk ? `<span class="chip">${T('place')} <b>#${num(rk.pos)}</b>${rk.rank ? ' · <b>' + T(rk.rank) + '</b>' : ''}</span>` : '',
    s.streak ? `<span class="chip">${T('streak')} <b>${T('days')(num(s.streak))}</b></span>` : ''].join('');
  const days = L.days.map((x, j) => `<div class="day${x.D === D ? ' now' : ''}"><i style="width:${x.dm ? 100*x.de/x.dm : 0}%"></i><span><span>${T('day')(num(j + 1))}</span><span>${fx1(x.de)}</span></span></div>`).join('');
  const yn = !pre && ydi ? ydi.ts.filter(t => t.slot === 'n' && status(t, yD, myId) !== 'miss' && rel(yD) <= 1440 + 720 && !(status(t, yD, myId) === 'done' && t.kind !== 'confirm')) : [];
  const mt = ts.filter(t => t.slot === 'm'), nt = ts.filter(t => t.slot !== 'm');
  let c = 0;
  return `<section class="hero"><div class="wrap hgrid">
   <div>${gauge(tE, tM)}</div>
   <div><p class="kick">${T('kick')(num(o.i + 1), num(sched.length), num(k + 1), num(o.L.days), dLabel(D))}</p>
    <h1>${pre ? T('startsOn')(dLabel(cfg.start)) : esc(ln(o.L) || T('lvl')(num(o.i + 1)))}</h1>
    <div class="chips">${chips}</div>
    <div class="days">${days}</div>
    <div class="lvsum"><span>${T('lvExp')}<b>${fx1(L.earned)} / ${fx1(L.max)}</b></span><span class="fine">${T('fineSoFar')}<b>${taka(L.fine)}</b></span><span>${T('totalExp')}<b>${fx1(s.total)}</b></span></div>
    <p class="nextlv">${T('nextLevel')(dLabel(addD(o.to, 1)))}</p>
    <button class="btn" type="button" data-a="levels" style="margin-top:12px">${T('allLv')(num(sched.length))}</button>
   </div></div></section>
  <main class="wrap">
   ${pre ? `<div class="note" style="margin-top:20px">${T('preview')}</div>` : ''}
   ${yn.length ? `<h2>${T('lastNight')} <small>${T('lastNightS')}</small></h2><div class="list">${yn.map(t => taskRow(t, ++c, yD, ydi.pt)).join('')}</div>` : ''}
   ${!ts.length ? `<div class="note" style="margin-top:20px">${T('noTasks')}</div>` : `
   ${mt.length ? `<h2>${T('morning')} <small>${T('nTasks')(num(mt.length), fx1(mt.length*pt))}</small></h2><div class="list">${mt.map(t => taskRow(t, ++c, D, pt)).join('')}</div>` : ''}
   ${nt.length ? `<h2>${T('night')} <small>${T('nTasks')(num(nt.length), fx1(nt.length*pt))}</small></h2><div class="list">${nt.map(t => taskRow(t, ++c, D, pt)).join('')}</div>` : ''}
   <div class="note" style="margin-top:22px">${T('fineNote')(taka(cfg.rate), fx1(pt))}</div>`}
  </main>`;
}
function liveView(){
  const n = nowDk(), D = liveDay === 'yesterday' ? addD(n.ymd, -1) : (n.ymd < cfg.start ? cfg.start : n.ymd), di = dayInfo(D), r = ranked();
  const seg = `<div class="seg" style="max-width:320px;margin-top:14px"><button type="button" data-live="today" aria-pressed="${liveDay === 'today'}">${T('today')}</button><button type="button" data-live="yesterday" aria-pressed="${liveDay === 'yesterday'}">${T('yesterday')}</button></div>`;
  const wa = safeUrl(cfg.whatsapp);
  let grid = `<div class="note" style="margin-top:18px">${T('noTasks')}</div>`;
  if (di && di.ts.length){
    const cell = (t, uid) => {const st = status(t, D, uid), ts = doneAt(uid, D, t.id);
      return st === 'done' ? `<td class="c ok" title="${tLabel(dkMin(ts))}">✓</td>` : st === 'miss' ? `<td class="c no">✗</td>` : st === 'open' ? `<td class="c op">•</td>` : `<td class="c lk">·</td>`};
    grid = `<div class="scroll gridw"><table class="grid"><thead><tr><th>${T('player')}</th>${di.ts.map((t, i) => `<th title="${esc(tt(t))}">${num(i + 1)}</th>`).join('')}<th>✓</th></tr></thead><tbody>
      ${r.map(x => {const done = di.ts.filter(t => doneAt(x.id, D, t.id)).length; return `<tr${x.id === myId ? ' class="mine-row"' : ''}><th scope="row"><span class="gn">${avatar(x.p)}<b>${esc(x.p.name)}</b></span></th>${di.ts.map(t => cell(t, x.id)).join('')}<td class="c tot">${T('doneOf')(num(done), num(di.ts.length))}</td></tr>`}).join('')}
      </tbody></table></div>
      <details class="lv legend"><summary><span>${T('legend')}</span></summary><div><ol>${di.ts.map(t => `<li>${esc(tt(t))}</li>`).join('')}</ol></div></details>`;
  }
  return band(T('liveH'), T('liveP'), seg + (wa ? `<a class="btn wa-btn" href="${esc(wa)}" target="_blank" rel="noopener">${T('seeProof')}</a>` : '')) + `<main class="wrap">${grid}
    <h2>${T('recent')}</h2>${feedList(40)}</main>`;
}
function feedList(max){
  if (!feed.length) return `<div class="note">${T('noActivity')}</div>`;
  return `<div class="feed">${feed.slice(0, max).map(e => {const p = profiles[e.user_id], t = taskById(e.day, e.task_id), o = levelOf(e.day);
    return `<div class="ev${e.done_at > seenAt && e.user_id !== myId ? ' new' : ''}">${avatar(p)}<div><b>${esc(p?.name || '?')}</b> · ${esc(t ? tt(t) : e.task_id)}<br><small>${tsLabel(e.done_at)}</small></div><span class="xp" style="color:var(--gold);font-weight:700">+${fx1(o ? perTask(o.L) : 0)}</span></div>`}).join('')}</div>`;
}
function boardRows(limit){
  let r = ranked(); if (!r.length) return `<div class="note" style="margin-top:18px">${T('noOne')}</div>`; if (limit) r = r.slice(0, limit);
  return `<div class="rows">${r.map(x => `<div class="prow${x.rank ? ' ' + x.rank : ''}"><span class="pos">${num(x.pos)}</span>${avatar(x.p)}
   <div class="nm"><b>${esc(x.p.name)}</b>${rankTag(x.rank)}${titleTag(x.p)}${x.p.is_admin ? `<span class="tag">${T('admin')}</span>` : ''}${x.id === myId ? ` <small style="display:inline">${T('you')}</small>` : ''}
   <small>${T('rowSub')(fx1(x.s.tE), fx1(x.s.tM), T('days')(num(x.s.streak)), taka(x.s.fine))}</small><div class="bar"><i style="width:${x.s.tM ? 100*x.s.tE/x.s.tM : 0}%"></i></div></div>
   <div class="sc"><b>${fx1(x.s.total)}</b><small>EXP</small></div></div>`).join('')}</div>`;
}
function boardView(){return band(T('board'), T('boardP')) + `<main class="wrap">${boardRows()}</main>`}
function finesView(){
  const r = ranked(), pot = r.reduce((a, x) => a + x.s.fine, 0), paid = r.reduce((a, x) => a + x.s.paid, 0), due = r.reduce((a, x) => a + x.s.due, 0);
  const mine = me() ? stats(myId) : null, pend = payments.filter(p => !p.confirmed);
  return `<section class="band"><div class="wrap"><h1>${T('ledger')}</h1>
    <div class="pot"><div><p>${T('pot')}</p><b>${taka(pot)}</b></div><div><p>${T('paidAll')}</p><b style="color:var(--ok)">${taka(paid)}</b></div><div><p>${T('dueAll')}</p><b style="color:#ff8f7a">${taka(due)}</b></div></div>
    <p>${T('perExp')(taka(cfg.rate))}</p></div></section>
  <main class="wrap">
   ${mine ? `<div class="mine"><div><small>${T('myFine')}</small><b>${taka(mine.fine)}</b></div><div><small>${T('myPaid')}</small><b style="color:var(--ok)">${taka(mine.paid)}</b></div><div><small>${T('myPending')}</small><b>${taka(mine.pend)}</b></div><div><small>${T('myDue')}</small><b style="color:var(--coral)">${taka(mine.due)}</b></div></div>
   <div class="card"><h3>${T('payH')}</h3><p style="margin:0;color:var(--mute)">${T('payHow')(esc(cfg.bkash))}</p>
    <form class="payf" id="payf"><label>${T('amount')}<input id="p-amt" type="number" min="1" step="0.01" inputmode="decimal" required value="${mine.due ? Math.ceil(mine.due) : ''}"></label>
    <label>${T('trx')}<input id="p-trx" maxlength="40" required autocomplete="off"></label><button class="btn go" type="submit">${T('submitPay')}</button></form></div>` : ''}
   ${isAdmin() ? `<h2>${T('pendingH')}</h2>${pend.length ? `<div class="rows">${pend.map(p => `<div class="prow"><span class="pos">৳</span>${avatar(profiles[p.user_id])}<div class="nm"><b>${esc(profiles[p.user_id]?.name)}</b><small>${taka(p.amount)} · TrxID ${esc(p.trx)} · ${tsLabel(p.created_at)}</small></div>
     <div class="acts"><button class="btn go" data-a="pconf" data-id="${p.id}">${T('confirm')}</button><button class="btn ghost" data-a="pdel" data-id="${p.id}">${T('reject')}</button></div></div>`).join('')}</div>` : `<div class="note">${T('noPending')}</div>`}` : ''}
   <div class="scroll"><table class="stack"><thead><tr><th>${T('player')}</th><th>${T('fine')}</th><th>${T('paid')}</th><th>${T('pending')}</th><th>${T('due')}</th></tr></thead><tbody>
   ${r.map(x => `<tr><td><b>${esc(x.p.name)}</b></td><td>${taka(x.s.fine)}</td><td style="color:var(--ok)">${taka(x.s.paid)}</td><td>${taka(x.s.pend)}</td><td class="m">${taka(x.s.due)}</td></tr>`).join('') || `<tr><td colspan="5">${T('noOne')}</td></tr>`}
   </tbody></table></div>
   <h2>${T('historyH')}</h2>${payments.length ? `<div class="feed">${payments.slice().reverse().slice(0, 50).map(p => `<div class="ev">${avatar(profiles[p.user_id])}<div><b>${esc(profiles[p.user_id]?.name || '?')}</b> · ${taka(p.amount)} · TrxID ${esc(p.trx)}<br><small>${tsLabel(p.created_at)}</small></div><span class="tag${p.confirmed ? ' ok' : ''}">${p.confirmed ? '✓ ' + T('paid') : T('pending')}</span></div>`).join('')}</div>` : `<div class="note">—</div>`}
   <div class="note" style="margin-top:16px">${T('ledgerNote')(taka(cfg.rate))}</div></main>`;
}
function hubView(){
  const posts = cfg.posts || [];
  return band(T('hubH'), T('hubP')) + `<main class="wrap">
   ${isAdmin() ? `<form class="card" id="postf"><div class="fg"><label>${T('postTitle')}<input id="po-t" maxlength="80" required></label><label>${T('postLink')}<input id="po-l" type="url" maxlength="300" placeholder="https://"></label></div>
     <label style="margin-top:10px">${T('postBody')}<textarea id="po-b" rows="4" maxlength="2000"></textarea></label><div class="bar2"><button class="btn go" type="submit">${T('addPost')}</button></div></form>` : ''}
   ${posts.length ? posts.map(p => `<article class="card post"><h3>${esc(p.title)}${isAdmin() ? `<button class="btn ghost" data-a="delpost" data-id="${esc(p.id)}">${T('delPost')}</button>` : ''}</h3>
     ${p.body ? `<p>${esc(p.body).replace(/\n/g, '<br>')}</p>` : ''}${safeUrl(p.link) ? `<a class="btn" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener">${T('open')}</a>` : ''}
     <small>${esc(profiles[p.by]?.name || '')} · ${tsLabel(p.at)}</small></article>`).join('') : `<div class="note" style="margin-top:18px">${T('noPosts')}</div>`}</main>`;
}
function adminView(){
  if (!draft){draft = norm(cfg); dirty = false}
  const c = draft, opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(Array.isArray(n) ? n[lang === 'en' ? 0 : 1] : n)}</option>`).join('');
  let s = c.start;
  const lvls = c.levels.map((L, i) => {const from = s, to = addD(s, L.days - 1); s = addD(s, L.days);
    const pt = perTask(L), nT = L.tasks.length;
    return `<details class="lv"${openLv === i ? ' open' : ''} data-lv="${i}"><summary><span>${T('lvl')(num(i + 1))}${ln(L) ? ' · ' + esc(ln(L)) : ''}</span><small>${dLabel(from)} – ${dLabel(to)} · ${fx1(L.exp)} EXP · ${T('maxFine')(taka(L.exp*(+c.rate || 0)))} · ${nT ? num(nT) : T('noTasksYet')}</small></summary><div>
     <div class="fg"><label>${T('nameEn')}<input id="l${i}-ne" data-l="${i}" data-k="ne" value="${esc(L.ne)}"></label><label>${T('nameBn')}<input id="l${i}-name" data-l="${i}" data-k="name" value="${esc(L.name)}"></label>
     <label>${T('howDays')}<input type="number" min="1" id="l${i}-days" data-l="${i}" data-k="days" value="${L.days}"></label><label>${T('lvExpIn')} <small>${T('perTask')(fx1(pt))}</small><input type="number" min="0" id="l${i}-exp" data-l="${i}" data-k="exp" value="${L.exp}"></label></div>
     ${L.tasks.map((t, j) => {const at = `data-l="${i}" data-ti="${j}"`; return `<div class="trow">
      <label>${T('taskEn')}<input id="t${i}-${j}-te" ${at} data-k="te" value="${esc(t.te)}"></label>
      <label>${T('taskBn')}<input id="t${i}-${j}-t" ${at} data-k="t" value="${esc(t.t)}"></label>
      <label>${T('when')}<select id="t${i}-${j}-slot" ${at} data-k="slot">${opt(T('slots'), t.slot)}</select></label>
      <label>${T('type')}<select id="t${i}-${j}-kind" ${at} data-k="kind">${opt(T('kinds'), t.kind)}</select></label>
      <label>${t.kind === 'timer' ? T('mins') : t.kind === 'before' ? T('deadline') : '—'}${t.kind === 'timer' ? `<input type="number" min="1" id="t${i}-${j}-min" ${at} data-k="min" value="${t.min || 10}">` : t.kind === 'before' ? `<input type="time" id="t${i}-${j}-at" ${at} data-k="at" value="${esc(t.at || '21:00')}">` : '<input disabled>'}</label>
      <button class="x" type="button" data-a="deltask" ${at} aria-label="${T('delTask')}">×</button>
      <div class="ondays"><span>${T('onDays')}:</span>${Array.from({length:L.days}, (_, d) => `<button type="button" class="dchip" data-a="tday" ${at} data-day="${d + 1}" aria-pressed="${!t.on || t.on.includes(d + 1)}">${dLabel(addD(from, d))}</button>`).join('')}</div></div>`}).join('')}
     <div class="bar2"><button class="btn" type="button" data-a="addtask" data-l="${i}">${T('addTask')}</button>${i ? `<button class="btn" type="button" data-a="copyprev" data-l="${i}">${T('copyPrev')}</button>` : ''}<button class="btn ghost" type="button" data-a="dellv" data-l="${i}">${T('delLevel')}</button></div>
    </div></details>`}).join('');
  const pl = Object.values(profiles).sort((a, b) => a.name.localeCompare(b.name));
  return band(T('settings'), T('settingsP')) + `<main class="wrap">
  <div class="card"><h3>${T('general')}</h3><div class="fg">
   <label>${T('startDate')}<input type="date" id="a-start" data-f="start" value="${esc(c.start)}"></label>
   <label>${T('rate')}<input type="number" step="0.05" min="0" id="a-rate" data-f="rate" value="${c.rate}"></label>
   <label>${T('city')}<select id="a-city" data-f="city">${opt(CITIES, c.city)}</select></label>
   <label>${T('adj')}<input type="number" id="a-adj" data-f="fajrAdj" value="${c.fajrAdj}"></label>
   <label>${T('grace')}<input type="number" min="5" id="a-grace" data-f="grace" value="${c.grace}"></label>
   <label>${T('waLink')}<input type="url" id="a-wa" data-f="whatsapp" placeholder="https://chat.whatsapp.com/..." value="${esc(c.whatsapp)}"></label>
   <label>${T('bkash')}<input id="a-bk" data-f="bkash" inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(c.bkash)}"></label>
  </div><p style="color:var(--mute);font-size:14px;margin:12px 0 0">${T('fajrNow')(tLabel(fajr(nowDk().ymd)))}</p></div>
  <h2>${T('levelsH')(c.levels.length)}</h2>${lvls}
  <div class="bar2 savebar"><button class="btn" type="button" data-a="addlv">${T('addLevel')}</button><button class="btn go" type="button" data-a="save">${T('save')}</button>${dirty ? `<span style="align-self:center;color:var(--coral);font-size:14px">${T('unsaved')}</span>` : ''}</div>
  <h2>${T('playersH')}</h2><div class="rows">${pl.map(p => `<div class="prow"><span class="pos"></span>${avatar(p)}<div class="nm"><b>${esc(p.name)}</b>${p.is_admin ? `<span class="tag ok">${T('admin')}</span>` : ''}<small>${tsLabel(p.created_at)}</small>
     <form class="titlef" data-id="${p.id}"><input id="ti-${p.id}" maxlength="30" placeholder="${T('titleIn')}" value="${esc(p.title || '')}"><button class="btn ghost" type="submit">${T('setTitle')}</button></form></div>
   <div class="acts">${p.id !== myId ? `<button class="btn ghost" data-a="adm" data-id="${p.id}">${p.is_admin ? T('removeAdmin') : T('makeAdmin')}</button>` : ''}</div></div>`).join('')}</div></main>`;
}
function authForm(){
  const m = authMode, f = recovering ? 'newpw' : m;
  const body = f === 'newpw' ? `<h3 style="margin:0;font:500 26px var(--disp)">${T('newPw')}</h3>
      <label>${T('password')}<input id="au-pw" type="password" minlength="6" required autocomplete="new-password"></label>
      <button class="btn go full" type="submit">${T('savePw')}</button>`
    : f === 'reset' ? `<label>${T('email')}<input id="au-email" type="email" required autocomplete="email"></label>
      <button class="btn go full" type="submit">${T('sendReset')}</button><button class="link" type="button" data-auth="login">${T('back')}</button>`
    : `<div class="seg"><button type="button" data-auth="login" aria-pressed="${m === 'login'}">${T('login')}</button><button type="button" data-auth="signup" aria-pressed="${m === 'signup'}">${T('signup')}</button></div>
      <label>${T('email')}<input id="au-email" type="email" required autocomplete="email"></label>
      <label>${T('password')} <small>${T('minPw')}</small><input id="au-pw" type="password" minlength="6" required autocomplete="${m === 'login' ? 'current-password' : 'new-password'}"></label>
      ${m === 'signup' ? `<label>${T('password2')}<input id="au-pw2" type="password" minlength="6" required autocomplete="new-password"></label>` : ''}
      <button class="btn go full" type="submit">${m === 'login' ? T('login') : T('signup')}</button>
      ${CFG.GOOGLE_LOGIN ? `<div class="or">${T('or')}</div><button class="btn google full" type="button" data-a="google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.4 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-3.9-13.5-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>${T('google')}</button>` : ''}
      ${m === 'login' ? `<button class="link" type="button" data-auth="reset">${T('forgot')}</button>` : ''}`;
  return `<form class="acard" id="authf" novalidate>${body}<p class="err" id="au-err">${esc(authErr)}</p>${authMsg ? `<p class="ok">${esc(authMsg)}</p>` : ''}</form>`;
}
function authModal(){
  $('modal').innerHTML = `<div class="ov" data-close><div class="modal authm"><button class="mclose" type="button" data-close aria-label="${T('close')}">×</button><h3>${recovering ? '' : T('loginSignup')}</h3>${authForm()}</div></div>`;
  setTimeout(() => ($('au-email') || $('au-pw'))?.focus(), 0);
}
function publicView(){
  return `<section class="hero"><div class="wrap"><h1>${T('hero')}</h1><p class="lead">${T('heroP')}</p><p class="hint">${T('authHint')}</p>${cfg ? `<button class="btn" type="button" data-a="levels">${T('allLv')(num(sched.length))}</button>` : ''}</div></section>
  <main class="wrap public"><h2>${T('publicBoard')} <small>${T('publicP')}</small></h2>${cfg ? boardRows(20) : ''}</main>`;
}
function joinView(){
  return `<section class="hero"><div class="wrap auth"><div><h1>${T('joinH')}</h1><p class="lead">${T('joinP')}</p></div>
   <form class="acard" id="joinf"><label>${T('gamer')}<input id="j-name" maxlength="24" required autocomplete="nickname"></label>
   <div><label style="margin-bottom:6px">${T('colour')}</label><div class="cols">${Object.entries(COLORS).map(([k, c]) => `<button type="button" data-col="${k}" aria-pressed="${k === joinColor}" style="background:${c}" aria-label="${k}"></button>`).join('')}</div></div>
   <button class="btn go full" type="submit">${T('join')}</button><button class="link" type="button" data-a="logout">${T('logout')}</button></form></div></section>
   <main class="wrap public"><h2>${T('publicBoard')}</h2>${cfg ? boardRows(20) : ''}</main>`;
}

/* ---------- header, nav, modals ---------- */
const ICONS = {today:'<path d="M4 17a8 8 0 0 1 16 0M12 17l4-5M3 20h18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 live:'<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M9 10v10M15 10v10" stroke="currentColor" stroke-width="1.8"/>',
 board:'<path d="M5 20v-6h4v6M10 20V9h4v11M15 20v-8h4v8M3 20h18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
 fines:'<rect x="3" y="6" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M16 15h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 hub:'<path d="M5 4h14v16l-7-4-7 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
 admin:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'};
const SND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
const SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const USER_ICON = '<span class="uic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg></span>';
const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
function chrome(){
  document.documentElement.lang = lang;
  $('b-name').textContent = T('brand'); $('b-sub').textContent = T('sub'); $('lang').textContent = T('toggle');
  const snd = $('snd'); snd.innerHTML = sound ? SND_ON : SND_OFF; snd.classList.toggle('on', sound); snd.setAttribute('aria-label', sound ? T('soundOn') : T('soundOff'));
  const wa = $('wa'), link = safeUrl(cfg?.whatsapp ?? WA_DEFAULT); wa.hidden = !link; if (link) wa.href = link;
  const p = me(), on = !!session && !!p;
  const bell = $('bell'); bell.hidden = !on; const u = on ? unread() : 0;
  bell.innerHTML = BELL + (u ? `<span class="badge">${u > 99 ? '99+' : num(u)}</span>` : ''); bell.setAttribute('aria-label', T('bellH') + (u ? ` (${u})` : ''));
  $('me').innerHTML = on ? avatar(p) : USER_ICON; $('me').hidden = false; $('me').classList.toggle('guest', !on); $('me').setAttribute('aria-label', on ? T('meH') : T('loginSignup')); $('me').title = on ? T('meH') : T('loginSignup');
  const showNav = on && !!cfg;
  const tabs = ['today', 'live', 'board', 'fines', 'hub']; if (isAdmin()) tabs.push('admin');
  if (!tabs.includes(tab)) tab = 'today';
  $('tabs').hidden = !showNav;
  $('tabs').innerHTML = showNav ? `<div class="wrap">${tabs.map(k => `<button data-tab="${k}"${tab === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${T('tabs')[k]}</button>`).join('')}</div>` : '';
  const note = DEMO ? T('demo') : netBad ? T('offline') : '';
  $('banner').innerHTML = note ? `<div class="banner">${esc(note)}</div>` : '';
}
function render(){
  chrome();
  if (tab === 'admin' && dirty && lastTab === 'admin') return; // keep the admin form while editing
  let html;
  if (!loaded) html = band('…', '');
  else if (!session){if (cfg) mkSched(); html = publicView()}
  else if (!me()){if (cfg) mkSched(); html = joinView()}
  else if (!cfg){sched = []; html = band(T('notSet'), isAdmin() ? T('notSetAdmin') : T('notSetOther')) + (isAdmin() ? `<main class="wrap"><div class="bar2"><button class="btn go" data-a="seed">${T('seed')}</button></div></main>` : '')}
  else {mkSched(); html = tab === 'live' ? liveView() : tab === 'board' ? boardView() : tab === 'fines' ? finesView() : tab === 'hub' ? hubView() : tab === 'admin' && isAdmin() ? adminView() : todayView()}
  const changed = tab !== lastTab; lastTab = tab;
  const keep = captureFocus();
  $('app').innerHTML = `<div class="${changed ? 'enter' : ''}">${html}</div>`;
  restoreFocus(keep);
  justDone = '';
  const nd = $('needle');
  if (nd){const n = nowDk(), D = n.ymd < cfg.start ? cfg.start : n.ymd, di = dayInfo(D), max = di ? di.max : 1, v = n.ymd < cfg.start ? 0 : stats(myId).tE, ang = 210 - 240*Math.min(1, max ? v/max : 0);
    requestAnimationFrame(() => requestAnimationFrame(() => {nd.style.transform = `rotate(${-ang}deg)`; lastAng = ang}))}
}
function captureFocus(){const a = document.activeElement; if (!a || !a.id || !$('app').contains(a)) return null; return {id:a.id, v:a.value, s:a.selectionStart}}
function restoreFocus(k){if (!k) return; const el = $(k.id); if (!el) return; if ('value' in el && el.value !== k.v) el.value = k.v; el.focus(); try {el.setSelectionRange(k.s, k.s)} catch {}}
function profileModal(){
  const p = me(); if (!p) return;
  const perm = 'Notification' in window ? Notification.permission : 'unsupported'; joinColor = p.color;
  $('modal').innerHTML = `<div class="ov" data-close><form class="modal" id="proff"><h3>${T('meH')}</h3>
   <label>${T('gamer')}<input id="pf-name" maxlength="24" required value="${esc(p.name)}"></label>
   <div><label style="margin-bottom:6px">${T('colour')}</label><div class="cols">${Object.entries(COLORS).map(([k, c]) => `<button type="button" data-col="${k}" aria-pressed="${k === p.color}" style="background:${c}" aria-label="${k}"></button>`).join('')}</div></div>
   <button class="btn go" type="submit">${T('saveProfile')}</button>
   <div class="or"></div>
   <button class="btn" type="button" data-a="sound">${sound ? T('soundOn') : T('soundOff')}</button>
   ${perm === 'unsupported' ? '' : `<button class="btn" type="button" data-a="notif"${perm !== 'default' ? ' disabled' : ''}>${T('notif')}: ${perm === 'granted' ? T('notifOn') : perm === 'denied' ? T('notifBlocked') : T('notifAsk')}</button>`}
   <p style="font-size:14px"><b>${T('install')}:</b> ${T('installHow')}</p>
   <button class="btn ghost" type="button" data-a="logout">${T('logout')}</button>
   <button class="btn ghost" type="button" data-close>${T('close')}</button></form></div>`;
}
function bellModal(){
  const items = feed.filter(f => f.user_id !== myId).slice(0, 40), wa = safeUrl(cfg?.whatsapp);
  $('modal').innerHTML = `<div class="ov" data-close><div class="modal bellm"><h3>${T('bellH')}</h3>
   ${items.length ? `<div class="feed">${items.map(e => {const p = profiles[e.user_id], t = taskById(e.day, e.task_id);
     return `<div class="ev${e.done_at > seenAt ? ' new' : ''}">${avatar(p)}<div><b>${esc(p?.name || '?')}</b> · ${esc(t ? tt(t) : e.task_id)}<br><small>${tsLabel(e.done_at)}${e.done_at > seenAt ? ' · <b class="newtag">' + T('isNew') + '</b>' : ''}</small></div></div>`}).join('')}</div>` : `<p>${T('bellEmpty')}</p>`}
   ${wa ? `<a class="btn wa-btn" href="${esc(wa)}" target="_blank" rel="noopener">${T('seeProof')}</a>` : ''}
   <button class="btn ghost" type="button" data-close>${T('close')}</button></div></div>`;
  seenAt = new Date().toISOString(); store.set('lvup:seen', seenAt); chrome();
}
function levelsModal(){
  const today = nowDk().ymd;
  $('modal').innerHTML = `<div class="ov" data-close><div class="modal lvm"><h3>${T('allLv')(num(sched.length))}</h3><p style="margin:0;color:var(--mute);font-size:14px">${T('allLvP')(taka(cfg.rate))}</p>
   ${sched.map(o => `<details class="lv"${(today >= o.from && today <= o.to) || (today < cfg.start && !o.i) ? ' open' : ''}><summary><span>${T('lvl')(num(o.i + 1))}${ln(o.L) ? ' · ' + esc(ln(o.L)) : ''}</span><small>${dLabel(o.from)} – ${dLabel(o.to)} · ${fx1(o.L.exp)} EXP · ${T('maxFine')(taka(o.L.exp*cfg.rate))}</small></summary><div>
     ${o.L.tasks.length ? `<ol class="lvt">${o.L.tasks.map(t => `<li>${esc(tt(t))} <small>${T('slots')[t.slot]}${t.on ? ' · ' + t.on.map(d => dLabel(addD(o.from, d - 1))).join(', ') : ''}</small></li>`).join('')}</ol>` : `<p style="margin:0;color:var(--mute)">${T('comingSoon')}</p>`}</div></details>`).join('')}
   <button class="btn ghost" type="button" data-close>${T('close')}</button></div></div>`;
}
const closeModal = () => {$('modal').innerHTML = ''; render()};

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const el = e.target;
  if (el.closest('#lang')){lang = lang === 'en' ? 'bn' : 'en'; store.set('lvup:lang', lang); lastTab = ''; render(); if ($('proff')) profileModal(); return}
  if (el.closest('#snd') || el.closest('[data-a="sound"]')){sound = !sound; store.set('lvup:sound', sound ? 'on' : 'off'); if (sound) chime(); chrome(); if ($('proff')) profileModal(); return}
  if (el.closest('#me')){if (!session){authMode = 'login'; authErr = authMsg = ''; authModal()} else if (me()) profileModal(); else $('modal').innerHTML = `<div class="ov" data-close><div class="modal"><h3>${T('account')}</h3><button class="btn ghost" type="button" data-a="logout">${T('logout')}</button><button class="btn ghost" type="button" data-close>${T('close')}</button></div></div>`; return}
  if (el.closest('#bell')){bellModal(); return}
  if (el.matches('[data-close]') || el.closest('button[data-close]')){closeModal(); return}
  const au = el.closest('[data-auth]'); if (au){authMode = au.dataset.auth; authErr = authMsg = ''; authModal(); return}
  const lv = el.closest('[data-live]'); if (lv){liveDay = lv.dataset.live; render(); return}
  const tb = el.closest('[data-tab]'); if (tb){tab = tb.dataset.tab; store.set('lvup:tab', tab); if (tab !== 'admin'){draft = null; dirty = false} scrollTo({top:0}); render(); return}
  const cb = el.closest('[data-col]'); if (cb){joinColor = cb.dataset.col; document.querySelectorAll('[data-col]').forEach(b => b.setAttribute('aria-pressed', b === cb)); return}
  const sm = el.closest('details.lv[data-lv]>summary'); if (sm){openLv = sm.parentElement.open ? -1 : +sm.parentElement.dataset.lv; return}
  const b = el.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, D = b.dataset.d, id = b.dataset.t;
  if (a === 'done'){const t = taskById(D, id); if (!t || status(t, D, myId) !== 'open') return render(); justDone = D + id; tSet(D, id, 0); b.disabled = true; await tick(D, id)}
  else if (a === 'undo'){b.disabled = true; await untick(D, id)}
  else if (a === 'tstart'){tSet(D, id, Date.now()); render()}
  else if (a === 'tstop'){tSet(D, id, 0); render()}
  else if (a === 'google'){const {error} = await sb.auth.signInWithOAuth({provider:'google', options:{redirectTo:location.origin + location.pathname}}); if (error){authErr = error.message; authModal()}}
  else if (a === 'logout'){$('modal').innerHTML = ''; if (!DEMO) await sb.auth.signOut(); else {session = null; demoSave(); render()}}
  else if (a === 'levels'){levelsModal()}
  else if (a === 'notif'){try {await Notification.requestPermission()} catch {} profileModal()}
  else if (a === 'seed'){if (await saveSettings(buildDefault())) render()}
  else if (a === 'delpost'){const c = norm(cfg); c.posts = c.posts.filter(p => p.id !== b.dataset.id); if (await saveSettings(c)) render()}
  else if (a === 'pconf' || a === 'pdel'){b.disabled = true; const pid = +b.dataset.id;
    if (DEMO){if (a === 'pconf') payments.find(p => p.id === pid).confirmed = true; else payments = payments.filter(p => p.id !== pid); bump(); render(); return}
    const {error} = await (a === 'pconf' ? sb.from('payments').update({confirmed:true}).eq('id', pid) : sb.from('payments').delete().eq('id', pid));
    if (error){b.disabled = false; toast(T('saveFail')(error.message))}}
  else if (a === 'adm'){const p = profiles[b.dataset.id]; if (!p) return; if (DEMO){p.is_admin = !p.is_admin; render(); return}
    const {error} = await sb.from('profiles').update({is_admin:!p.is_admin}).eq('id', p.id); if (error) toast(T('saveFail')(error.message))}
  else if (draft){
    const L = draft.levels[+b.dataset.l];
    if (a === 'addtask') L.tasks.push({id:'t' + uid36(), t:S.bn.newTask, te:S.en.newTask, slot:'m', kind:'check'});
    else if (a === 'deltask') L.tasks.splice(+b.dataset.ti, 1);
    else if (a === 'tday'){const t = L.tasks[+b.dataset.ti], d = +b.dataset.day, all = Array.from({length:L.days}, (_, i) => i + 1);
      let on = t.on ? [...t.on] : all; on = on.includes(d) ? on.filter(x => x !== d) : [...on, d].sort((x, y) => x - y);
      if (!on.length) return; if (on.length === L.days) delete t.on; else t.on = on}
    else if (a === 'copyprev') L.tasks = JSON.parse(JSON.stringify(draft.levels[+b.dataset.l - 1].tasks)).map(t => {const c = {...t, id:'t' + uid36()}; delete c.on; return c});
    else if (a === 'dellv'){draft.levels.splice(+b.dataset.l, 1); openLv = -1}
    else if (a === 'addlv'){const n = draft.levels.length + 1; draft.levels.push({id:'l' + uid36(), name:'', ne:'', days:3, exp:n*100, tasks:[]}); openLv = n - 1}
    else if (a === 'save'){const c = norm(draft); c.posts = cfg.posts; b.disabled = true;
      if (await saveSettings(c)){draft = null; dirty = false; lastTab = ''; toast(DEMO ? T('savedDemo') : T('saved')); render()} else b.disabled = false; return}
    else return;
    if (a !== 'dellv' && a !== 'addlv' && b.dataset.l != null) openLv = +b.dataset.l;
    dirty = true; lastTab = ''; render();
  }
});
document.addEventListener('input', e => {
  const el = e.target; if (!draft || !el.dataset) return;
  const v = el.type === 'number' ? +el.value : el.value;
  if (el.dataset.f){draft[el.dataset.f] = v; dirty = true}
  else if (el.dataset.k && el.dataset.ti != null){const t = draft.levels[+el.dataset.l].tasks[+el.dataset.ti]; t[el.dataset.k] = v; dirty = true;
    if (el.dataset.k === 'kind'){if (v === 'timer' && !t.min) t.min = 10; if (v === 'before' && !t.at) t.at = '21:00'; openLv = +el.dataset.l; lastTab = ''; render()}}
  else if (el.dataset.k && el.dataset.l != null){draft.levels[+el.dataset.l][el.dataset.k] = v; dirty = true;
    if (el.dataset.k === 'days'){openLv = +el.dataset.l; lastTab = ''; render()}}
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, btn = f.querySelector('[type=submit]');
  if (f.id === 'authf'){
    authErr = authMsg = ''; const email = $('au-email')?.value.trim(), pw = $('au-pw')?.value;
    const show = () => {const er = $('au-err'); if (er) er.textContent = authErr};
    if (DEMO){
      if (authMode === 'reset'){authMsg = T('demoReset'); return authModal()}
      if (!email || !pw || pw.length < 6){authErr = T('fillAll'); return show()}
      if (authMode === 'signup' && pw !== $('au-pw2').value){authErr = T('pwMismatch'); return show()}
      session = {demo:true}; $('modal').innerHTML = ''; demoSave(); bump(); toast(authMode === 'signup' ? T('demoIn') : T('welcome')(profiles.me?.name || '')); render(); return}
    btn.disabled = true;
    try {
      if (recovering){const {error} = await sb.auth.updateUser({password:pw}); if (error) throw error; recovering = false; toast(T('pwSaved')); closeModal()}
      else if (authMode === 'reset'){const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo:location.origin + location.pathname}); if (error) throw error; authMsg = T('resetSent'); authModal()}
      else if (authMode === 'signup'){if (pw !== $('au-pw2').value){authErr = T('pwMismatch'); btn.disabled = false; return show()}
        const {data, error} = await sb.auth.signUp({email, password:pw, options:{emailRedirectTo:location.origin + location.pathname}}); if (error) throw error;
        if (!data.session){authMsg = T('checkMail'); authMode = 'login'; authModal()}}
      else {const {error} = await sb.auth.signInWithPassword({email, password:pw}); if (error) throw error}
    } catch (err){authErr = err.message || String(err); btn.disabled = false; show()}
  }
  else if (f.id === 'joinf'){
    const name = $('j-name').value.trim().slice(0, 24); if (!name) return; btn.disabled = true;
    if (DEMO){profiles.me = {id:'me', name, color:joinColor, is_admin:true, title:null, created_at:new Date().toISOString()}; demoSave(); bump(); toast(T('welcome')(name)); render(); return}
    const {data, error} = await sb.from('profiles').insert({id:myId, name, color:joinColor}).select().single();
    if (error){btn.disabled = false; return toast(T('saveFail')(error.message))}
    profiles[myId] = data; bump(); toast(T('welcome')(name)); render();
  }
  else if (f.id === 'proff'){
    const name = $('pf-name').value.trim().slice(0, 24); if (!name) return; btn.disabled = true;
    if (DEMO){Object.assign(profiles[myId], {name, color:joinColor}); demoSave(); closeModal(); return}
    const {data, error} = await sb.from('profiles').update({name, color:joinColor}).eq('id', myId).select().single();
    if (error){btn.disabled = false; return toast(T('saveFail')(error.message))}
    profiles[myId] = data; closeModal();
  }
  else if (f.id === 'payf'){
    const amount = +$('p-amt').value, trx = $('p-trx').value.trim(); if (!(amount > 0) || trx.length < 3) return; btn.disabled = true;
    if (DEMO){payments.push({id:Date.now(), user_id:myId, amount, trx, confirmed:false, created_at:new Date().toISOString()}); bump(); toast(T('paySent')); render(); return}
    const {data, error} = await sb.from('payments').insert({user_id:myId, amount, trx}).select().single();
    if (error){btn.disabled = false; return toast(T('saveFail')(error.message))}
    if (!payments.some(p => p.id === data.id)) payments.push(data); bump(); toast(T('paySent')); render();
  }
  else if (f.id === 'postf'){
    const title = $('po-t').value.trim(), body = $('po-b').value.trim(), link = safeUrl($('po-l').value); if (!title) return; btn.disabled = true;
    const c = norm(cfg); c.posts = [{id:uid36(), title, body, link, by:myId, at:new Date().toISOString()}, ...c.posts];
    if (await saveSettings(c)){lastTab = ''; render()} else btn.disabled = false;
  }
  else if (f.classList.contains('titlef')){
    const pid = f.dataset.id, title = $('ti-' + pid).value.trim().slice(0, 30) || null; btn.disabled = true;
    if (DEMO){profiles[pid].title = title; lastTab = ''; render(); return}
    const {error} = await sb.from('profiles').update({title}).eq('id', pid);
    btn.disabled = false; if (error) toast(T('saveFail')(error.message)); else {profiles[pid].title = title; toast('✓')}
  }
});
document.addEventListener('keydown', e => {if (e.key === 'Escape' && $('modal').innerHTML) closeModal()});

/* ---------- ticker: timers each second, statuses each minute ---------- */
let lastMin = -1;
setInterval(() => {
  document.querySelectorAll('[data-timer]').forEach(el => {const e2 = (Date.now() - +el.dataset.timer)/1e3, need = +el.dataset.need; el.textContent = mmss(Math.max(0, need - e2)); if (e2 >= need && !el.dataset.fin){el.dataset.fin = 1; chime(); render()}});
  const m = Math.floor(Date.now()/6e4);
  if (m !== lastMin){lastMin = m; bump(); if (cfg && tab !== 'admin' && !$('modal').innerHTML && !document.activeElement?.closest?.('form')) render()}
}, 1000);
let hiddenAt = 0;
addEventListener('visibilitychange', () => {if (document.hidden){hiddenAt = Date.now(); return} if (!DEMO && loaded && hiddenAt && Date.now() - hiddenAt > 120000) refresh()});

/* ---------- demo data ---------- */
function startDemo(){
  const n = nowDk(), y = addD(n.ymd, -1); let saved = {};
  try {saved = JSON.parse(store.get('lvup:demo') || '{}') || {}} catch {}
  cfg = norm(saved.cfg || buildDefault());
  if (!saved.cfg){cfg.bkash = '01XXXXXXXXX'; cfg.posts = [{id:'p1', title:'Welcome to Level Up', body:'Same level, same day, same rules for everyone.\nPost your proof in the WhatsApp group.', link:'', by:'s1', at:new Date().toISOString()}]}
  session = saved.signed ? {demo:true} : null; myId = 'me';
  const made = new Date(Date.parse(cfg.start + 'T00:00:00Z') - 864e5).toISOString();
  profiles = {s1:{id:'s1', name:'Ahanaf (sample)', color:'sap', is_admin:false, title:'Early bird', created_at:made},
    s2:{id:'s2', name:'Tanvir (sample)', color:'coral', is_admin:false, title:null, created_at:made},
    s3:{id:'s3', name:'Rafi (sample)', color:'jade', is_admin:false, title:null, created_at:made}};
  if (saved.me) profiles.me = saved.me;
  for (const D in saved.mine || {}) for (const id in saved.mine[D]) addCheck({user_id:'me', day:D, task_id:id, done_at:saved.mine[D][id]});
  const base = Date.now() - n.min*6e4, put = (u, ids, D, off) => ids.forEach((id, i) => {const ts = new Date(base - diffD(n.ymd, D)*864e5 + (off + i*25)*6e4).toISOString(); addCheck({user_id:u, day:D, task_id:id, done_at:ts}); feed.push({user_id:u, day:D, task_id:id, done_at:ts})});
  const ids = DAILY.map(t => t.id);
  if (cfg.start <= y){put('s1', ids, y, 310); put('s2', ['wake', 'fajr', 'run', 'dinner', 'isha'], y, 330); put('s3', ids.slice(0, 7), y, 315)}
  if (cfg.start <= n.ymd){put('s1', ['wake', 'fajr', 'run'], n.ymd, 312); put('s3', ['wake', 'fajr'], n.ymd, 318)}
  feed.sort((a, b) => b.done_at.localeCompare(a.done_at));
  payments = [{id:1, user_id:'s2', amount:16.67, trx:'9AB12CD34E', confirmed:false, created_at:new Date().toISOString()}];
  loaded = true; bump(); render();
  // a sample player finishes a task after a few seconds, to show the bell, sound and pop-up
  setTimeout(() => {if (!session || n.ymd < cfg.start) return; const r = {user_id:'s2', day:n.ymd, task_id:'fajr', done_at:new Date().toISOString()};
    if (addCheck(r)){feed.unshift(r); notify(r); bump(); render()}}, 6000);
}

/* ---------- boot ---------- */
async function boot(){
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  render();
  if (DEMO) return startDemo();
  sb.auth.onAuthStateChange((ev, s) => {
    if (ev === 'PASSWORD_RECOVERY') recovering = true;
    const had = myId; session = s; myId = s?.user?.id || null; authErr = '';
    if (s && !recovering && $('authf')) $('modal').innerHTML = '';
    if (had !== myId){bump(); render()}
    if (recovering) authModal();
  });
  const {data} = await sb.auth.getSession(); session = data.session; myId = session?.user?.id || null;
  await loadAll(); live();
}
boot();
})();
