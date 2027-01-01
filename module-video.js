/* =============================================================================
   module-video.js: the lesson video on course modules.
   Loaded by course-shell.js, so every stage page and learn.html gets it.
   Also loaded by help.js on the Get Help pages (2026-12-26), where the video
   sits under "Who to call" as a button. Nothing from YouTube loads until it is
   tapped: many readers there pay for data, and the phone numbers come first.

   - The block between VIDEOS:START and VIDEOS:END is written by
     Scripts/Video Pipeline/engine/track.py. Do not edit it by hand.
   - YouTube's own click-to-play player is used on purpose. Autoplayed or
     scripted plays do not count as views, so do not swap in a thumbnail that
     starts the video for the reader.
   - The course shell shows one module at a time. The player is added when a
     module opens and removed when it closes, so only one ever loads.
   - The Listen button is separate: listen.js, on every page since 2026-12-26.
   - Hustlin' Weekly plays from our own site, never YouTube (Adam, 2026-12-27). It is the
     SHOWS list below: the newest in id="hp-show" on the homepage, all of them on show.html. Any "show" or
     "show-next" that track.py still writes in VIDEOS is ignored.
   - "intro" is the "What is Hustlin.org?" video (2026-12-26). Only the homepage
     uses it: the section with id="hp-intro" stays hidden until it is public.
   ========================================================================== */
