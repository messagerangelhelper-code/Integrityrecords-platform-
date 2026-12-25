/* CashCow chat receptionist: a free, scripted helper for cashcowai.online.
   It answers common questions about the apps, Fit-Rend-Base, prices, All Access and hiring,
   and sends leads to your Gmail through the CashCow server (/api/leads).
   Add it to a page with:  <script src="receptionist.js" defer></script>

   Facebook ads: to count chat leads in Meta Ads Manager, paste your Meta Pixel ID
   below (Events Manager > Data sources > your pixel). Leave it empty to keep it off. */
(function () {
  "use strict";
  var META_PIXEL_ID = ""; // e.g. "123456789012345"
  var API = "https://cashcow-reviews-api.onrender.com/api/leads";

  if (window.__cashcowReceptionist) return;
  window.__cashcowReceptionist = true;

  // ---- What the receptionist knows ----
  var APPS = {
    scamshield: { name: "ScamShield", page: "scamshield.html", line: "checks messages, links, phone numbers and photos for scams, and helps you report them. With Email Guard, you can forward any email and get a scam check back in about a minute." },
    scamguard: { name: "ScamGuard Global", page: "scamguard.html", line: "is the same scam protection as ScamShield, in a bold red, white and blue look." },
    billpilot: { name: "MyBillPilot", page: "mybillpilot.html", line: "keeps every bill in one place, reminds you when it's due, and checks for fake bills. Premium from $4.99/month." },
    healthscan: { name: "My Health Check Scan", page: "myhealthcheckscan.html", line: "scans a food barcode and flags banned ingredients and allergens, with healthier options. Premium from $2.99/month." },
    remedies: { name: "My Home Kitchen Remedies", page: "myhomekitchenremedies.html", line: "has simple remedies from your kitchen, each with an honest evidence rating and safety checks. Premium from $1.99/month." },
    letters: { name: "My Letter Helper", page: "myletterhelper.html", line: "writes ready-to-send letters for billing disputes, refunds, cancellations, debt collectors and landlords. Premium from $1.99/month." },
    recalls: { name: "My Recall Check", page: "myrecallcheck.html", line: "checks your car, truck or motorcycle for safety recalls using official NHTSA data. Premium from $1.99/month." },
    caregiver: { name: "My Caregiver Circle", page: "mycaregivercircle.html", line: "gives the family caring for a loved one one shared plan: appointments and who's taking them, the medicine list, shared to-dos and an emergency care card. Premium from $2.99/month." },
    fixit: { name: "My Fix-It Helper", page: "myfixithelper.html", line: "walks you through simple home and car fixes step by step, safety first, with the parts list and store links. Premium from $1.99/month." },
    shopping: { name: "My Shopping Helper", page: "myshoppinghelper.html", line: "lets you type what you need once and check Amazon, Walmart, Target, H-E-B, Kroger, Wayfair, dollar stores and more, with one list for every store. Premium from $1.99/month." },
  };

  var FIND = [
    ["A suspicious message or call", "scamshield"],
    ["Keeping up with bills", "billpilot"],
    ["What's in my food", "healthscan"],
    ["Feeling under the weather", "remedies"],
    ["Writing a letter to a company", "letters"],
    ["Recalls on my car", "recalls"],
    ["Caring for a parent or loved one", "caregiver"],
    ["Fixing something at home", "fixit"],
    ["Shopping at different stores", "shopping"],
    ["Putting my own app online", "fitrendbase"],
  ];

  // ---- Fit-Rend-Base (fitrendbase.com) ----
  // Facts come from the Fit-Rend-Base site itself. If its plans or prices change, update them here too.
  var FRB = "https://fitrendbase.com";
  var FRB_FACTS = {
    about: "Fit-Rend-Base is hosting with a database included, made by CashCow. Your code, deploys and database are in one place, like GitHub, Render and Supabase together. It's built for people who make apps, including apps built with AI.",
    rooms: "It works in three rooms:\n\n• Fit stores your code. Upload your files, every change is saved, and you can go back or download a zip.\n• Rend puts it online. Deploy with one tap and get a share link and QR code, with rollback if needed.\n• Base keeps your data. Each project gets its own Postgres database with a ready REST API.\n\nEvery room has its own clearance level, and sign-in uses 2 steps.",
    plans: "Fit-Rend-Base plans:\n\n• Free: $0, no card. 1 code space (25 MB), 1 database (30 MB), 1 how-to guide.\n• Starter: $19/month. 1 app online, 1 person, 3 how-to guides.\n• Pro: $49/month. Up to 5 apps, 5 people, contacts and email campaigns, 25 how-to guides.\n• Business: $99/month. Unlimited apps, 20 people, LeadReplyRadar, unlimited how-to guides, priority help.\n• Own Server License: $299 one time. Run it on your own AWS server, with no monthly fee.\n\nPaid plans use secure Stripe checkout and you can cancel any time.",
    free: "The Free plan needs no card: 1 code space (25 MB), 1 database (30 MB) and 1 how-to guide. Sign up with your email on the Fit-Rend-Base plans page. When your app is ready, upgrade by paying with the same email.",
    data: "Your code, sites and databases are kept on Fit-Rend-Base's server at Amazon Web Services (AWS) in the United States. Only you and the people you invite can see them. Everything goes over https, every database and code file is backed up daily (the last 7 days are kept), and you can download your code as a zip any time. Stripe handles payments, so card numbers are never seen.",
    cancel: "You can cancel a paid plan any time. It keeps working until the end of the month you already paid for, and you won't be charged again. Partial months aren't refunded, but a double charge or a charge after you cancelled is refunded in full if you email within 30 days.",
    affiliates: "Fit-Rend-Base has an affiliate program: share it with people who build apps and earn a commission when they buy a plan.",
  };

  function frb(topic) {
    var more = [
      ["Plans & prices", function () { frb("plans"); }],
      ["The free plan", function () { frb("free"); }],
      ["How it works", function () { frb("rooms"); }],
      ["Where my data is kept", function () { frb("data"); }],
      ["Cancelling & refunds", function () { frb("cancel"); }],
      ["Affiliate program", function () { frb("affiliates"); }],
      ["Something else", start],
    ];
    var t = topic || "about";
    var parts = [FRB_FACTS[t] + "\n\n"];
    if (t === "plans" || t === "free") parts.push(link("See the plans and start free", FRB + "/#plans", true));
    else if (t === "affiliates") parts.push(link("Fit-Rend-Base affiliate program", FRB + "/affiliates", true));
    else if (t === "cancel") parts.push(link("Fit-Rend-Base refund policy", FRB + "/refunds", true));
    else if (t === "data") parts.push(link("Fit-Rend-Base privacy policy", FRB + "/privacy", true));
    else parts.push(link("Open Fit-Rend-Base", FRB, true));
    bot(parts);
    choices(more.filter(function (c) { return c[0] !== { plans: "Plans & prices", free: "The free plan", rooms: "How it works", data: "Where my data is kept", cancel: "Cancelling & refunds", affiliates: "Affiliate program" }[t]; }));
  }

  var HELP = {
    signin: "Every CashCow app uses the same free CashCow account. On the app's sign-in card, tap \"Forgot your password?\" and we'll email you a link. Check your spam folder if it doesn't arrive in a few minutes.",
    premium: "Premium bought while signed in follows your CashCow account. Open the app, sign in with the same email you used to pay, and Premium turns on within a few seconds. Bought without signing in? It's saved on that phone and moves to your account the first time you sign in there.",
    billing: "We can help with cancelling or any billing question. Leave your details and the email you paid with, and we'll take care of it.",
    broken: "Sorry about that! Tell us which app, what you tapped, and what happened, and we'll look into it.",
  };

  // Words that route free typing to the right answer.
  var ROUTES = [
    [/\b(suicid\w*|kill (my ?self|myself)|self[- ]?harm|want to die)\b/i, "crisis"],
    [/\b(chest pain|can'?t breathe|overdos\w*|emergency|heart attack|stroke)\b/i, "emergency"],
    [/fit[- ]?rend[- ]?base|fitrendbase/i, "frb"],
    [/\b(host(ing)?|deploy\w*|vibe[- ]?cod\w*|put (my|an?) (app|site|website|code) online|database|postgres|supabase|render\.com|github)\b/i, "frb"],
    [/\b(scam\w*|fraud\w*|phish\w*|hack\w*|suspicious|weird (text|call|email|message)|gift cards?|wire (money|transfer)|is (this|it) (real|legit))\b|asking (me )?for (money|my)|\b(text|email|call|message|link|site|website)\b[^.?!]{0,25}\b(real|legit|fake)\b/i, "app:scamshield"],
    [/\b(caregiv\w*|caring for|care ?circle|aging parents?|elderly|my (mom|dad|mother|father|grandma|grandpa|parents?)|medicine list|medication list|doctor appointments?)\b/i, "app:caregiver"],
    [/\b(bill|bills|due date|payments?)\b/i, "app:billpilot"],
    [/\b(food|ingredient\w*|barcode|allerg\w*|label)\b/i, "app:healthscan"],
    [/\b(remed\w*|sick|cold|cough|sore throat|natural)\b/i, "app:remedies"],
    [/\b(letter|dispute|refund|debt collector|landlord|complain\w*)\b/i, "app:letters"],
    [/\b(recall\w*|vin)\b/i, "app:recalls"],
    [/\b(fix(ing)? (it|my|a|the|something)|repair\w*|broken (toilet|door|faucet|sink|outlet|dryer)|leak\w*|clog\w*|toilet|faucet|drywall|gutters?|smoke alarm|dead battery|jump ?start|wipers?|handyman|diy|home security|security system|break[- ]?ins?|burglar\w*)\b/i, "app:fixit"],
    [/\b(car|truck|vehicle)\b/i, "app:recalls"],
    [/\b(shopping|grocer\w*|groceries|cheapest|compare stores|amazon|walmart|target|costco|kroger|h-?e-?b|aldi|wayfair|ikea|dollar (tree|general|store)|furniture)\b/i, "app:shopping"],
    [/\b(price|prices|pricing|cost|how much|premium|subscription)\b/i, "prices"],
    [/\b(all access|bundle|every app|membership)\b/i, "allaccess"],
    [/\b(build|hire|custom|develop\w*|my business|rebrand|white ?label|buy (an |the )?app)\b/i, "build"],
    [/\b(password|sign ?in|log ?in|account)\b/i, "help:signin"],
    [/\b(cancel|charged|refund my|billing)\b/i, "help:billing"],
    [/\b(broken|bug|error|not working|doesn'?t work|crash\w*)\b/i, "help:broken"],
    [/\b(community|forum|channel)\b/i, "community"],
    [/\b(hi|hello|hey|good (morning|afternoon|evening))\b/i, "start"],
  ];

  // ---- Styles ----
  var css = "" +
    ".ccr-btn{position:fixed;right:16px;bottom:16px;z-index:9998;display:flex;align-items:center;gap:8px;background:#1a1a1a;color:#fff;border:2px solid #D4A94D;border-radius:999px;padding:12px 18px;font:600 16px/1.2 -apple-system,'Segoe UI',Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}" +
    ".ccr-btn:hover{background:#2a2a2a}.ccr-btn[hidden],.ccr-panel[hidden]{display:none}" +
    ".ccr-panel{position:fixed;right:16px;bottom:16px;z-index:9999;width:min(380px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));display:flex;flex-direction:column;background:#f5f4f0;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.3);overflow:hidden;font:15px/1.5 -apple-system,'Segoe UI',Arial,sans-serif;color:#1f2937}" +
    ".ccr-head{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#1a1a1a;color:#fff;padding:12px 14px}" +
    ".ccr-head strong{font-size:16px}.ccr-head strong span{color:#D4A94D}.ccr-head small{display:block;color:#ccc;font-size:12px}" +
    ".ccr-x{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}" +
    ".ccr-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}" +
    ".ccr-msg{max-width:88%;padding:10px 12px;border-radius:14px;white-space:pre-line;overflow-wrap:anywhere}" +
    ".ccr-bot{background:#fff;border:1px solid #e5e2da;align-self:flex-start;border-bottom-left-radius:4px}" +
    ".ccr-me{background:#3C3489;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}" +
    ".ccr-msg a{color:#3C3489;font-weight:600}.ccr-me a{color:#fff}" +
    ".ccr-alert{background:#fdecea;border-color:#b3261e}" +
    ".ccr-choices{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}" +
    ".ccr-choice{background:#fff;border:2px solid #3C3489;color:#3C3489;border-radius:999px;padding:7px 12px;font:600 14px/1.2 -apple-system,'Segoe UI',Arial,sans-serif;cursor:pointer;text-align:left}" +
    ".ccr-choice:hover{background:#efedfb}" +
    ".ccr-form{display:flex;flex-direction:column;gap:6px;background:#fff;border:1px solid #e5e2da;border-radius:14px;padding:12px;align-self:stretch}" +
    ".ccr-form label{font-weight:600;font-size:13px}" +
    ".ccr-form input,.ccr-form textarea{font-family:inherit;font-size:15px;border:2px solid #ddd;border-radius:10px;padding:9px;width:100%;box-sizing:border-box}" +
    ".ccr-form input:focus,.ccr-form textarea:focus,.ccr-in input:focus{outline:3px solid #b9b3f0;border-color:#3C3489}" +
    ".ccr-send{background:#3C3489;color:#fff;border:0;border-radius:10px;padding:11px;font:700 15px/1 -apple-system,'Segoe UI',Arial,sans-serif;cursor:pointer;margin-top:4px}" +
    ".ccr-send:disabled{opacity:.6;cursor:default}" +
    ".ccr-note{font-size:12px;color:#666;margin:2px 0 0}" +
    ".ccr-news{display:flex;gap:6px;align-items:flex-start;font-size:13px;color:#333;margin:4px 0;font-weight:normal}" +
    ".ccr-news input{width:auto;margin:2px 0 0;flex:none}" +
    ".ccr-err{color:#b3261e;font-size:13px;margin:2px 0 0}" +
    ".ccr-in{display:flex;gap:6px;padding:10px;border-top:1px solid #e5e2da;background:#fff}" +
    ".ccr-in input{flex:1;min-width:0;font-family:inherit;font-size:15px;border:2px solid #ddd;border-radius:10px;padding:10px}" +
    ".ccr-in button{background:#1a1a1a;color:#fff;border:0;border-radius:10px;padding:0 14px;font:700 15px/1 -apple-system,'Segoe UI',Arial,sans-serif;cursor:pointer}" +
    /* keep the site's own form styles out of the chat */
    ".ccr-panel form{max-width:none;margin:0}.ccr-panel form label{margin:6px 0 0;display:block}" +
    ".ccr-panel form textarea{min-height:0}.ccr-panel form .ccr-send{margin-top:8px;width:100%}" +
    ".ccr-in input{flex:1 1 auto;width:auto;margin:0}.ccr-panel .ccr-in button{flex:0 0 auto;width:auto;margin:0}";

  // ---- Small DOM helpers (all text goes in as text, never HTML) ----
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function link(text, href, external) {
    var a = el("a", null, text);
    a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }

  var panel, log, input, opened = false;

  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function bot(parts, alert) {
    var m = el("div", "ccr-msg ccr-bot" + (alert ? " ccr-alert" : ""));
    (Array.isArray(parts) ? parts : [parts]).forEach(function (p) {
      m.appendChild(typeof p === "string" ? document.createTextNode(p) : p);
    });
    log.appendChild(m);
    scrollDown();
    return m;
  }
  function me(text) { log.appendChild(el("div", "ccr-msg ccr-me", text)); scrollDown(); }

  function choices(list) {
    var box = el("div", "ccr-choices");
    list.forEach(function (c) {
      var b = el("button", "ccr-choice", c[0]);
      b.type = "button";
      b.addEventListener("click", function () {
        box.remove();
        me(c[0]);
        c[1]();
      });
      box.appendChild(b);
    });
    log.appendChild(box);
    scrollDown();
  }

  function moreHelp() {
    choices([
      ["Something else", start],
      ["Leave a message", function () { leadForm("Message", "") }],
    ]);
  }

  // ---- Conversations ----
  function start() {
    bot("Hi! I'm the CashCow assistant. CashCow makes simple apps for everyday problems. What can I help you with?");
    choices([
      ["Find the right app", findApp],
      ["Fit-Rend-Base hosting", function () { frb(); }],
      ["Prices & Premium", prices],
      ["CashCow All Access", allAccess],
      ["Build an app for my business", build],
      ["Help with an app", help],
      ["Leave a message", function () { leadForm("Message", "") }],
    ]);
  }

  function findApp() {
    bot("Sure! What would you like help with?");
    choices(FIND.map(function (f) { return [f[0], function () { showApp(f[1]) }]; }).concat([
      ["Something else", function () {
        bot("Tell us what you need. We're always looking for the next everyday problem to solve.");
        leadForm("App idea", "");
      }],
    ]));
  }

  function showApp(id) {
    if (id === "fitrendbase") return frb();
    var a = APPS[id];
    bot([a.name + " " + a.line + " ", link("See " + a.name, a.page)]);
    moreHelp();
  }

  function prices() {
    bot("Most features in every CashCow app are free. Premium adds extras, bought inside each app:\n\n" +
      "• MyBillPilot from $4.99/month\n• My Health Check Scan from $2.99/month\n• My Home Kitchen Remedies from $1.99/month\n" +
      "• My Letter Helper from $1.99/month\n• My Recall Check from $1.99/month\n• My Caregiver Circle from $2.99/month\n• My Fix-It Helper from $1.99/month\n• My Shopping Helper from $1.99/month\n" +
      "• ScamShield Premium (includes unlimited Email Guard checks) $29/month\n" +
      "• Fit-Rend-Base hosting: free plan, or from $19/month\n\n" +
      "Yearly and one-time lifetime plans save more.");
    choices([["Tell me about All Access", allAccess], ["Fit-Rend-Base plans", function () { frb("plans"); }], ["Something else", start]]);
  }

  function allAccess() {
    bot("CashCow All Access is open: one membership for Premium in every CashCow app you sign in to, including ScamShield Premium with Email Guard, AnswerPro (an AI receptionist for your business) and every new app. $34.99 a month, $299 a year, or $499 once. Not included: Encompass, Integrity Records, Fit-Rend-Base, LeadReplyRadar for Realtors and Face clock (each sold separately).");
    choices([
      ["Join All Access", function () { location.href = "cart.html?plan=lease"; }],
      ["Something else", start],
    ]);
  }

  // Business leads answer four quick questions first, so the team knows who to call back first.
  function build() {
    var screen = {};
    bot("CashCow builds custom apps, and most of our apps can be rebranded for your business with your name, colors and features. You can also buy an app outright. A few quick questions so we can help you faster. What are you looking for?");
    choices([
      ["Rebrand one of your apps for my business", function () { screen.need = "rebrand"; askWho(); }],
      ["A new custom app", function () { screen.need = "custom"; askWho(); }],
      ["Buy an app outright", function () { screen.need = "buy"; askWho(); }],
      ["Just looking around", function () {
        screen.need = "curious";
        bot(["No problem! You can see every app we've built on the ", link("Apps page", "index.html#products"), ". Want us to keep you posted when we launch something new?"]);
        choices([
          ["Yes, keep me posted", function () { leadForm("Hire me", "Just looking around. Keep me posted on new apps.", "chat", false, { screen: screen }); }],
          ["Something else", start],
        ]);
      }],
    ]);
    function askWho() {
      bot("Is this for a business?");
      choices([
        ["Yes, I own or run it", function () { screen.who = "owner"; askBudget(); }],
        ["Yes, I work there", function () { screen.who = "staff"; askBudget(); }],
        ["No, it's a personal project", function () { screen.who = "personal"; askBudget(); }],
      ]);
    }
    function askBudget() {
      bot("About what budget do you have in mind?");
      choices([
        ["Under $500", function () { screen.budget = "u500"; askWhen(); }],
        ["$500 to $2,000", function () { screen.budget = "500"; askWhen(); }],
        ["$2,000 to $10,000", function () { screen.budget = "2k"; askWhen(); }],
        ["$10,000 or more", function () { screen.budget = "10k"; askWhen(); }],
        ["Not sure yet", function () { screen.budget = "unsure"; askWhen(); }],
      ]);
    }
    function askWhen() {
      bot("When would you like to get started?");
      choices([
        ["Within a month", function () { screen.when = "now"; finish(); }],
        ["In 1 to 3 months", function () { screen.when = "soon"; finish(); }],
        ["Just exploring for now", function () { screen.when = "later"; finish(); }],
      ]);
    }
    function finish() {
      bot("Thanks! Last step: how can we reach you, and what do you have in mind? The more detail, the better our first reply.");
      leadForm("Hire me", "", "chat", false, { screen: screen, company: true });
    }
  }

  function help() {
    bot("Sorry you're having trouble. What's going on?");
    choices([
      ["I can't sign in", function () { bot(HELP.signin); moreHelp(); }],
      ["My Premium isn't showing", function () { bot(HELP.premium); moreHelp(); }],
      ["Cancel or a billing question", function () { bot(HELP.billing); leadForm("Billing", ""); }],
      ["Something's not working", function () { bot(HELP.broken); leadForm("Help with an app", ""); }],
    ]);
  }

  function community() {
    bot(["Join the free CashCow Community to swap tips with other members: ", link("Open the community", "community.html")]);
    moreHelp();
  }

  // ---- Lead form ----
  function leadForm(topic, preset, source, short, extra) {
    extra = extra || {};
    var opened = Date.now();
    var f = el("form", "ccr-form");
    f.noValidate = true;
    var fields = [
      ["name", "Your name", "text", "name"],
      ["email", "Your email", "email", "email"],
    ];
    if (!short) fields.push(["phone", "Phone (optional)", "tel", "tel"]);
    if (extra.company) fields.push(["company", "Business name or website (optional)", "text", "organization"]);
    fields.forEach(function (d) {
      var id = "ccr-" + d[0] + "-" + Date.now();
      var l = el("label", null, d[1]);
      l.htmlFor = id;
      var i = el("input");
      i.id = id; i.name = d[0]; i.type = d[2]; i.autocomplete = d[3]; i.maxLength = d[0] === "email" ? 120 : 80;
      f.appendChild(l); f.appendChild(i);
    });
    var msgId = "ccr-msg-" + Date.now();
    if (!short) {
      var ml = el("label", null, "How can we help?");
      ml.htmlFor = msgId;
      var t = el("textarea");
      t.id = msgId; t.name = "message"; t.rows = 3; t.maxLength = 1500; t.value = preset || "";
      f.appendChild(ml); f.appendChild(t);
    }
    // Hidden from people; spam bots fill it in, and the server ignores those messages.
    var hp = el("input");
    hp.name = "hp"; hp.type = "text"; hp.tabIndex = -1; hp.autocomplete = "off";
    hp.setAttribute("aria-hidden", "true");
    hp.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
    f.appendChild(hp);
    // Not ticked by default: people choose to get campaign emails (confirm link sent first).
    var newsId = "ccr-news-" + Date.now();
    var newsRow = el("label", "ccr-news");
    newsRow.htmlFor = newsId;
    var news = el("input");
    news.type = "checkbox"; news.id = newsId; news.name = "news";
    newsRow.appendChild(news);
    newsRow.appendChild(document.createTextNode(" Send me CashCow news and app updates (unsubscribe any time)"));
    f.appendChild(newsRow);
    var send = el("button", "ccr-send", short ? "Notify me" : "Send");
    send.type = "submit";
    var err = el("p", "ccr-err");
    err.setAttribute("role", "alert");
    f.appendChild(send);
    f.appendChild(err);
    f.appendChild(el("p", "ccr-note", "Sent by email to the CashCow team. We only use it to reply to you."));

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      err.textContent = "";
      var name = f.elements.name.value.trim();
      var email = f.elements.email.value.trim();
      var phone = f.elements.phone ? f.elements.phone.value.trim() : "";
      var message = f.elements.message ? f.elements.message.value.trim() : preset;
      if (!name) { err.textContent = "Please add your name."; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "Please add a valid email so we can reply."; return; }
      if (!message) { err.textContent = "Please tell us how we can help."; return; }
      var company = f.elements.company ? f.elements.company.value.trim() : "";
      if (/[<>]/.test(company)) { err.textContent = "Please remove the < and > characters."; return; }
      if (/[<>]/.test(name + message + phone)) { err.textContent = "Please remove the < and > characters."; return; }
      var wantsNews = f.elements.news.checked;
      send.disabled = true;
      send.textContent = "Sending…";
      fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, email: email, phone: phone, message: message, source: source || "chat", topic: topic,
          company: company, screen: extra.screen || {}, news: f.elements.news.checked, hp: f.elements.hp.value, elapsed: Date.now() - opened }),
      })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, d: d }; }); })
        .then(function (r) {
          if (!r.ok || r.d.success === false) throw new Error();
          f.remove();
          bot(short
            ? "Thanks, " + name + "! You're on the list. We'll email you with CashCow news."
            : "Thanks, " + name + "! We got your message and will get back to you, usually within one business day.");
          if (wantsNews) bot("Check your email and tap the link to confirm CashCow news.");
          if (window.fbq) window.fbq("track", "Lead", { content_name: topic });
          moreHelp();
        })
        .catch(function () {
          send.disabled = false;
          send.textContent = short ? "Notify me" : "Send";
          err.textContent = "Couldn't send that right now. Please try again in a minute.";
        });
    });
    log.appendChild(f);
    scrollDown();
    var first = f.querySelector("input");
    if (first) first.focus();
  }

  // ---- Free typing ----
  function answer(text) {
    var route = "";
    for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i][0].test(text)) { route = ROUTES[i][1]; break; }
    if (route === "crisis") {
      bot(["You don't have to go through this alone. Please call or text ", link("988", "tel:988"), " to reach the Suicide & Crisis Lifeline, free and open 24 hours. If you're in danger right now, call ", link("911", "tel:911"), "."], true);
      return;
    }
    if (route === "emergency") {
      bot(["This sounds like an emergency. Please call ", link("911", "tel:911"), " now."], true);
      return;
    }
    if (route === "frb") {
      if (/\b(price|prices|pricing|cost|how much|plans?|starter|pro|business|license)\b/i.test(text)) return frb("plans");
      if (/\bfree\b/i.test(text)) return frb("free");
      if (/\b(cancel\w*|refund\w*)\b/i.test(text)) return frb("cancel");
      if (/\b(data|privacy|private|secure|safe|backup\w*|where)\b/i.test(text)) return frb("data");
      if (/\b(affiliate\w*|commission|refer\w*|earn)\b/i.test(text)) return frb("affiliates");
      if (/\b(how|rooms?|works?|working)\b/i.test(text)) return frb("rooms");
      return frb();
    }
    if (route.indexOf("app:") === 0) return showApp(route.slice(4));
    if (route.indexOf("help:") === 0) {
      var k = route.slice(5);
      bot(HELP[k]);
      if (k === "billing" || k === "broken") return leadForm(k === "billing" ? "Billing" : "Help with an app", text);
      return moreHelp();
    }
    var go = { prices: prices, allaccess: allAccess, build: build, community: community, start: start }[route];
    if (go) return go();
    bot("I'm not sure about that one, but the CashCow team can help. Leave your details and we'll get back to you.");
    leadForm("Question", text);
  }

  // ---- Open / close ----
  function open() {
    if (!panel) build_panel();
    panel.hidden = false;
    btn.hidden = true;
    if (!opened) { opened = true; start(); }
    input.focus();
  }
  function close() { panel.hidden = true; btn.hidden = false; btn.focus(); }

  function build_panel() {
    panel = el("div", "ccr-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "CashCow assistant");
    var head = el("div", "ccr-head");
    var title = el("div");
    var strong = el("strong", null, "Cash");
    strong.appendChild(el("span", null, "Cow"));
    strong.appendChild(document.createTextNode(" assistant"));
    title.appendChild(strong);
    title.appendChild(el("small", null, "Answers about our apps · or call (945) 777-5177"));
    var x = el("button", "ccr-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Close chat");
    x.addEventListener("click", close);
    head.appendChild(title);
    head.appendChild(x);
    log = el("div", "ccr-log");
    log.setAttribute("aria-live", "polite");
    var form = el("form", "ccr-in");
    input = el("input");
    input.type = "text";
    input.placeholder = "Type a question…";
    input.maxLength = 300;
    input.setAttribute("aria-label", "Type a question");
    var go = el("button", null, "Send");
    go.type = "submit";
    form.appendChild(input);
    form.appendChild(go);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = input.value.trim();
      if (!t) return;
      input.value = "";
      me(t);
      answer(t);
    });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(form);
    document.body.appendChild(panel);
  }

  // ---- Meta Pixel (only when an ID is set above) ----
  function loadPixel(id) {
    /* Meta's standard pixel loader */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", id);
    window.fbq("track", "PageView");
  }

  // ---- Start ----
  var style = el("style");
  style.textContent = css;
  document.head.appendChild(style);
  var btn = el("button", "ccr-btn");
  btn.type = "button";
  btn.setAttribute("aria-label", "Chat with the CashCow assistant");
  btn.appendChild(el("span", null, "💬"));
  btn.appendChild(el("span", null, "Questions? Chat with us"));
  btn.addEventListener("click", open);
  document.body.appendChild(btn);
  if (/^\d{6,20}$/.test(META_PIXEL_ID)) loadPixel(META_PIXEL_ID);
  addEmailSignup();
  addPhoneLine();
  addHeaderSearch();

  // ---- App search in the header, on every page ----
  // Type a few letters or a problem ("scam", "bills", "car") and jump straight to the app.
  function addHeaderSearch() {
    var nav = document.querySelector("nav");
    if (!nav || nav.querySelector(".cc-search")) return;
    var APPS = [
      ["ScamShield", "https://scamshield-app-x89o.onrender.com", "Check messages, links, phone numbers and emails for scams", "scam fraud text message link phone email safe fake"],
      ["ScamGuard Global", "https://scamguard-global.onrender.com", "Scam checks with a bold red, white and blue design", "scam fraud stranger safe"],
      ["MyBillPilot", "https://mybillpilot.onrender.com", "All your bills in one place, with due-date reminders", "bills pay money due budget kids allowance"],
      ["My Health Check Scan", "https://my-health-check-scan.onrender.com", "Scan food barcodes for banned ingredients and allergens", "food barcode ingredients allergy health scan grocery"],
      ["My Home Kitchen Remedies", "https://my-home-kitchen-remedies.onrender.com", "Simple remedies from your kitchen, with safety checks", "remedy cough cold kitchen natural health tea"],
      ["My Letter Helper", "https://my-letter-helper.onrender.com", "Ready-to-send letters for disputes, refunds and landlords", "letter dispute refund cancel landlord debt collector write"],
      ["My Recall Check", "https://my-recall-check.onrender.com", "Free safety recall checks for your car", "car vehicle recall vin truck motorcycle safety"],
      ["My Caregiver Circle", "https://my-caregiver-circle.onrender.com", "A shared care plan, one-tap check-ins and refill reminders", "family care parent mom dad elderly medicine appointment check-in caregiver"],
      ["My Fix-It Helper", "https://my-fix-it-helper.onrender.com", "Step-by-step home and car repairs", "fix repair home house car toilet leak tools diy"],
      ["My Shopping Helper", "https://my-shopping-helper.onrender.com", "One search across Walmart, Amazon, Target, H-E-B and more", "shopping store price grocery walmart amazon list"],
      ["Fit-Rend-Base", "https://fitrendbase.com", "Hosting with a database included. Start free, no card", "host hosting deploy website app online code database postgres server vibe coded github render supabase fit rend base"],
      ["LeadReplyRadar", "https://leadreplyradar.onrender.com", "Rings when an important email lands, so you reply first (14-day free trial)", "email inbox lead reply leads sales alert gmail outlook urgent hot radar"],
      ["CashCow All Access", "cart.html", "Premium in every CashCow app: $34.99/month, $299/year or $499 once", "premium all access membership price subscription"],
      ["Encompass", "encompass.html", "Rideshare built on trust (in development)", "ride rideshare driver taxi"],
      ["Integrity Records", "integrity-records.html", "A workspace for artists (in development)", "music artist gospel records"],
    ];
    var css = document.createElement("style");
    css.textContent =
      ".cc-search{position:relative;flex:1 1 180px;max-width:280px;margin-left:auto}" +
      ".cc-search input{width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:inherit}" +
      ".cc-search input::placeholder{color:inherit;opacity:.75}" +
      ".cc-search input:focus{outline:2px solid #f2b705;background:#fff;color:#111}" +
      ".cc-results{position:absolute;right:0;left:0;top:calc(100% + 6px);min-width:260px;background:#fff;color:#111;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.25);list-style:none;margin:0;padding:6px;z-index:9999;max-height:70vh;overflow:auto}" +
      ".cc-results a{display:block;padding:9px 10px;border-radius:8px;color:#111;text-decoration:none}" +
      ".cc-results a:hover,.cc-results a.on{background:#fff4d6}" +
      ".cc-results small{display:block;color:#555;font-size:13px}" +
      ".cc-results .none{padding:9px 10px;color:#555}" +
      "@media (max-width:640px){.cc-search{flex-basis:100%;max-width:none;margin:8px 0 0;order:9}}";
    document.head.appendChild(css);
    nav.style.flexWrap = "wrap";
    var box = document.createElement("div");
    box.className = "cc-search";
    box.setAttribute("role", "search");
    var input = document.createElement("input");
    input.type = "search";
    input.placeholder = "🔍 Find an app";
    input.setAttribute("aria-label", "Find an app");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("enterkeyhint", "go");
    var list = document.createElement("ul");
    list.className = "cc-results";
    list.hidden = true;
    box.appendChild(input);
    box.appendChild(list);
    nav.appendChild(box);
    var picked = 0, shown = [];
    function render() {
      var words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      list.innerHTML = "";
      if (!words.length) { list.hidden = true; return; }
      shown = APPS.filter(function (a) {
        var hay = (a[0] + " " + a[2] + " " + a[3]).toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      });
      picked = 0;
      if (!shown.length) {
        var li = document.createElement("li");
        li.className = "none";
        li.textContent = "No app for that yet. Tell us in the chat!";
        list.appendChild(li);
      }
      shown.forEach(function (a, i) {
        var li = document.createElement("li");
        var link = document.createElement("a");
        link.href = a[1];
        if (i === 0) link.className = "on";
        link.textContent = a[0];
        var sub = document.createElement("small");
        sub.textContent = a[2];
        link.appendChild(sub);
        li.appendChild(link);
        list.appendChild(li);
      });
      list.hidden = false;
    }
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      var links = list.querySelectorAll("a");
      if (e.key === "Enter" && links[picked]) { location.href = links[picked].getAttribute("href"); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!links.length) return;
        links[picked].classList.remove("on");
        picked = (picked + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length;
        links[picked].classList.add("on");
      } else if (e.key === "Escape") { input.value = ""; render(); }
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) list.hidden = true; });
    input.addEventListener("focus", render);
  }

  // ---- Phone number in every page footer ----
  function addPhoneLine() {
    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector(".cc-phone")) return;
    var line = document.createElement("div");
    line.className = "cc-phone";
    line.style.cssText = "margin-top:6px;font-size:14px;";
    var a = document.createElement("a");
    a.href = "tel:+19457775177";
    a.style.color = "inherit";
    a.textContent = "\ud83d\udcde Call or leave a message: (945) 777-5177";
    line.appendChild(a);
    footer.appendChild(line);
  }

  // ---- "Get CashCow tips by email" box, shown above the footer ----
  // Sign-ups get a confirmation email first (double opt-in), and each app page tags
  // people with that app so campaigns can go to the right people.
  function addEmailSignup() {
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (/^(cart|success|terms|hire)\.html$/.test(page)) return;
    var footer = document.querySelector("footer");
    if (!footer) return;
    var TAG = {
      "scamshield.html": "scamshield", "scamguard.html": "scamshield", "mybillpilot.html": "billpilot",
      "myhealthcheckscan.html": "healthscan", "myhomekitchenremedies.html": "remedies", "myletterhelper.html": "letters",
      "myrecallcheck.html": "recall", "mycaregivercircle.html": "caregiver", "myfixithelper.html": "fixit",
      "myshoppinghelper.html": "shopping", "community.html": "community",
    };
    var css2 = ".ccs{max-width:640px;margin:40px auto 24px;padding:22px 20px;background:#fff;border:1px solid #e5e2da;border-radius:16px;text-align:center;font-family:inherit;box-sizing:border-box}" +
      ".ccs h2{margin:0 0 6px;font-size:1.3rem;color:#1b1b1b}.ccs p{margin:0 0 12px;color:#555;line-height:1.5}" +
      ".ccs form{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0}" +
      ".ccs input[type=email],.ccs input[type=text]{flex:1 1 200px;min-width:0;font:inherit;font-size:16px;border:2px solid #ddd;border-radius:12px;padding:11px 12px;box-sizing:border-box;margin:0;width:auto;max-width:none;height:auto}" +
      ".ccs button{font:inherit;font-weight:700;background:#3C3489;color:#fff;border:0;border-radius:12px;padding:12px 20px;min-height:48px;cursor:pointer;margin:0;width:auto}" +
      ".ccs button:disabled{opacity:.6}.ccs .ccs-msg{flex:1 1 100%;margin:4px 0 0;font-weight:600}" +
      ".ccs .ccs-ok{color:#1d6b3a}.ccs .ccs-err{color:#b3261e}.ccs .ccs-fine{font-size:12px;color:#777;margin:10px 0 0}" +
      ".ccs .ccs-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}";
    var st = el("style"); st.textContent = css2; document.head.appendChild(st);
    var box = el("section", "ccs");
    box.setAttribute("aria-label", "Get CashCow tips by email");
    box.appendChild(el("h2", null, "📬 Get CashCow tips by email"));
    box.appendChild(el("p", null, "Practical tips for your home, money and safety, plus new apps as they launch. About twice a month."));
    var f = el("form");
    f.noValidate = true;
    var opened = Date.now();
    var name = el("input"); name.type = "text"; name.name = "name"; name.placeholder = "First name (optional)"; name.autocomplete = "given-name"; name.maxLength = 80;
    name.setAttribute("aria-label", "First name (optional)");
    var email = el("input"); email.type = "email"; email.name = "email"; email.placeholder = "Your email"; email.autocomplete = "email"; email.maxLength = 254; email.required = true;
    email.setAttribute("aria-label", "Your email");
    var hp = el("input"); hp.type = "text"; hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.className = "ccs-hp"; hp.setAttribute("aria-hidden", "true");
    var go = el("button", null, "Sign me up"); go.type = "submit";
    var msg = el("p", "ccs-msg"); msg.setAttribute("role", "status");
    f.appendChild(name); f.appendChild(email); f.appendChild(hp); f.appendChild(go); f.appendChild(msg);
    box.appendChild(f);
    box.appendChild(el("p", "ccs-fine", "We'll email you a link to confirm first. Unsubscribe anytime with one tap."));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.className = "ccs-msg";
      var addr = email.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) { msg.className = "ccs-msg ccs-err"; msg.textContent = "Please enter a valid email address."; return; }
      go.disabled = true; go.textContent = "Signing up…";
      fetch(API.replace("/api/leads", "/api/mail/subscribe"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: addr, name: name.value.trim().replace(/[<>]/g, ""), tags: TAG[page] ? [TAG[page]] : [],
          source: "site", hp: hp.value, elapsed: Date.now() - opened }),
      })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, d: d }; }); })
        .then(function (r) {
          if (!r.ok) throw new Error(typeof r.d.detail === "string" ? r.d.detail : "");
          f.replaceChildren(el("p", "ccs-msg ccs-ok", "Almost done! Check your email and tap the link to confirm."));
          if (window.fbq) window.fbq("track", "Lead", { content_name: "Email sign-up" });
        })
        .catch(function (err) {
          go.disabled = false; go.textContent = "Sign me up";
          msg.className = "ccs-msg ccs-err";
          msg.textContent = err.message || "Couldn't sign you up right now. Please try again in a minute.";
        });
    });
    footer.parentNode.insertBefore(box, footer);
  }
})();

// CashCow marketing report: anonymous visit counter on every page (skipped if the page already has it)
(function () {
  if (document.querySelector('script[src*="/api/mkt/t.js"]')) return;
  var s = document.createElement("script");
  s.src = "https://cashcow-reviews-api.onrender.com/api/mkt/t.js";
  s.defer = true;
  document.head.appendChild(s);
})();
