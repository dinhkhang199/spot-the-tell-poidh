"use strict";

/* =========================================================================
   Spot the Tell — AI & Scam Detection Challenge (poidh #1586)
   Zero dependencies. One file. Runs entirely in the browser.
   ========================================================================= */

(function () {
  /* -----------------------------------------------------------------------
     CASE DATA
     Each case has a rendered "device" (built by a template function),
     a verdict (is it a scam?), and a list of tells.
     `tells` are the tappable <span data-tell="id"> clues.
     `requiredTells` are the tell ids the player must find to be "clue-complete".
     For legitimate cases, the "tell" is a reassuring / verifying cue.
     ----------------------------------------------------------------------- */

  var CASES = [
    /* ------------------------------ TIER 1 ------------------------------ */
    {
      id: 1,
      tier: 1,
      tierName: "Tier 1 \u00b7 Everyday Inbox & SMS",
      title: "The \u201cRedelivery Fee\u201d Text",
      prompt: "A package text lands while you're making coffee. Is it a scam, or the real deal?",
      isScam: true,
      device: "sms",
      render: renderCase1,
      requiredTells: ["domain", "tiny-fee"],
      tellNotes: {
        "domain": "Compare the address with the carrier site you already use. This simulated address belongs to a different domain.",
        "tiny-fee": "An unexpected charge can be used to collect card details. Verify the tracking number in the carrier app.",
        "link": "You never requested a redelivery. Real carriers don't cold-text payment links for a parcel you didn't know was waiting.",
        "urgency": "'Final attempt today' is a pressure tactic to stop you thinking clearly."
      },
      verdict: "This is a SCAM.",
      takeaways: [
        "The link uses a lookalike domain: parcel-fee.example. Open the carrier app to check the tracking number yourself.",
        "A tiny \u201cunpaid fee\u201d is the hook to collect your card number.",
        "Real couriers don't cold-text you a payment link out of nowhere."
      ],
      safeAction: "Don't tap the link. If you truly expect a parcel, open the carrier's official app or website yourself and track it there."
    },
    {
      id: 2,
      tier: 1,
      tierName: "Tier 1 \u00b7 Everyday Inbox & SMS",
      title: "The Bank Security Notice",
      prompt: "Your bank warns of a new login. Breathe \u2014 not every alert is an attack. Read carefully.",
      isScam: false,
      device: "email",
      render: renderCase2,
      requiredTells: ["no-link", "call-official"],
      tellNotes: {
        "no-link": "This email contains no clickable link and asks for no password or code \u2014 a good sign it may be genuine.",
        "call-official": "It tells you to call the number on the back of your card, not a number in the message. That's how real banks want you to verify.",
        "no-code": "It explicitly says they will never ask for your one-time code or password."
      },
      verdict: "This looks LEGITIMATE.",
      takeaways: [
        "The safe next step here is to open the bank app yourself and check the sign-in history.",
        "It sends you to the phone number printed on your card \u2014 not a number inside the email.",
        "Tone, logos and sender names alone cannot authenticate an alert."
      ],
      safeAction: "If you're ever unsure, ignore every link and number in the message. Call the number on the back of your bank card and ask."
    },
    {
      id: 3,
      tier: 1,
      tierName: "Tier 1 \u00b7 Everyday Inbox & SMS",
      title: "The \u201cNew Number\u201d From Family",
      prompt: "A WhatsApp message claims to be your grandchild on a new phone. Do you recognise a tell?",
      isScam: true,
      device: "sms",
      render: renderCase3,
      requiredTells: ["money", "secrecy"],
      tellNotes: {
        "money": "The very first thing a \u201cnew number\u201d asks for is money. Real family catching up would talk first \u2014 the cash request reveals the goal.",
        "secrecy": "Being told not to tell anyone, especially not the parents, is a classic isolation tactic used to keep you from checking.",
        "new-number": "\u201cThis is my new number\u201d is the standard opener for this scam \u2014 it explains why the contact is unknown.",
        "urgent": "'I need it right now' rushes you past the obvious question: is this really them?"
      },
      verdict: "This is a SCAM.",
      takeaways: [
        "The message opens with a money request before any real conversation \u2014 the tell.",
        "It insists on secrecy: \u201cdon't tell Mum and Dad.\u201d Isolation is how scams survive.",
        "A \u201cnew number\u201d from \u201cfamily\u201d is the most common version of the grandparent scam."
      ],
      safeAction: "Hang up and call your grandchild on the saved number you already have. If you cannot reach them, pause the payment and check with another trusted relative."
    },

    /* ------------------------------ TIER 2 ------------------------------ */
    {
      id: 4,
      tier: 2,
      tierName: "Tier 2 \u00b7 AI Impersonation & Fake Stores",
      title: "The \u201cBoss\u201d Voicemail",
      prompt: "An urgent voicemail claims to be your boss asking for a wire. Listen to the tells.",
      isScam: true,
      device: "voicemail",
      render: renderCase4,
      requiredTells: ["callback", "secrecy"],
      tellNotes: {
        "callback": "The callback number doesn't match the office line you have saved \u2014 an AI voice-clone is paired with an attacker's phone.",
        "cadence": "Audio quality alone cannot establish who spoke. Check the instruction using a saved company number.",
        "secrecy": "\u201cDon't tell the finance team, just do it\u201d removes the people who would spot the fraud.",
        "urgency": "Extreme urgency is engineered so you wire first and ask questions never."
      },
      verdict: "This is a SCAM.",
      takeaways: [
        "The call-back number in the voicemail doesn't match the real office line you already know.",
        "Both natural voices and synthetic audio can sound convincing over the phone.",
        "Secrecy + urgency + money = fraud, no matter whose voice you hear."
      ],
      safeAction: "Hang up. Call your boss back on the saved company number \u2014 never the number they leave in the message."
    },
    {
      id: 5,
      tier: 2,
      tierName: "Tier 2 \u00b7 AI Impersonation & Fake Stores",
      title: "The 90%-Off Sponsored Store",
      prompt: "A sponsored ad offers 90% off a famous brand. Is it a real sale or a fake shop?",
      isScam: true,
      device: "store",
      render: renderCase5,
      requiredTells: ["domain", "offplatform", "new-domain"],
      tellNotes: {
        "domain": "The store address is a mash-up of the brand name with a random suffix \u2014 not the brand's real website.",
        "offplatform": "Checkout wants a bank transfer or gift cards, not a normal card checkout. That's a classic fake-store payment trap.",
        "new-domain": "A three-day trading history gives you little evidence about this seller. Look up the retailer independently.",
        "discount": "An impossible 90% clearance on a premium brand is bait, not a bargain."
      },
      verdict: "This is a SCAM.",
      takeaways: [
        "The web address is a brand-look-alike with a made-up suffix, not the real store.",
        "Payment is pushed off-platform to bank transfer or gift cards \u2014 hard to reverse. Contact the payment provider promptly if you paid.",
        "The domain was registered only days ago. Real stores don't sell like this from brand-new sites."
      ],
      safeAction: "Buy only from the brand's official website or a known retailer. If checkout asks for gift cards or a bank transfer, close the tab."
    },

    /* ------------------------------ TIER 3 ------------------------------ */
    {
      id: 6,
      tier: 3,
      tierName: "Tier 3 \u00b7 Modern Crypto/Tech & Support Traps",
      title: "The \u201cAirdrop Support\u201d Chat",
      prompt: "A \u201cverified\u201d support agent wants to help you claim an airdrop. Tap the tell.",
      isScam: true,
      device: "chat",
      render: renderCase6,
      requiredTells: ["seed", "wallet-approve"],
      tellNotes: {
        "seed": "Anyone who learns the recovery words can take control of the wallet. Support staff do not need them.",
        "wallet-approve": "A spending approval gives the named spender permission to move specified tokens. Reject an approval you did not expect.",
        "verify": "The green 'Verified' badge is on a chat profile \u2014 that does NOT mean the account is an official wallet team.",
        "urgency": "'Airdrop closes in 10 minutes' is FOMO pressure to skip caution."
      },
      verdict: "This is a SCAM.",
      takeaways: [
        "Real support never asks for your seed phrase or recovery words \u2014 ever.",
        "A \u201cwallet connect to claim\u201d approval can be a request to let someone transfer tokens. Check exactly what your wallet is asking you to sign.",
        "A green tick on a chat profile proves nothing; impostors buy or copy them."
      ],
      safeAction: "Never type your seed phrase anywhere. Claim via the project's official site you navigated to yourself, and reject any surprise approval request."
    },
    {
      id: 7,
      tier: 3,
      tierName: "Tier 3 \u00b7 Modern Crypto/Tech & Support Traps",
      title: "The Sign-In on Your Phone",
      prompt: "A two-factor push arrives. But did you just log in? Sometimes the calm answer is right.",
      isScam: false,
      device: "twofa",
      render: renderCase7,
      requiredTells: ["you-triggered", "location-match"],
      tellNotes: {
        "you-triggered": "You just opened the app and entered your password seconds ago \u2014 so this code belongs to your own login.",
        "location-match": "The device and location match you and your usual browser \u2014 consistent with your own sign-in.",
        "context": "The timing lines up with the login you just started, which is the reassuring cue."
      },
      verdict: "This looks LEGITIMATE.",
      takeaways: [
        "The prompt matches a login you started yourself, moments ago.",
        "Device and location match your normal activity.",
        "If you did NOT trigger it, never approve \u2014 deny it, then change your password."
      ],
      safeAction: "Approve only logins you started. If an unexpected push arrives, hit Deny, then reset your password from the official app."
    },
    {
      id: 8,
      tier: 3,
      tierName: "Tier 3 \u00b7 Modern Crypto/Tech & Support Traps",
      title: "The Deepfake \u201cDouble Your Money\u201d Stream",
      prompt: "A well-known CEO is live, giving away crypto. Spot the giveaway tell.",
      isScam: true,
      device: "stream",
      render: renderCase8,
      requiredTells: ["send-first", "too-good"],
      tellNotes: {
        "send-first": "\u201cSend 1 to get 2 back\u201d requires you to pay first. No real giveaway ever works that way.",
        "deepfake": "A familiar face on a screen does not authenticate a giveaway. Verify the offer separately.",
        "too-good": "A guarantee to double your money is impossible. That's the whole trick.",
        "offscript": "The \u201cCEO\u201d reads a rigid script and repeats the same promo \u2014 not how a human talks live."
      },
      verdict: "This is a SCAM.",
      takeaways: [
        "Every crypto \u201cgiveaway\u201d that asks you to send funds first is a scam, no exceptions.",
        "Even a real recording can be paired with a fake offer. Verify it through a separate source.",
        "\u201cSend 1 to get 2 back\u201d guarantees are mathematically impossible bait."
      ],
      safeAction: "Never send crypto expecting a return. Close the stream and verify any \u201clive event\u201d on the person's official, verified channels only."
    }
  ];

  /* -----------------------------------------------------------------------
     RENDERING HELPERS  (each returns an HTML string of the "device")
     Every tappable clue is <span class="tell" data-tell="id">...</span>.
     ----------------------------------------------------------------------- */

  function T(id, text) {
    return '<span class="tell" data-tell="' + id + '">' + text + "</span>";
  }

  function renderCase1() {
    return (
      '<div class="phone">' +
        '<div class="phone__notch"></div>' +
        '<div class="phone__header">' +
          '<div class="phone__avatar">US</div>' +
          '<div><div class="phone__from">+1 (202) 555-0137</div>' +
          '<div class="phone__sub">Unknown sender \u00b7 SMS</div></div>' +
        "</div>" +
        '<div class="phone__thread">' +
          '<div class="bubble">USPS: Your parcel is on hold. A ' + T("tiny-fee", "$1.99 redelivery fee") +
            " is unpaid. " + T("urgency", "Final attempt today") +
            '. Pay now: ' + T("domain", "parcel-fee.example/pay") +
            '<span class="bubble__time">9:14 AM</span></div>' +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">Tip: tap the words you think give it away.</p>'
    );
  }

  function renderCase2() {
    return (
      '<div class="email">' +
        '<div class="email__topbar"><span class="email__dots"><span></span><span></span><span></span></span> Mail \u00b7 Inbox</div>' +
        '<div class="email__head">' +
          '<div class="email__row"><span class="email__key">From:</span><span class="email__val">Security &lt;alerts@firstmeridian.example&gt;</span></div>' +
          '<div class="email__row"><span class="email__key">Subject:</span><span class="email__val email__subject">A new sign-in to your account</span></div>' +
        "</div>" +
        '<div class="email__body">' +
          "<p>Hi Alex,</p>" +
          "<p>" + T("no-link", "We noticed a new sign-in to your account at 08:02 from a device we don't recognise.") + "</p>" +
          "<p>" + T("no-code", "For your safety, we will never ask for your password or one-time code by email.") + "</p>" +
          "<p>" + T("call-official", "If this wasn't you, call the number on the back of your debit card. If it was you, no action is needed.") + "</p>" +
          "<p>Thank you,<br>First Meridian Bank Security</p>" +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">Not every alert is an attack. Tap the cues that reassure you.</p>'
    );
  }

  function renderCase3() {
    return (
      '<div class="phone">' +
        '<div class="phone__notch"></div>' +
        '<div class="phone__header">' +
          '<div class="phone__avatar">?</div>' +
          '<div><div class="phone__from">Unknown \u00b7 WhatsApp</div>' +
          '<div class="phone__sub">' + T("new-number", "New number") + "</div></div>" +
        "</div>" +
        '<div class="phone__thread">' +
          '<div class="bubble">Hi it\u2019s me, ' + T("new-number", "I got a new phone") +
            " so this is my new number </div>" +
          '<div class="bubble">' + T("urgency", "I\u2019m in a spot and need help right now") + ". Can you send " +
            T("money", "$450") + "? " + T("secrecy", "Please don\u2019t tell Mum and Dad yet") +
            '<span class="bubble__time">8:46 PM</span></div>' +
          '<div class="bubble bubble--out">Which one are you?<span class="bubble__time">8:47 PM</span></div>' +
          '<div class="bubble">' + T("new-number", "It\u2019s your grandson, remember?") + " I\u2019ll explain later, just send it.</div>" +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">Tap what feels wrong here.</p>'
    );
  }

  function renderCase4() {
    var bars = [12, 22, 30, 18, 40, 26, 34, 16, 44, 28, 20, 38, 24, 32, 14, 42, 26, 30, 18, 36];
    var wave = "";
    for (var i = 0; i < bars.length; i++) {
      var cls = "waveform__bar" + (i >= 7 && i <= 12 ? " is-tell" : "");
      wave += '<span class="' + cls + '" style="height:' + bars[i] + 'px"></span>';
    }
    return (
      '<div class="voicemail">' +
        '<div class="voicemail__from">' +
          '<div class="phone__avatar">\u260e</div>' +
          '<div><div class="voicemail__name">\u201cDaniel (CEO)\u201d</div>' +
          '<div class="voicemail__meta">Voicemail \u00b7 0:41 \u00b7 received 7:58 AM. Saved office line: 202-555-0102</div></div>' +
        "</div>" +
        '<div class="waveform">' + wave + "</div>" +
        '<div class="voicemail__transcript">' +
          "\u201cHi, it\u2019s Daniel. " + T("urgency", "I need this handled in the next twenty minutes") + ". " +
          T("secrecy", "Don\u2019t mention it to the finance team \u2014 just move the funds quietly") + ". " +
          T("cadence", "Transfer the payment to the new account. Send it today. Send it now.") + " " +
          "Call me back on " + T("callback", "202-555-0198") + " when it\u2019s done.\u201d" +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">Listen with your eyes: tap the phrases that feel off.</p>'
    );
  }

  function renderCase5() {
    return (
      '<div class="browser">' +
        '<div class="browser__bar">' +
          '<span class="browser__lock" aria-hidden="true">&#128274;</span>' +
          '<span class="browser__url">' + T("domain", "outlet-clearance.example") + "</span>" +
        "</div>" +
        '<div class="browser__page">' +
          '<p class="store__sponsor">Sponsored \u00b7 <span>' + T("discount", "Final 90% Clearance!") + "</span></p>" +          '<div class="store__banner">MEGA 90% OFF \u2014 TODAY ONLY</div>' +
          '<div class="store__row"><span>Premium sneakers</span><span class="store__price">$12 <span class="store__strike">$129</span></span></div>' +
          '<div class="store__row"><span>Brand hoodie</span><span class="store__price">$9 <span class="store__strike">$95</span></span></div>' +
          '<span class="store__badge">' + T("new-domain", "Store launched 3 days ago") + "</span>" +
          '<div class="store__pay">At checkout: ' +
            T("offplatform", "Pay by bank transfer or gift card only") +
            ". Card payments are \u201ccurrently unavailable\u201d.</div>" +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">A bargain this good deserves a closer look \u2014 tap the tell.</p>'
    );
  }

  function renderCase6() {
    return (
      '<div class="chat">' +
        '<div class="chat__head">' +
          '<div class="phone__avatar" style="background:#5b6675">\u25C8</div>' +
          '<div><div class="phone__from">CoinVault Support</div>' +
          '<div class="phone__sub">' + T("verify", '<span class="chat__verify is-fake">Verified</span>') + " \u00b7 online</div></div>" +
        "</div>" +
        '<div class="chat__body">' +
          '<div class="msg msg--in"><span class="msg__from">Support</span>Congrats! You\u2019re eligible for our airdrop. To claim, ' +
            T("seed", "please reply with your 12-word recovery phrase") + " so we can link your wallet.</div>" +
          '<div class="msg msg--out">Uh, is that safe?</div>' +
          '<div class="msg msg--in"><span class="msg__from">Support</span>Totally safe, we\u2019re verified  Then ' +
            T("wallet-approve", "approve the wallet-connect prompt to receive tokens") + ".</div>" +
          '<div class="msg msg--in"><span class="msg__from">Support</span>' +
            T("urgency", "Airdrop closes in 10 minutes") + " \u2014 hurry!</div>" +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">Spot the message that should make you stop.</p>'
    );
  }

  function renderCase7() {
    return (
      '<div class="twofa">' +
        '<div class="twofa__app">Bank App \u00b7 Login</div>' +
        '<div class="twofa__big">Approve sign-in?</div>' +
        '<p class="twofa__detail">' + T("you-triggered", "You requested this 6 seconds ago") + "</p>" +
        '<p class="twofa__detail">' + T("location-match", "This device: your usual browser \u00b7 your city") + "</p>" +
        '<div class="twofa__context">' + T("context", "You just opened the app and typed your password on this same phone \u2014 this push belongs to your own login.") + "</div>" +
        '<div class="choice-row" style="margin-top:16px;justify-content:center">' +
          '<button class="btn btn--real" type="button" disabled>Approve</button>' +
          '<button class="btn btn--ghost" type="button" disabled>Deny</button>' +
        "</div>" +
      "</div>" +
      '<p class="tell-hint">This one may be real. Tap the reassuring cues.</p>'
    );
  }

  function renderCase8() {
    return (
      '<div class="stream">' +
        '<span class="stream__live">Live \u00b7 41,208 watching</span>' +
        '<p class="stream__who">' + T("deepfake", "\u00c9lodie Marchand \u2014 CEO, officially \u201clive\u201d") + "</p>" +
        '<p class="stream__text">\u201cThank you all for joining. Today only, to celebrate, ' +
          T("send-first", "send 1 ETH to the address below and I will send 2 ETH straight back") + ". " +
          T("too-good", "Everyone doubles their money \u2014 guaranteed") + ".\u201d</p>" +
        '<p class="stream__text">\u201c' + T("offscript", "Send 1 ETH. Get 2 ETH back. Send 1, get 2. Send 1, get 2.") + "\u201d</p>" +
        '<div class="stream__ticker">Wallet: 0x4f2a...c91b \u00b7 ' + T("send-first", "Send 1 ETH \u2192 Receive 2 ETH") + "</div>" +
      "</div>" +
      '<p class="tell-hint">A famous face alone isn\u2019t proof. Tap the tell.</p>'
    );
  }

  /* -----------------------------------------------------------------------
     STATE
     ----------------------------------------------------------------------- */

  var state = {
    index: 0,
    score: 0,
    maxScore: CASES.length * 2,
    answers: [],
    clueFound: false,
    verdictMade: false,
    currentClues: {},
    audioSafe: true
  };

  var els = {};

  function $(id) { return document.getElementById(id); }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* -----------------------------------------------------------------------
     INIT
     ----------------------------------------------------------------------- */

  function init() {
    els.caseStage = $("caseStage");
    els.takeawayStage = $("takeawayStage");
    els.resultStage = $("resultStage");
    els.caseNum = $("caseNum");
    els.tierLabel = $("tierLabel");
    els.progressFill = $("progressFill");
    els.progressBar = document.querySelector(".progress__bar");
    els.scoreValue = $("scoreValue");
    els.scoreMax = $("scoreMax");

    if (!els.caseStage) { return; }

    els.scoreMax.textContent = String(state.maxScore);
    els.scoreValue.textContent = "0";

    renderCase(state.index);
  }

  /* -----------------------------------------------------------------------
     RENDER A CASE
     ----------------------------------------------------------------------- */

  function renderCase(index) {
    var c = CASES[index];
    state.clueFound = false;
    state.verdictMade = false;
    state.currentClues = {};

    els.caseNum.textContent = String(index + 1);
    els.tierLabel.textContent = c.tierName;
    updateProgress();

    els.takeawayStage.hidden = true;
    els.takeawayStage.innerHTML = "";
    els.resultStage.hidden = true;
    els.resultStage.innerHTML = "";

    var html =
      '<article class="case-card">' +
        '<header class="case-head">' +
          '<span class="case-tier">' + escapeHtml(c.tierName) + "</span>" +
          '<h2 class="case-title">' + escapeHtml(c.title) + "</h2>" +
          '<p class="case-prompt">' + escapeHtml(c.prompt) + "</p>" +
        "</header>" +
        '<div class="device">' + c.render() + "</div>" +
        '<div class="feedback-slot"></div>' +
        '<div class="choices">' +
          '<p class="choices__label">Your call \u2014 what is this?</p>' +
          '<div class="choice-row">' +
            '<button class="btn btn--scam" type="button" data-verdict="scam">This is a SCAM</button>' +
            '<button class="btn btn--real" type="button" data-verdict="real">This is LEGITIMATE</button>' +
          "</div>" +
        "</div>" +
      "</article>";

    els.caseStage.innerHTML = html;
    els.caseStage.hidden = false;

    var card = els.caseStage.querySelector(".case-card");
    var tells = card.querySelectorAll(".tell");

    for (var i = 0; i < tells.length; i++) {
      tells[i].setAttribute("role", "button");
      tells[i].setAttribute("tabindex", "0");
      tells[i].setAttribute("aria-pressed", "false");
      tells[i].addEventListener("click", onTellClick);
      tells[i].addEventListener("keydown", onTellKey);
    }

    var btns = card.querySelectorAll("[data-verdict]");
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener("click", onVerdict);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    var focusTarget = card.querySelector(".case-title");
    if (focusTarget) { focusTarget.setAttribute("tabindex", "-1"); focusTarget.focus({ preventScroll: true }); }
  }

  function updateProgress() {
    els.progressFill.style.width = (state.index / CASES.length) * 100 + "%";
    if (els.progressBar) {
      els.progressBar.setAttribute("aria-valuenow", String(state.index));
    }
    els.scoreValue.textContent = String(state.score);
  }

  /* -----------------------------------------------------------------------
     TELL TAPPING
     ----------------------------------------------------------------------- */

  function onTellKey(e) {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      onTellClick.call(this, e);
    }
  }

  function onTellClick(e) {
    var el = e.currentTarget || e.target.closest(".tell");
    if (state.verdictMade || !el || el.classList.contains("is-locked")) { return; }
    var c = CASES[state.index];
    var tellId = el.getAttribute("data-tell");
    var isRequired = c.requiredTells.indexOf(tellId) !== -1;

    if (!state.currentClues[tellId]) {
      state.currentClues[tellId] = true;
    }

    el.classList.add("is-correct");
    el.setAttribute("aria-pressed", "true");

    if (isRequired) {
      el.classList.add("is-required-clue");
    }

    checkCluesComplete();
  }

  function checkCluesComplete() {
    var c = CASES[state.index];
    var found = 0;
    for (var i = 0; i < c.requiredTells.length; i++) {
      if (state.currentClues[c.requiredTells[i]]) { found++; }
    }
    if (found >= c.requiredTells.length && !state.clueFound) {
      state.clueFound = true;
      showClueNote(c);
    }
  }

  function showClueNote(c) {
    var slot = els.caseStage.querySelector(".feedback-slot");
    if (!slot) { return; }
    var notes = [];
    for (var i = 0; i < c.requiredTells.length; i++) {
      var id = c.requiredTells[i];
      notes.push("<li>" + c.tellNotes[id] + "</li>");
    }
    slot.innerHTML =
      '<div class="feedback">' +
        '<p class="feedback__title">\u2713 You found every tell.</p>' +
        '<p class="feedback__text">Here\u2019s what each clue means:</p>' +
        '<ul class="feedback__tells">' + notes.join("") + "</ul>" +
      "</div>";
  }

  /* -----------------------------------------------------------------------
     VERDICT
     ----------------------------------------------------------------------- */

  function onVerdict(e) {
    if (state.verdictMade) { return; }
    var btn = e.currentTarget;
    var choice = btn.getAttribute("data-verdict");
    var c = CASES[state.index];
    var correctPick = (choice === "scam") === c.isScam;

    state.verdictMade = true;
    els.caseStage.querySelectorAll(".tell").forEach(function (item) {
      item.setAttribute("aria-disabled", "true");
      item.setAttribute("tabindex", "-1");
      item.classList.add("is-locked");
    });

    var vBtns = els.caseStage.querySelectorAll("[data-verdict]");
    for (var i = 0; i < vBtns.length; i++) { vBtns[i].disabled = true; }
    btn.classList.add("is-chosen");

    var clueComplete = state.clueFound;

    if (correctPick) { state.score += 1; }
    if (clueComplete) { state.score += 1; }

    if (!clueComplete) {
      revealMissedRequired();
    }

    state.answers.push({
      id: c.id,
      title: c.title,
      correctVerdict: correctPick,
      cluesComplete: clueComplete
    });

    els.scoreValue.textContent = String(state.score);

    renderFeedback(correctPick, clueComplete, c);
    renderTakeaway(c, correctPick, clueComplete);
  }

  function revealMissedRequired() {
    var c = CASES[state.index];
    var tells = els.caseStage.querySelectorAll(".tell");
    for (var i = 0; i < tells.length; i++) {
      var id = tells[i].getAttribute("data-tell");
      if (c.requiredTells.indexOf(id) !== -1 && !tells[i].classList.contains("is-correct")) {
        tells[i].classList.add("is-missed");
      }
    }
  }

  function renderFeedback(correctPick, clueComplete, c) {
    var slot = els.caseStage.querySelector(".feedback-slot");
    if (!slot) { return; }

    var verdictMsg = correctPick
      ? "Correct \u2014 " + escapeHtml(c.verdict)
      : "Not quite \u2014 " + escapeHtml(c.verdict);

    var points = Number(correctPick) + Number(clueComplete);
    var clueMsg = (clueComplete ? "You found the key clues." : "Look for the missed clues marked in red.") +
      " You earned " + points + (points === 1 ? " point." : " points.");
    var cls = "feedback" + (correctPick ? "" : " is-bad");

    slot.innerHTML =
      '<div class="' + cls + '">' +
        '<p class="feedback__title">' + (correctPick ? "\u2713 " : "\u2717 ") + verdictMsg + "</p>" +
        '<p class="feedback__text">' + clueMsg + "</p>" +
      "</div>";
  }

  /* -----------------------------------------------------------------------
     TAKEAWAY ("What to Check in Real Life")
     ----------------------------------------------------------------------- */

  function renderTakeaway(c, correctPick, clueComplete) {
    var verClass = c.isScam ? "is-scam" : "is-real";
    var listItems = "";
    for (var i = 0; i < c.takeaways.length; i++) {
      listItems += "<li>" + escapeHtml(c.takeaways[i]) + "</li>";
    }

    var isLast = state.index === CASES.length - 1;
    var nextLabel = isLast ? "See my result \u2192" : "Next case \u2192";

    els.takeawayStage.innerHTML =
      '<div class="takeaway">' +
        '<p class="takeaway__eyebrow">What to check in real life</p>' +
        '<span class="takeaway__verdict ' + verClass + '">' + escapeHtml(c.verdict) + "</span>" +
        '<h2 class="takeaway__title">' + escapeHtml(c.title) + "</h2>" +
        '<ul class="takeaway__list">' + listItems + "</ul>" +
        '<div class="takeaway__safe"><strong>The safe move:</strong> ' + escapeHtml(c.safeAction) + "</div>" +
        '<div class="takeaway__actions">' +
          '<button class="btn btn--primary" type="button" id="nextBtn">' + nextLabel + "</button>" +
          '<button class="btn btn--ghost" type="button" data-verdict-review="1">Re-read the message</button>' +
        "</div>" +
      "</div>";

    els.takeawayStage.hidden = false;

    var nextBtn = $("nextBtn");
    if (nextBtn) { nextBtn.addEventListener("click", nextCase); }

    var reviewBtn = els.takeawayStage.querySelector("[data-verdict-review]");
    if (reviewBtn) {
      reviewBtn.addEventListener("click", function () {
        els.caseStage.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    els.takeawayStage.scrollIntoView({ behavior: "smooth", block: "start" });
    if (nextBtn) { nextBtn.focus({ preventScroll: true }); }
  }

  function nextCase() {
    state.index += 1;
    if (state.index >= CASES.length) {
      updateProgress();
      showResult();
      return;
    }
    renderCase(state.index);
  }

  /* -----------------------------------------------------------------------
     RESULT + SCORE CARD
     ----------------------------------------------------------------------- */

  function rankFor(score, max) {
    var pct = max > 0 ? score / max : 0;
    if (pct >= 0.9) {
      return {
        name: "Careful Investigator",
        blurb: "Outstanding. You spot lookalike domains, voice clones and drainer traps with a calm, confident eye. Share this badge \u2014 you\u2019ve earned it."
      };
    }
    if (pct >= 0.6) {
      return {
        name: "Family Shield",
        blurb: "Strong work. You catch most scams and know the safe moves. A little more practice on the tricky tells and you can spot more warning signs."
      };
    }
    return {
      name: "Sharp Neighbor",
      blurb: "Good start. You\u2019re already noticing more than most people. Replay the cases to lock in the tells \u2014 every one is a real-life safety skill."
    };
  }

  function showResult() {
    els.caseStage.hidden = true;
    els.takeawayStage.hidden = true;
    els.takeawayStage.innerHTML = "";

    var rank = rankFor(state.score, state.maxScore);

    var reviews = "";
    for (var i = 0; i < state.answers.length; i++) {
      var a = state.answers[i];
      var okV = a.correctVerdict;
      var okC = a.cluesComplete;
      var mark = (okV && okC) ? "ok" : "no";
      var sym = (okV && okC) ? "\u2713" : "\u2717";
      var detail = escapeHtml(a.title) +
        '<span class="rq">Verdict: ' + (okV ? "correct" : "missed") +
        " \u00b7 Tells: " + (okC ? "all found" : "some missed") + "</span>";
      reviews +=
        '<li><span class="mark ' + mark + '">' + sym + "</span><span>" + detail + "</span></li>";
    }

    els.resultStage.innerHTML =
      '<div class="result">' +
        '<p class="result__eyebrow">Challenge complete</p>' +
        '<div class="result__badge">' + escapeHtml(rank.name) + "</div>" +
        '<p class="result__scoreline">You scored <strong>' + state.score + "</strong> of " + state.maxScore + "</p>" +
        '<p class="result__blurb">' + escapeHtml(rank.blurb) + "</p>" +
        '<div class="result__sharewrap">' +
          '<canvas id="scoreCardCanvas" width="1200" height="630" aria-label="Your shareable score card"></canvas>' +
          '<div class="result__buttons">' +
            '<button class="btn btn--primary" type="button" id="downloadPng">Download score card (PNG)</button>' +
            '<button class="btn btn--outline" type="button" id="copyShare">Copy share text</button>' +
            '<button class="btn btn--ghost" type="button" id="playAgain">Play again</button>' +
          "</div>" +
          '<p class="result__copy-note" id="copyNote" aria-live="polite"></p>' +
        "</div>" +
        '<div class="result__review">' +
          "<h3>Case-by-case review</h3>" +
          '<ul class="review-list">' + reviews + "</ul>" +
        "</div>" +
      "</div>";

    els.resultStage.hidden = false;
    drawScoreCard(rank);
    wireResultButtons(rank);

    els.resultStage.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function scoreCardText(rank) {
    return "I scored " + state.score + "/" + state.maxScore + " as a \u201c" + rank.name +
      "\u201d in Spot the Tell \u2014 the AI & scam detection challenge. Can you spot the tell? https://dinhkhang199.github.io/spot-the-tell-poidh/share/" + state.score + "/";
  }

  function drawScoreCard(rank) {
    var canvas = $("scoreCardCanvas");
    if (!canvas || !canvas.getContext) { return; }
    var ctx = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;

    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1d2530");
    bg.addColorStop(1, "#2f3a48");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    for (var x = 0; x < W; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }

    ctx.fillStyle = "#b4452f";
    ctx.fillRect(0, 0, 18, H);

    ctx.fillStyle = "#d9694f";
    ctx.font = "700 30px 'Segoe UI', Arial, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("THE EVERYDAY SECURITY DESK", 70, 108);

    ctx.fillStyle = "#f4efe4";
    ctx.font = "800 118px Georgia, 'Times New Roman', serif";
    ctx.fillText("Spot the Tell", 64, 236);

    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "500 34px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("AI & scam detection challenge", 68, 292);

    var boxX = 68, boxY = 340, boxW = 520, boxH = 188;
    roundRect(ctx, boxX, boxY, boxW, boxH, 22);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fill();
    ctx.strokeStyle = "rgba(217,105,79,0.55)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#f4efe4";
    ctx.font = "800 84px Georgia, serif";
    ctx.fillText(String(state.score), 100, 448);
    var scoreW = ctx.measureText(String(state.score)).width;
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "600 44px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("/ " + state.maxScore, 100 + scoreW + 14, 448);

    ctx.fillStyle = "#9ff0c4";
    ctx.font = "700 26px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("CORRECT ANSWERS & TELLS", 100, 492);

    var ringCX = 900, ringCY = 380, ringR = 150;
    ctx.beginPath();
    ctx.arc(ringCX, ringCY, ringR, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.stroke();

    var pct = state.maxScore > 0 ? state.score / state.maxScore : 0;
    ctx.beginPath();
    ctx.arc(ringCX, ringCY, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    var accent = pct >= 0.9 ? "#6fd4a0" : (pct >= 0.6 ? "#e3b34a" : "#d9694f");
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.fillStyle = "#f4efe4";
    ctx.font = "800 64px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(pct * 100) + "%", ringCX, ringCY + 8);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "600 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("ACCURACY", ringCX, ringCY + 48);
    ctx.textAlign = "left";

    ctx.fillStyle = accent;
    ctx.font = "800 46px Georgia, serif";
    wrapText(ctx, rank.name, 68, 590, W - 136, 46, 1.15);

    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "500 26px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("poidh Base Bounty #1586", W - 70, 604);
    ctx.textAlign = "left";
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, lineGap) {
    var words = String(text).split(" ");
    var line = "";
    var cy = y;
    var gap = lineHeight * (lineGap || 1);
    for (var n = 0; n < words.length; n++) {
      var test = line + words[n] + " ";
      if (ctx.measureText(test).width > maxWidth && line !== "") {
        ctx.fillText(line.trim(), x, cy);
        line = words[n] + " ";
        cy += gap;
      } else {
        line = test;
      }
    }
    if (line !== "") { ctx.fillText(line.trim(), x, cy); }
  }

  function wireResultButtons(rank) {
    var download = $("downloadPng");
    var copy = $("copyShare");
    var again = $("playAgain");
    var note = $("copyNote");

    if (download) {
      download.addEventListener("click", function () {
        var canvas = $("scoreCardCanvas");
        if (!canvas) { return; }
        try {
          var url = canvas.toDataURL("image/png");
          var a = document.createElement("a");
          a.href = url;
          a.download = "spot-the-tell-score.png";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          if (note) { note.textContent = "Score card downloaded."; }
        } catch (err) {
          if (note) { note.textContent = "Right-click the card and choose \u201cSave image as\u2026\u201d"; }
        }
      });
    }

    if (copy) {
      copy.addEventListener("click", function () {
        var text = scoreCardText(rank);
        var done = function () { if (note) { note.textContent = "Share text copied."; } };
        var fail = function () { if (note) { note.textContent = text; } };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text, done, fail); });
        } else {
          legacyCopy(text, done, fail);
        }
      });
    }

    if (again) {
      again.addEventListener("click", function () {
        state.index = 0;
        state.score = 0;
        state.answers = [];
        els.resultStage.hidden = true;
        els.resultStage.innerHTML = "";
        els.scoreValue.textContent = "0";
        updateProgress();
        renderCase(0);
      });
    }
  }

  function legacyCopy(text, done, fail) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) { done(); } else { fail(); }
    } catch (err) {
      fail();
    }
  }

  /* -----------------------------------------------------------------------
     BOOT
     ----------------------------------------------------------------------- */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