(function () {
  'use strict';
  if (window.HFY_VIDEO) return;

  /* VIDEOS:START */
  var VIDEOS = {
    "fl-1-m1": {
      "id": "h14YJLoYS68",
      "t": "Opening a Bank Account When You've Been Locked Out"
    },
    "fl-1-m2": {
      "id": "0MYiJvXm_Vc",
      "t": "Understanding Your Credit Score — and What It Really Means"
    },
    "fl-1-m3": {
      "id": "9-cEkQHqQkw",
      "t": "Building Your Budget Step by Step"
    },
    "fl-1-m30": {
      "id": "nuFt9GykfHk",
      "t": "Why We Hustle"
    },
    "fl-1-m31": {
      "id": "EuWuOTVjt5c",
      "t": "The Paperwork Is the Hustle"
    },
    "fl-1-m32": {
      "id": "ZU3JpVocxcY",
      "t": "The Cost of a Habit"
    },
    "fl-1-m4": {
      "id": "4kSOWhfBM-w",
      "t": "The Traps Designed to Keep You Broke"
    },
    "fl-1-m5": {
      "id": "HCKstn7LiuM",
      "t": "Every Dollar Gets a Destination — Zero-Based Budgeting"
    },
    "fl-1-m6": {
      "id": "y1IfOV5nULk",
      "t": "Budgeting When Your Income Isn't Predictable"
    },
    "fl-1-m7": {
      "id": "zKKMiICLNX0",
      "t": "Your Three-Tier Safety Net"
    },
    "fl-2-m5": {
      "id": "SDz0qmW0X44",
      "t": "Know Your Rights With Debt Collectors"
    },
    "fl-4-m8": {
      "id": "sq467gHh2oM",
      "t": "Avoiding Scams and Meme-Stock Traps"
    }
  };
  /* VIDEOS:END */

  /* Lessons that play from our own site until YouTube has them (Adam, 2026-12-30). Files are in assets/lessons/:
     CODE.mp4 (1080p), CODE.webp, CODE.vtt. "old" lists the YouTube ids of older versions, so the page moves to
     YouTube by itself once VIDEOS holds a newer id. Written by Scripts/Video Pipeline/engine/site_video.py. */
  /* LOCAL:START */
  var LOCAL = {
    "fl-1-m31": {
      "file": "FL-S1-M02",
      "v": "v4-10398",
      "mb": 10,
      "t": "The Paperwork Is the Hustle",
      "old": [
        "_C229IE1LFg",
        "CCjpS1J3l4w"
      ],
      "gone": true
    },
    "fl-1-m1": {
      "file": "FL-S1-M03",
      "v": "v4-9890",
      "mb": 10,
      "t": "Opening a Bank Account When You've Been Locked Out",
      "old": [
        "cyP4E-k3RQ4"
      ],
      "gone": true
    },
    "fl-1-m2": {
      "file": "FL-S1-M04",
      "v": "v4-9152",
      "mb": 9,
      "t": "Understanding Your Credit Score — and What It Really Means",
      "old": [
        "0MYiJvXm_Vc"
      ]
    },
    "fl-1-m3": {
      "file": "FL-S1-M05",
      "v": "v4-10662",
      "mb": 11,
      "t": "Building Your Budget Step by Step",
      "old": [
        "9-cEkQHqQkw"
      ]
    },
    "fl-1-m5": {
      "file": "FL-S1-M06",
      "v": "v2-10862",
      "mb": 11,
      "t": "Every Dollar Gets a Destination — Zero-Based Budgeting",
      "old": [
        "HCKstn7LiuM"
      ]
    },
    "fl-1-m6": {
      "file": "FL-S1-M07",
      "v": "v2-10615",
      "mb": 11,
      "t": "Budgeting When Your Income Isn't Predictable",
      "old": [
        "y1IfOV5nULk"
      ]
    },
    "fl-1-m7": {
      "file": "FL-S1-M08",
      "v": "v3-11197",
      "mb": 11,
      "t": "Your Three-Tier Safety Net",
      "old": [
        "zKKMiICLNX0"
      ]
    },
    "fl-1-m32": {
      "file": "FL-S1-M10",
      "v": "v2-10776",
      "mb": 11,
      "t": "The Cost of a Habit",
      "old": [
        "ZU3JpVocxcY"
      ]
    },
    "fl-4-m10": {
      "file": "FL-S4-M10",
      "v": "v2-13046",
      "mb": 13,
      "t": "The Magic Penny: Why Compound Growth Feels Impossible Until It Isn't",
      "old": []
    },
    "fl-2-m4": {
      "file": "FL-S2-M06",
      "v": "v2-10907",
      "mb": 11,
      "t": "Negotiating Your Bills Down",
      "old": []
    },
    "fl-3-m1": {
      "file": "FL-S3-M01",
      "v": "v2-10892",
      "mb": 11,
      "t": "Disputing Errors and Actually Repairing Your Credit",
      "old": []
    },
    "fl-1-m22": {
      "file": "FL-S1-M14",
      "v": "v2-10140",
      "mb": 10,
      "t": "Housing When You Have Nowhere to Go",
      "old": []
    },
    "fl-2-m3": {
      "file": "FL-S2-M10",
      "v": "v2-10769",
      "mb": 11,
      "t": "Building Side Income That Doesn't Burn You Out",
      "old": []
    },
    "fl-3-m10": {
      "file": "FL-S3-M13",
      "v": "v2-10572",
      "mb": 11,
      "t": "The Smart Way to Buy a Car: 2-Year-Old CPO, Long Loan, Pay Extra",
      "old": []
    },
    "fl-2-m40": {
      "file": "FL-S2-M07",
      "v": "v2-10708",
      "mb": 11,
      "t": "The Resume, and the Job You're \"Not Qualified\" For",
      "old": []
    },
    "fl-5-m13": {
      "file": "FL-S5-M04",
      "v": "v2-10656",
      "mb": 11,
      "t": "From Side Hustle to Actual Business",
      "old": []
    },
    "fl-1-m33": {
      "file": "FL-S1-M13",
      "v": "v2-10432",
      "mb": 10,
      "t": "Getting There: When You Have No Car",
      "old": []
    },
    "fl-2-m2": {
      "file": "FL-S2-M03",
      "v": "v2-11489",
      "mb": 11,
      "t": "The Debt Avalanche: Attacking Debt in the Right Order",
      "old": []
    },
    "fl-4-m14": {
      "file": "FL-S4-M17",
      "v": "v2-9789",
      "mb": 10,
      "t": "What the Masters Show Us Is Possible",
      "old": []
    },
    "fl-1-m24": {
      "file": "FL-S1-M17",
      "v": "v2-10511",
      "mb": 11,
      "t": "A Phone, Internet, and a Computer for Almost Nothing",
      "old": []
    },
    "fl-1-m25": {
      "file": "FL-S1-M18",
      "v": "v2-11001",
      "mb": 11,
      "t": "Childcare, Kids' Healthcare, and the Dog",
      "old": []
    },
    "fl-3-m3": {
      "file": "FL-S3-M05",
      "v": "v2-12254",
      "mb": 12,
      "t": "What Compound Interest Actually Does",
      "old": []
    },
    "fl-1-m8": {
      "file": "FL-S1-M19",
      "v": "v2-10055",
      "mb": 10,
      "t": "The Hustlers Breakdown — Your Monthly Money Meeting",
      "old": []
    },
    "fl-1-m20": {
      "file": "FL-S1-M11",
      "v": "v3-10080",
      "mb": 10,
      "t": "Cutting Your Food Bill Without Eating Worse",
      "old": []
    },
    "fl-1-m21": {
      "file": "FL-S1-M12",
      "v": "v2-10164",
      "mb": 10,
      "t": "Cutting Your Energy and Utility Bill",
      "old": []
    },
    "fl-1-m23": {
      "file": "FL-S1-M15",
      "v": "v2-9890",
      "mb": 10,
      "t": "Healthcare When You Have No Insurance",
      "old": []
    },
    "fl-1-m34": {
      "file": "FL-S1-M16",
      "v": "v2-10758",
      "mb": 11,
      "t": "Glasses and Teeth: The Two Things Insurance Forgets",
      "old": []
    },
    "fl-2-m1": {
      "file": "FL-S2-M01",
      "v": "v2-10025",
      "mb": 10,
      "t": "Building the Real $1,000 Emergency Fund",
      "old": []
    },
    "fl-2-m6": {
      "file": "FL-S2-M02",
      "v": "v2-10162",
      "mb": 10,
      "t": "Automating Your Safety Net",
      "old": []
    },
    "fl-2-m7": {
      "file": "FL-S2-M05",
      "v": "v2-9361",
      "mb": 9,
      "t": "Should You Consolidate or Transfer Your Debt?",
      "old": []
    },
    "fl-2-m10": {
      "file": "FL-S2-M08",
      "v": "v2-9873",
      "mb": 10,
      "t": "Building Marketable Skills to Increase Your Income",
      "old": []
    },
    "fl-2-m8": {
      "file": "FL-S2-M12",
      "v": "v2-9728",
      "mb": 10,
      "t": "Your Stabilize Hustlers Breakdown",
      "old": []
    },
    "fl-2-m11": {
      "file": "FL-S2-M09",
      "v": "v2-10081",
      "mb": 10,
      "t": "Education Without the Debt Trap",
      "old": []
    },
    "help-1-rent": {
      "file": "HELP-S1-M01",
      "v": "v1-3948",
      "mb": 4,
      "t": "I am behind on rent",
      "old": []
    },
    "help-1-power": {
      "file": "HELP-S1-M02",
      "v": "v1-3715",
      "mb": 4,
      "t": "My power, gas or water is about to be shut off",
      "old": []
    },
    "help-1-food": {
      "file": "HELP-S1-M03",
      "v": "v1-3840",
      "mb": 4,
      "t": "I need food",
      "old": []
    },
    "help-1-sleep": {
      "file": "HELP-S1-M04",
      "v": "v1-3767",
      "mb": 4,
      "t": "I have nowhere to sleep",
      "old": []
    },
    "help-1-job": {
      "file": "HELP-S1-M05",
      "v": "v1-3447",
      "mb": 3,
      "t": "I just lost my job or my hours",
      "old": []
    },
    "help-1-doctor": {
      "file": "HELP-S1-M06",
      "v": "v1-3515",
      "mb": 4,
      "t": "I need a doctor or medicine and have no insurance",
      "old": []
    },
    "help-1-frozen": {
      "file": "HELP-S1-M07",
      "v": "v1-3288",
      "mb": 3,
      "t": "My bank account is frozen or money was taken",
      "old": []
    },
    "help-1-collector": {
      "file": "HELP-S1-M08",
      "v": "v1-3315",
      "mb": 3,
      "t": "A debt collector is calling, or I got court papers",
      "old": []
    },
    "help-1-legal": {
      "file": "HELP-S1-M09",
      "v": "v1-4512",
      "mb": 5,
      "t": "I need a lawyer and can’t pay for one",
      "old": []
    },
    "guide-1-prison": {
      "file": "GUIDE-S1-M01",
      "v": "v1-10640",
      "mb": 11,
      "t": "Coming Home After Prison",
      "old": []
    },
    "help-1-payday": {
      "file": "HELP-S1-M10",
      "v": "v1-5280",
      "mb": 5,
      "t": "I am about to take a payday or title loan",
      "old": []
    },
    "help-1-ride": {
      "file": "HELP-S1-M11",
      "v": "v1-4298",
      "mb": 4,
      "t": "I have no way to get there",
      "old": []
    },
    "help-1-addiction": {
      "file": "HELP-S1-M12",
      "v": "v1-4281",
      "mb": 4,
      "t": "Addiction Help",
      "old": []
    },
    "guide-1-divorce": {
      "file": "GUIDE-S1-M02",
      "v": "v1-10296",
      "mb": 10,
      "t": "Recovering from Divorce",
      "old": []
    },
    "guide-1-collapse": {
      "file": "GUIDE-S1-M03",
      "v": "v1-11998",
      "mb": 12,
      "t": "After Financial Collapse",
      "old": []
    },
    "guide-1-late": {
      "file": "GUIDE-S1-M04",
      "v": "v1-11522",
      "mb": 12,
      "t": "Starting Late",
      "old": []
    },
    "guide-1-disability": {
      "file": "GUIDE-S1-M05",
      "v": "v1-10145",
      "mb": 10,
      "t": "Living With a Disability",
      "old": []
    },
    "guide-1-spouse": {
      "file": "GUIDE-S1-M06",
      "v": "v1-9615",
      "mb": 10,
      "t": "After Losing a Spouse",
      "old": []
    },
    "guide-1-retirement": {
      "file": "GUIDE-S1-M07",
      "v": "v1-11947",
      "mb": 12,
      "t": "Spending It Down",
      "old": []
    },
    "help-1-guest": {
      "file": "HELP-S1-M13",
      "v": "v1-4036",
      "mb": 4,
      "t": "Unwanted House Guest",
      "old": []
    },
    "fl-3-m2": {
      "file": "FL-S3-M02",
      "v": "v2-10021",
      "mb": 10,
      "t": "Rebuilding After Collections or Bankruptcy",
      "old": []
    },
    "fl-1-m30": {
      "file": "FL-S1-M01",
      "v": "v4-12705",
      "mb": 13,
      "t": "Why We Hustle",
      "old": [
        "XUnVwwKsjsg",
        "sHMJacM9hbQ"
      ],
      "gone": true
    },
    "help-1-child-care": {
      "file": "HELP-S1-M14",
      "v": "v1-5870",
      "mb": 6,
      "t": "I can’t work because I have no child care",
      "old": []
    },
    "guide-1-business": {
      "file": "GUIDE-S1-M09",
      "v": "v1-15146",
      "mb": 15,
      "t": "Starting a Business",
      "old": []
    }
  };
  /* LOCAL:END */
  Object.keys(LOCAL).forEach(function (k) {
    /* Our own picture stays on the card after the video moves to YouTube. */
    if (VIDEOS[k]) VIDEOS[k].pic = '/assets/lessons/' + LOCAL[k].file + '.webp?v=' + LOCAL[k].v;
    if (LOCAL[k].gone) return;   /* YouTube has it. Our copy is off the site or about to be; only the picture stays. */
    LOCAL[k].pic = '/assets/lessons/' + LOCAL[k].file + '.webp?v=' + LOCAL[k].v;
    if (!VIDEOS[k] || LOCAL[k].old.indexOf(VIDEOS[k].id) > -1) VIDEOS[k] = LOCAL[k];
  });

  /* Hustlin' Weekly, newest first, at most 8. Files are in assets/show/: a to h take turns
     (episode 1 = a, 2 = b ... 8 = h, 9 = a again), each with .mp4, .webp and .vtt, written
     over, never deleted, so the folder can never grow past 8 episodes. "from" is when an episode may show; the page switches by
     itself. "v" changes with every new file, so nobody gets the old one. Between the markers: JSON. */
  /* SHOWS:START */
  var SHOWS = [
    {
      "ep": 1,
      "file": "a",
      "v": "e001",
      "mb": 22,
      "min": 8,
      "from": "2026-12-27T17:00:00Z",
      "t": "Student Loan Auto Pay Deadline, One SSI Check for 32 Days"
    }
  ];
  /* SHOWS:END */

  var DIRS = { 'technical-analysis': 'ta', 'economics': 'econ', 'fundamental-analysis': 'fund', 'trading-psychology': 'psych' };
  function stageKey() {
    var p = location.pathname, q = new URLSearchParams(location.search);
    if (q.get('course') && q.get('stage')) return q.get('course') + '-' + q.get('stage');
    var m = p.match(/(?:\/([a-z-]+))?\/stage-(\d)-[a-z0-9-]+(?:\.html)?$/);
    if (!m) return null;
    return (DIRS[m[1]] || 'fl') + '-' + m[2];
  }

  var CSS_TEXT =
    '.mv{margin:22px 0 24px}' +
    '.mv-frame{position:relative;width:100%;aspect-ratio:16/9;background:#060606;border-radius:12px;overflow:hidden}' +
    '.mv-frame iframe,.mv-frame video{position:absolute;top:0;left:0;width:100%;height:100%;border:0}' +
    '.hv{margin:0 0 20px}.hv .mv-frame{margin:0}.hv-btn{display:flex;align-items:center;gap:16px;width:100%;max-width:520px;min-height:48px;padding:10px;border-radius:14px;border:1px solid rgba(122,78,0,.4);background:#fff;color:#1c1c1c;font-family:inherit;text-align:left;line-height:1.3;cursor:pointer}' +
    '.hv-pic{position:relative;flex:0 0 46%;max-width:210px;aspect-ratio:16/9;border-radius:9px;overflow:hidden;background:#0A0A0A}.hv-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.hv-go{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;border:2px solid #060606;background:#F0C030;color:#060606;display:grid;place-items:center;box-shadow:0 3px 12px rgba(0,0,0,.55)}.hv-go svg{width:20px;height:20px;fill:currentColor;transform:translateX(1.5px)}' +
    '.hv-txt b{display:block;font-size:1.05rem;color:#7A4E00}.hv-txt span{display:block;margin-top:4px;font-size:.92rem;color:#5B5548}' +
    '.hv-btn[hidden]{display:none}.hv-btn:hover{background:#FFF6D8}.hv-btn:focus-visible{outline:3px solid #7A4E00;outline-offset:3px}' +
    '.hv-btn[hidden]{display:none}.hv-btn:hover{background:#FFF6D8}.hv-btn:focus-visible{outline:3px solid #7A4E00;outline-offset:3px}.nh-body .hv-note,.hv .hv-note{margin:6px 0 0;font-size:.88rem;color:#5B5548}' +
    '.sw-play{position:absolute;left:50%;top:51%;transform:translate(-50%,-50%);width:clamp(64px,13%,88px);aspect-ratio:1;padding:0;border:3px solid #060606;border-radius:50%;background:#F0C030;color:#060606;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.6)}.sw-play svg{display:block;width:46%;margin:0 auto;transform:translateX(9%);fill:currentColor}.sw-play:hover{background:#FFE668}.sw-play:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    '.sw-share{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 0}.sw-lbl{font-size:.92rem;font-weight:700;margin-right:2px}' +
    '.sw-share button,.sw-share a{min-height:44px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;padding:8px 14px;border:1px solid #F0C030;border-radius:100px;background:#F0C030;color:#0A0A0A;font-family:inherit;font-size:.92rem;font-weight:700;line-height:1.2;text-decoration:none;cursor:pointer}' +
    '.sw-share button:hover,.sw-share a:hover{background:#FFE07A;color:#0A0A0A}.sw-share button:focus-visible,.sw-share a:focus-visible{outline:3px solid #7A4E00;outline-offset:3px}.hp-show .sw-share :focus-visible{outline-color:#fff}' +
    '@media(max-width:600px){.mv-frame{width:auto;margin:0 -20px;border-radius:8px}}';
  function css() {
    if (document.getElementById('mv-css')) return;
    var s = document.createElement('style'); s.id = 'mv-css'; s.textContent = CSS_TEXT;
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- player */
  /* Readers who opted out of tracking get YouTube's privacy-enhanced host. */
  function playerHost(done) {
    var full = 'https://www.youtube.com', quiet = 'https://www.youtube-nocookie.com', sent = false;
    function go(h) { if (!sent) { sent = true; done(h); } }
    if (navigator.globalPrivacyControl) return go(quiet);
    if (typeof window.__tcfapi !== 'function') return go(full);
    try {
      window.__tcfapi('getTCData', 2, function (d, ok) {
        if (!ok || !d) return go(quiet);
        if (d.gdprApplies === false) return go(full);
        go(d.purpose && d.purpose.consents && d.purpose.consents[1] ? full : quiet);
      });
    } catch (e) { go(quiet); }
    setTimeout(function () { go(quiet); }, 1500);
  }
  function addPlayer(box, v) {
    if (v.file) return localPlayer(box, v);
    var f = document.createElement('div'); f.className = 'mv-frame'; box.insertBefore(f, box.firstChild);
    playerHost(function (host) {
      if (!f.isConnected) return;
      var i = document.createElement('iframe');
      i.title = 'Video: ' + v.t;
      i.loading = 'lazy';
      i.allowFullscreen = true;
      i.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen');
      i.referrerPolicy = 'strict-origin-when-cross-origin';
      i.src = host + '/embed/' + encodeURIComponent(v.id) + '?rel=0&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
      f.appendChild(i);
    });
  }

  /* A lesson from assets/lessons/. Nothing downloads but the picture until play is pressed. */
  function localPlayer(box, l) {
    var base = '/assets/lessons/' + l.file, q = '?v=' + l.v;
    var f = document.createElement('div'), v = document.createElement('video'), t = document.createElement('track'), b = document.createElement('button');
    f.className = 'mv-frame'; f.setAttribute('data-no-listen', '');
    v.preload = 'none'; v.setAttribute('playsinline', '');
    v.poster = base + '.webp' + q; v.setAttribute('aria-label', 'Video: ' + l.t);
    t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = base + '.vtt' + q;
    v.src = base + '.mp4' + q; v.appendChild(t);
    b.type = 'button'; b.className = 'sw-play'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5v19L21 12z"/></svg>';
    b.setAttribute('aria-label', 'Watch the video: ' + l.t + ', about ' + l.mb + ' MB');
    b.addEventListener('click', function () {
      b.remove(); v.controls = true; v.focus();
      var p = v.play(); if (p) p.catch(function () {});
    });
    f.appendChild(v); f.appendChild(b); box.insertBefore(f, box.firstChild);
  }

  /* ---------------------------------------------------------------- Get Help pages */
  var HELP_PAGES = { 'need-help-today': '', 'addiction-help': 'addiction', 'unwanted-house-guest': 'guest', 'veterans': 'veterans', 'car-repair-help': 'car-repair' };
  /* A card with the video's own picture (Adam, 2026-12-31: as a plain button it was "not clear to me it's
     there"). The picture is ours, about 20 KB, and loads only when the card is near the screen. Nothing
     comes from YouTube until the tap. One of our own files then plays at once; YouTube keeps its own play
     button, because plays started by a script do not count as views. */
  function videoButton(v, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'hv nh-noprint';
    box.setAttribute('data-no-listen', '');
    b.type = 'button'; b.className = 'hv-btn';
    b.setAttribute('aria-label', label + ': ' + v.t + (v.mb ? ', about ' + v.mb + ' MB' : ''));
    b.innerHTML = '<span class="hv-pic"><span class="hv-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5v19L21 12z"/></svg></span></span>' +
      '<span class="hv-txt"><b></b><span></span></span>';
    b.querySelector('b').textContent = label;
    b.querySelector('.hv-txt span').textContent = (v.mb ? 'Uses about ' + v.mb + ' MB of data. ' : 'Video uses data. ') + 'It\u2019s all written here too.';
    if (v.pic) {
      var i = document.createElement('img');
      i.alt = ''; i.loading = 'lazy'; i.decoding = 'async';
      i.addEventListener('error', function () { i.remove(); });
      i.src = v.pic; b.querySelector('.hv-pic').insertBefore(i, b.querySelector('.hv-go'));
    }
    box.appendChild(b);
    b.addEventListener('click', function () {
      document.querySelectorAll('.hv .mv-frame').forEach(function (f) { f.parentNode.querySelector('.hv-btn').hidden = false; f.remove(); });
      b.hidden = true; addPlayer(box, v);
      var p = v.file && box.querySelector('.sw-play'); if (p) p.click();
    });
    return box;
  }
  function helpVideos() {
    var name = location.pathname.split('/').pop().replace(/\.html$/, ''), one = HELP_PAGES[name];
    if (one === undefined) return false;
    Object.keys(VIDEOS).forEach(function (k) {
      if (k.indexOf('help-1-') !== 0) return;
      var id = k.slice(7), after;
      if (one) { if (id !== one) return; after = document.querySelector('.nh-danger'); }
      else { var card = document.getElementById(id); after = card && card.querySelector('.nh-calls'); }
      if (!after) return;
      css();
      after.insertAdjacentElement('afterend', videoButton(VIDEOS[k], 'Watch a short video about this'));
    });
    return true;
  }

  /* ---------------------------------------------------------------- guides */
  /* One video per guide (Adam, 2026-12-27), played at the top of its first module, like a lesson (2026-12-31). Same ids as GUIDES in track.py. */
  var GUIDE_PAGES = { 'starting-over-after-prison': 'prison', 'recovering-from-divorce': 'divorce', 'after-financial-collapse': 'collapse', 'starting-late': 'late', 'disability-wealth-guide': 'disability', 'death-of-a-spouse': 'spouse', 'retirement-withdrawal': 'retirement', 'how-to-use-ai': 'ai', 'start-a-business': 'business' };
  function guideKey(mod) {
    var id = GUIDE_PAGES[location.pathname.split('/').pop().replace(/\.html$/, '')];
    return id && mod === document.querySelector('.course-main .module') ? 'guide-1-' + id : null;
  }

  /* ---------------------------------------------------------------- homepage */
  /* Hustlin' Weekly, from our own files. Nothing downloads but the picture until play is pressed.
     The homepage shows only the newest episode; show.html lists every one still on the site. */
  function showsOut() { return SHOWS.filter(function (s) { return Date.now() >= Date.parse(s.from); }); }
  /* Adds 1 to an episode's daily totals: started, half of it watched, nearly all of it watched (2026-12-28).
     Only the episode, the day, that step and the kind of site the visit came from. Nothing about the viewer,
     nothing kept in the browser. Table and function: supabase/show-counts.sql. The Privacy Policy says so, so
     change both together. To stop counting, set SHOW_COUNT = false. If it fails, the video still plays. */
  var SHOW_COUNT = true;
  var COUNT_URL = 'https://zddtobudaxyrndjgvhfd.supabase.co/rest/v1/rpc/count_show';
  // Public anon key, the same one supabase-config.js ships.
  var COUNT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkZHRvYnVkYXh5cm5kamd2aGZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTkxNTAsImV4cCI6MjEwMDI5NTE1MH0.anaXZp2dikH5mnIJVLOkRgWMpkss3YlyKQy9Ma22lL4';
  function cameFrom() {
    var h = '', u = navigator.userAgent || '';
    try { h = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
    if (/(^|\.)instagram\.com$/.test(h) || /Instagram/.test(u)) return 'instagram';
    if (/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(h) || /FBA[NV]/.test(u)) return 'facebook';
    if (/^(t\.co|(.+\.)?twitter\.com|(.+\.)?x\.com)$/.test(h)) return 'x';
    if (/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h)) return 'google';
    return 'other';
  }
  function showCount(v, ep) {
    if (!SHOW_COUNT || location.hostname !== 'hustlin.org') return;
    var sent = {};
    function send(step) {
      if (sent[step]) return;
      sent[step] = true;
      try {
        fetch(COUNT_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: COUNT_KEY, Authorization: 'Bearer ' + COUNT_KEY },
          body: JSON.stringify({ p_ep: ep, p_step: step, p_src: cameFrom() }) }).catch(function () {});
      } catch (e) {}
    }
    /* Seconds really watched, so skipping ahead does not count as watching. */
    function look() {
      var n = 0, i;
      if (!(v.duration > 0) || sent.finished) return;
      for (i = 0; i < v.played.length; i++) n += v.played.end(i) - v.played.start(i);
      if (n >= v.duration * 0.5) send('half');
      if (n >= v.duration * 0.9) send('finished');
    }
    v.addEventListener('playing', function () { send('started'); });
    v.addEventListener('timeupdate', look);
    v.addEventListener('ended', look);
  }
  function showPlayer(slot, s) {
    var base = '/assets/show/' + s.file, q = '?v=' + s.v;
    var f = document.createElement('div'), v = document.createElement('video'), t = document.createElement('track'), b = document.createElement('button');
    f.className = 'mv-frame'; f.setAttribute('data-no-listen', '');
    v.preload = 'none'; v.setAttribute('playsinline', '');
    v.poster = base + '.webp' + q; v.setAttribute('aria-label', "Hustlin' Weekly: " + s.t);
    t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = base + '.vtt' + q;
    v.src = base + '.mp4' + q; v.appendChild(t);
    showCount(v, s.ep);
    b.type = 'button'; b.className = 'sw-play'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5v19L21 12z"/></svg>';
    b.setAttribute('aria-label', 'Watch ' + s.t);
    b.addEventListener('click', function () {
      document.querySelectorAll('.mv-frame video').forEach(function (o) { if (o !== v) o.pause(); });
      b.remove(); v.controls = true; v.focus();
      var p = v.play(); if (p) p.catch(function () {});
    });
    f.appendChild(v); f.appendChild(b); slot.textContent = ''; slot.appendChild(f);
  }
  /* Share buttons right under the player (Adam, 2026-12-27). Phones get their own share sheet; everyone can copy
     the link. It opens show.html at that episode. Plain links, no outside scripts. */
  function shareRow(slot, s) {
    var url = 'https://hustlin.org/show.html#e' + s.ep, text = "Hustlin' Weekly: " + s.t, e = encodeURIComponent;
    var row = document.createElement('div'); row.className = 'sw-share'; row.setAttribute('data-no-listen', '');
    function add(tag, label) { var b = document.createElement(tag); b.textContent = label; if (tag === 'button') b.type = 'button'; row.appendChild(b); return b; }
    function link(label, href) { var a = add('a', label); a.href = href; if (href.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; } }
    if (navigator.share) {
      add('button', 'Share this episode').addEventListener('click', function () { navigator.share({ title: text, url: url }).catch(function () {}); });
    } else {
      var l = add('span', 'Share this episode:'); l.className = 'sw-lbl';
    }
    var c = add('button', 'Copy link'); c.setAttribute('aria-live', 'polite');
    c.addEventListener('click', function () {
      function say(x) { c.textContent = x; setTimeout(function () { c.textContent = 'Copy link'; }, 2200); }
      function ask() { window.prompt('Copy this link:', url); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { say('Copied'); }, ask); else ask();
    });
    if (!navigator.share) {
      link('Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + e(url));
      link('X', 'https://twitter.com/intent/tweet?text=' + e(text) + '&url=' + e(url));
      link('Email', 'mailto:?subject=' + e(text) + '&body=' + e('Watch it free: ' + url));
    }
    slot.insertAdjacentElement('afterend', row);
  }
  function showVideo() {
    var sec = document.getElementById('hp-show'), slot = document.getElementById('hp-show-video');
    var s = showsOut()[0], note = document.getElementById('hp-show-note');
    if (!sec || !slot || !s) return;
    css();
    document.getElementById('hp-show-title').textContent = s.t;
    if (note) note.textContent = (s.min ? s.min + ' minutes, about ' : 'About ') + s.mb + ' MB of data. Adam, Nina and Alfonso are AI characters. Education, not financial advice.';
    showPlayer(slot, s); shareRow(slot, s);
    sec.hidden = false;
  }
  function showList() {
    var box = document.getElementById('show-list');
    if (!box) return;
    css(); box.textContent = '';
    showsOut().forEach(function (s, i) {
      var a = document.createElement('section'), p = document.createElement('p'), h = document.createElement('h2'), v = document.createElement('div'), n = document.createElement('p');
      a.className = 'nh-card'; a.id = 'e' + s.ep;
      p.className = 'sw-when';
      p.textContent = (i ? '' : 'Newest \u00b7 ') + 'Episode ' + s.ep + ' \u00b7 ' + new Date(s.from).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
      h.textContent = s.t; n.className = 'sw-note'; n.textContent = (s.min ? s.min + ' minutes, about ' : 'About ') + s.mb + ' MB of data.' + (i ? ' Prices, rates and deadlines were right that week.' : '');
      a.appendChild(p); a.appendChild(h); a.appendChild(v); a.appendChild(n); box.appendChild(a);
      showPlayer(v, s); shareRow(v, s);
    });
    var hit = /^#e\d+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if (hit) hit.scrollIntoView();
  }
  function introVideo() {
    var sec = document.getElementById('hp-intro'), slot = document.getElementById('hp-intro-video'), v = VIDEOS.intro;
    if (!sec || !slot) return false;
    if (!v) return true;
    css();
    sec.hidden = false;
    /* The picture is ours. YouTube loads only once the video is nearly on screen. */
    var go = function () { addPlayer(slot, v); };
    if (!('IntersectionObserver' in window)) { go(); return true; }
    var o = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { o.disconnect(); go(); } }, { rootMargin: '150px' });
    o.observe(slot);
    return true;
  }

  /* ---------------------------------------------------------------- wiring */
  var shown = null;
  function close() {
    var old = document.querySelector('.mv'); if (old) old.remove();
  }
  function sync() {
    var mod = document.querySelector('.course-main .module.cs-visible');
    if (mod === shown && (!mod || mod.querySelector('.mv') || mod.hasAttribute('data-mv-none'))) return;
    close(); shown = mod;
    var k = stageKey(); if (!mod) return;
    var key = k ? k + '-' + mod.id : guideKey(mod), v = VIDEOS[key], body = mod.querySelector('.mod-body');
    if (!body || !v) { mod.setAttribute('data-mv-none', ''); return; }
    css();
    var box = document.createElement('div'); box.className = 'mv'; body.insertBefore(box, body.firstChild);
    addPlayer(box, v);
  }
  function start() {
    showVideo(); showList();
    if (introVideo() || helpVideos()) return;
    new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pagehide', close);
    sync();
  }
  window.HFY_VIDEO = { sync: sync, videos: VIDEOS, shows: SHOWS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
