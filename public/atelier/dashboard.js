

'use strict';
const symbols={"home":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","layout-dashboard":"<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/>","list":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","heart-handshake":"<path d=\"M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762\"/>","inbox":"<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>","mail-open":"<path d=\"M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z\"/><path d=\"m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10\"/>","calendar-clock":"<path d=\"M16 14v2.2l1.6 1\"/><path d=\"M16 2v4\"/><path d=\"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5\"/><path d=\"M3 10h5\"/><path d=\"M8 2v4\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>","chart-no-axes-combined":"<path d=\"M12 16v5\"/><path d=\"M16 14v7\"/><path d=\"M20 10v11\"/><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\"/><path d=\"M4 18v3\"/><path d=\"M8 14v7\"/>","castle":"<path d=\"M10 5V3\"/><path d=\"M14 5V3\"/><path d=\"M15 21v-3a3 3 0 0 0-6 0v3\"/><path d=\"M18 3v8\"/><path d=\"M18 5H6\"/><path d=\"M22 11H2\"/><path d=\"M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9\"/><path d=\"M6 3v8\"/>","book-heart":"<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M8.62 9.8A2.25 2.25 0 1 1 12 6.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z\"/>","graduation-cap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","file-up":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M12 12v6\"/><path d=\"m15 15-3-3-3 3\"/>","user-round":"<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","orbit":"<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\"/><path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/>","dices":"<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","notebook-pen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","moon-star":"<path d=\"M18 5h4\"/><path d=\"M20 3v4\"/><path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","flower":"<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5\"/><path d=\"M12 7.5V9\"/><path d=\"M7.5 12H9\"/><path d=\"M16.5 12H15\"/><path d=\"M12 16.5V15\"/><path d=\"m8 8 1.88 1.88\"/><path d=\"M14.12 9.88 16 8\"/><path d=\"m8 16 1.88-1.88\"/><path d=\"M14.12 14.12 16 16\"/>","list-checks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","flower-2":"<path d=\"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M12 10v12\"/><path d=\"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z\"/><path d=\"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z\"/>","badge":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/>","arrow-right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","link":"<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","settings-2":"<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","cat":"<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z\"/><path d=\"M8 14v.5\"/><path d=\"M16 14v.5\"/><path d=\"M11.25 16.25h1.5L12 17l-.75-.75Z\"/>","menu":"<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>","calendar-days":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","trees":"<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\"/><path d=\"M7 16v6\"/><path d=\"M13 19v3\"/><path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\"/>","house":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","dot":"<circle cx=\"12.1\" cy=\"12.1\" r=\"1\"/>","arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","flask-conical":"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>","activity":"<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>","message-circle-heart":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/><path d=\"M7.828 13.07A3 3 0 0 1 12 8.764a3 3 0 0 1 5.004 2.224 3 3 0 0 1-.832 2.083l-3.447 3.62a1 1 0 0 1-1.45-.001z\"/>","arrow-up-right":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","mails":"<path d=\"M17 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 1-1.732\"/><path d=\"m22 5.5-6.419 4.179a2 2 0 0 1-2.162 0L7 5.5\"/><rect x=\"7\" y=\"3\" width=\"15\" height=\"12\" rx=\"2\"/>","lock-keyhole":"<circle cx=\"12\" cy=\"16\" r=\"1\"/><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 10 0v3\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","share":"<path d=\"M12 2v13\"/><path d=\"m16 6-4-4-4 4\"/><path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/>","rows":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 12h18\"/>","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>","mail":"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","pause":"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>","calendar-range":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M16 2v4\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/><path d=\"M17 14h-6\"/><path d=\"M13 18H7\"/><path d=\"M7 14h.01\"/><path d=\"M17 18h.01\"/>","calendar-check":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"m9 16 2 2 4-4\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","undo-2":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>","shield-check":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","reply":"<path d=\"M20 18v-2a4 4 0 0 0-4-4H4\"/><path d=\"m9 17-5-5 5-5\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","donut":"<path d=\"M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","calendar":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/>","file":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/>"};

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function icon(k,n=18){if(!symbols[k])console.warn('missing symbol',k);return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[k]||''}</svg>`}
const menu=[
 ['home','會員總覽','layout-dashboard'],['list','會員名單','users'],['care','需要關心','heart-handshake'],['inbox','分享提問','mail-open'],['renew','續約提醒','calendar-clock'],
 ['analytics','使用分析','chart-no-axes-combined'],['garden','莊園探索','castle'],
 ['coach','陪跑筆記','book-heart'],['practice','學員練習','graduation-cap'],['quiz','心理測驗上傳','file-up'],['classic','原權限後台','settings-2'],['center','會員中心','user-round'],['homeSite','回到官網','home']
];
const labels={active:'使用中',pending:'等待開通',expired:'已到期',suspended:'已暫停'};
const tools=['塔羅抽牌','靈擺','星骰','覺察卡','直覺練習','七日筆記','星盤探索','療癒小房間','心理測驗'];
const tIcons=['layers','orbit','dices','sun','eye','notebook-pen','moon-star','flower','list-checks'];
const rooms=['宮廷畫廊','玻璃花園廳','玫瑰拱廊','睡蓮水榭','紫藤茶座','私人書房','占卜師會客室'];
const cats=['感情','工作','人際','自我成長','生活'];
const pal=['#a55465','#c89358','#809b89','#8784aa','#ac8068','#db908e','#8699b1','#9d745c','#c8a5aa'];

const DAY=86400000;
const asDate=x=>new Date(new Date(x).getTime()+8*3600000).toISOString();
const dayAt=x=>Date.parse(asDate(x).slice(0,10)+'T00:00:00Z');
let today0=dayAt(Date.now());
const ago=x=>x?(today0-dayAt(x))/DAY:null;
const timeAt=x=>x?asDate(x).slice(11,16):'';
const at=x=>({d:ago(x.day||x.at),time:timeAt(x.at)});
const sumCounts=rows=>rows.reduce((sum,e)=>sum+(e.n??1),0);
const featureIds=['tarot','pendulum','astro-dice','awareness','intuition','journal','astrology','healing','quizzes'];
const featureName=id=>tools[featureIds.indexOf(id)]||'其他工具';
const oldAdmin='/zola-admin/classic';
const links={coach:'/zola-admin/coaching',practice:'/zola-admin/practice',quiz:'/zola-admin/quizzes',center:'/account',classic:oldAdmin,traffic:'/zola-admin/traffic',entry:'/zola-admin/latest-entry',homeSite:'/'};
const api='/api/atelier/admin', membershipApi='/api/membership/admin';
let db={members:[],topics:[]},busy=false;
const handles=new Map();
function handle(id){
 if(!handles.has(id))handles.set(id,handles.size+1);
 return handles.get(id);
}
const typeName={activated:'已開通',extended:'已延長',suspended:'已暫停',restored:'已恢復',expired:'已到期',created:'新增會員',updated:'更新資料',deleted:'移除'};
function historyLabel(x){
 if(x.note==='student')return x.student?'設為學員':'取消學員';
 if(x.note==='coaching')return x.coaching?'設為陪跑中':'結束陪跑';
 return (typeName[x.action]||'異動')+(x.months?' '+Number(x.months)+' 個月':'');
}
function mailStatus(m){
 if(!m.last_email_at)return '尚無通知';
 const k=({activated:'開通信',extended:'延長信',expiry_reminder:'到期提醒'})[m.last_email_kind]||'通知';
 const s=({sending:Date.now()-Date.parse(m.last_email_at)>600000?'狀態不明':'寄送中',sent:'已寄出',failed:'沒有寄出'})[m.last_email_status]||'狀態不明';
 return k+' · '+s+' · '+day(ago(m.last_email_at),true);
}
function toMember(m,a){
 const own=k=>(a[k]||[]).filter(x=>String(x.memberId)===String(m.id));
 const asEvent=x=>({...at(x),tool:featureName(x.feature),n:Number(x.n)||1});
 const mkShare=x=>({...at(x),id:String(handle('q'+x.id)),uuid:x.id,tool:featureName(x.feature),q:x.q,draw:x.draw,reflection:x.reflection,consent:x.consent,topic:x.topic||'未分類',read:x.read,reply:x.reply,repliedAt:x.repliedAt});
 const draft=k=>own('drafts').find(x=>x.kind===k)?.draft;
 const status=Object.hasOwn(labels,m.effective_status)?m.effective_status:'pending';
 return {id:handle('m'+m.id),uuid:m.id,name:m.full_name?.trim()||m.email?.split('@')[0]||'尚未填寫姓名',email:m.email||'',line:m.line_id||'',birth:m.birthday?String(m.birthday).slice(0,10):'未提供',
 status,student:!!m.is_student,coach:!!m.is_coaching,note:m.admin_note||'',trial:Number(m.trial_used||0),mail:mailStatus(m),lastLogin:m.last_login_at?day(ago(m.last_login_at),true)+' '+timeAt(m.last_login_at):'尚無紀錄',
 joined:ago(m.created_at),activated:ago(m.access_starts_at),expires:m.access_expires_at?-ago(m.access_expires_at):null,
 events:own('events').map(asEvent).sort(newer),shares:own('shares').map(mkShare).sort(newer),
 rooms:own('rooms').filter(x=>rooms.includes(x.room)).map(x=>({...at(x),room:x.room})).sort(newer),
 favorites:own('favorites').filter(x=>rooms.includes(x.room)).map(x=>({...at(x),title:x.title,room:x.room})).sort(newer),
 contacts:own('contacts').map(x=>({...at(x),uuid:x.id,kind:x.kind,label:x.label,interval:Number(x.interval),note:x.note,expiry:x.expiry?-ago(x.expiry):null})).sort(newer),
 history:own('history').map(x=>({...at(x),description:historyLabel(x)})).sort(newer),careDraft:draft('care'),renewDraft:draft('renew')};
}
async function request(url,body){
 const res=await fetch(url,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',redirect:'error',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(25000)});
 const json=await res.json().catch(()=>null);
 if(!res.ok||!json){
 const detail=typeof json?.error==='string'&&/[\u3400-\u9fff]/.test(json.error)?json.error:null;
 throw Object.assign(new Error(detail||({401:'請從會員中心重新登入。',403:'僅限管理員查看。',404:'找不到這筆資料，請重新整理。'})[res.status]||'服務暫時無法使用，請稍後再試。'),{status:res.status});
 }
 return json;
}
async function loadData(){
 // Fetch sequentially: both routes perform authenticated identity sync and the legacy schema is lazy.
 const {members}=await request(membershipApi);
 const a=await request(api);
 if(![members,a.events,a.shares,a.rooms,a.contacts,a.favorites,a.topics].every(Array.isArray))throw new Error('資料不完整');
 today0=dayAt(Date.now());
 const people=members.filter(m=>m.role==='member').map(m=>toMember(m,a));
 const self=a.selfTest?toMember({id:a.selfTest.memberId,full_name:'管理員驗證',created_at:Date.now(),effective_status:'active'},a.selfTest):null;
 db={members:people,topics:a.topics.map(e=>({...e,d:ago(e.day),n:Number(e.n)})),self,updated:timeAt(Date.now())};
 if(ui.p==='member'&&!member(ui.id)) {ui=start('list');trail=[]}
}
function locked(e){
 hide();db={members:[],topics:[]};ui=start();trail=[];handles.clear();
 for(const el of ['#sidebar','#foot','#top'])$(el).replaceChildren();
 $('#main').innerHTML=`<div class="wrap"><section class="panel"><h1>會員後台</h1><p class="hint">${esc(e.status?e.message:'會員資料暫時無法讀取，請重新整理。')}</p><div class="flex actions"><button class="btn primary" onclick="refresh()">重新整理</button><button class="btn" onclick="go('center')">會員中心</button><button class="btn" onclick="go('classic')">原權限後台</button></div></section></div>`;
}
function pending(on){
 busy=on;document.body.setAttribute('aria-busy',String(on));
 for(const s of ['#main','#top','#foot','#sidebar','#modal'])$(s).inert=on;
}
async function refresh(msg=''){
 if(busy)return;
 pending(true);
 try{await loadData();hide();render();if(msg)toast(msg)}
 catch(e){locked(e)}finally{pending(false)}
}
async function update(body,msg,url=api,after){
 if(busy)return;
 pending(true);
 let sent=false;
 try{
 const result=await request(url,body);
 sent=true;
 await loadData();
 hide();render();
 if(after)after();
 const mail={sent:'，已寄出通知信',failed:'，但寄信失敗',disabled:'，未設定寄信',skipped:'，未重複寄信'};
 if(msg)toast(msg+(mail[result.email]||''));
 }catch(e){
 if(sent||[401,403,404,409].includes(e.status)){
 locked(sent?{status:503,message:'變更已送出，但清單未更新。請重新整理確認，避免重複操作。'}:e)
 }else toast(e.status?e.message:'未確認儲存結果，請重新整理後再確認。')
 }finally{pending(false)}
}
function guide(){
 show('後台說明',`<div class="stack"><p>台灣時間 · ${day(0,true)} ${db.updated} 更新</p><p>同一工具 10 分鐘內合併計次。活動按天彙整，時間為當日該工具最後一次計次。會員驗證時間另外列出。</p><p>使用紀錄不包含私密內容。只顯示會員主動分享的提問與選填內容，撤回時一併移除回覆。主題統計須另行同意。</p><p>關心草稿和處理紀錄僅供管理員使用。需要時可複製文字，自行傳送。</p><div class="flex"><button class="btn primary" onclick="refresh('資料已更新')">更新資料</button><button class="btn" onclick="go('classic')">原權限後台</button><button class="btn" onclick="go('homeSite')">回到官網</button><button class="btn" onclick="verifyPanel()">檢查資料連線</button></div></div>`)
}
function verifyPanel(){
 const t=db.self;
 if(!t)return toast('沒有測試權限');
 show('管理員驗證',`<div class="stack"><p>僅顯示目前管理員的驗證紀錄，不列入會員人數、統計與提醒。可從會員中心分享一則測試提問。</p>
 ${t.events.length?timeline(t.events):empty('尚無測試活動')}
 ${t.shares.map(s=>shortQuestion({...s,m:t})).join('')||empty('尚無測試提問')}
 <div class="flex"><button class="btn" onclick="go('center')">會員中心</button><button class="btn" onclick="update({action:'selfTest'},'已建立驗證紀錄',api,verifyPanel)">新增測試活動及提問</button>
 <button class="btn" onclick="confirmBox('清除驗證紀錄','只清除由後台自動產生的管理員測試紀錄。',()=>update({action:'clearTest'},'已清除驗證紀錄',api,verifyPanel))">清除自動測試</button></div></div>`)
}

const member=id=>db.members.find(m=>m.id===Number(id)), active=()=>db.members.filter(m=>m.status==='active');
function day(d=0,full=false){if(d===null||d===undefined)return '—';let x=new Date(today0-d*DAY);return (full?x.getUTCFullYear()+'/':'')+(x.getUTCMonth()+1)+'/'+x.getUTCDate()}
function dateText(d){return d===0?'今天':d===1?'昨天':day(d)}
function ts(e){return e?dateText(e.d)+' '+e.time:'尚無紀錄'}
function relativeDays(n){return n===0?'今天':n===1?'昨天':n+' 天前'}
function until(n){return n===null?'尚未開通':n===0?'今天到期':n<0?'已到期 '+(-n)+' 天':'剩 '+n+' 天'}
const newer=(a,b)=>a.d-b.d||b.time.localeCompare(a.time);
const visits=m=>[...m.events,...m.rooms].sort(newer);
const last=m=>visits(m)[0];
const shares=(ms=db.members)=>ms.flatMap(m=>m.shares.map(s=>({...s,m}))).sort(newer);
const unread=()=>shares().filter(q=>!q.read);
const contactDone=(m,kind)=>m.contacts.some(e=>e.kind===kind&&e.d<e.interval&&(kind!=='renew'||e.expiry===m.expires));
const careAge=m=>Math.max(0,Math.min(last(m)?.d??m.joined,m.activated??m.joined));
const careGroup=m=>!last(m)?'none':careAge(m)>=30?'30':careAge(m)>=14?'14':'7';
const candidates=()=>active().filter(m=>careAge(m)>=7).sort((a,b)=>careAge(b)-careAge(a));
const cares=()=>candidates().filter(m=>!contactDone(m,'care'));
const expiring=()=>active().filter(m=>m.expires!==null&&m.expires>=0&&m.expires<=14).sort((a,b)=>a.expires-b.expires);
const renewals=()=>expiring().filter(m=>!contactDone(m,'renew'));
function careReason(m){return last(m)?careAge(m)+' 天無使用紀錄':'開通後無紀錄'}
const renewGroup=m=>m.expires<=3?'3':m.expires<=7?'7':'14';
const navName=p=>menu.find(i=>i[0]===p)?.[1]||'會員檔案';
function tag(t,c=''){return `<span class="tag ${c}">${esc(t)}</span>`}
function avatar(m,size=''){return `<span aria-hidden="true" class="av a${(m.id-1)%8} ${size}">${esc(m.name.slice(-1))}</span>`}
function status(m){return tag(labels[m.status],m.status)}
function names(m,info='',sz=''){return `<span class="person">${avatar(m,sz)}<span class="who"><strong>${esc(m.name)}</strong>${info?`<small>${esc(info)}</small>`:''}</span></span>`}
function empty(title,txt='',ico='flower-2'){return `<div class="blank">${icon(ico,29)}<strong>${esc(title)}</strong>${txt?`<small>${esc(txt)}</small>`:''}</div>`}
const count=(n)=>n>0?`<span class="badge">${n}</span>`:'';
function pgHead(name,actions='',sub=''){return `<div class="sectionhead"><div><h2>${name}</h2>${sub?`<p class="hint">${sub}</p>`:''}</div>${actions}</div>`}
function linkButton(txt,action,ico='arrow-right'){return `<button class="link" onclick="${action}">${txt} ${icon(ico,15)}</button>`}
function allBtn(p){return linkButton('查看全部',`go('${p}')`)}
function countPills(items,selected,fn){return `<div class="pills">${items.map(([key,txt,n])=>`<button aria-pressed="${selected===key}" onclick="${fn}('${key}')">${txt}${n!==undefined?`<i>${n}</i>`:''}</button>`).join('')}</div>`}
function opts(items,selected){return items.map(i=>{const [v,t]=Array.isArray(i)?i:[i,i];return `<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(t)}</option>`}).join('')}
let toastTimer;
function toast(txt){clearTimeout(toastTimer);const t=$('#flash');($('#modal').open?$('#modal'):document.body).appendChild(t);t.textContent=txt;t.classList.add('on');toastTimer=setTimeout(()=>t.classList.remove('on'),3200)}
function show(title,body,wide=false){
 const dlg=$('#modal');document.body.appendChild($('#flash'));dlg.className=wide?'wide':'';dlg.innerHTML=`<div class="dhead"><h2 id="modalTitle">${esc(title)}</h2><button class="round" aria-label="關閉視窗" onclick="hide()">${icon('x',21)}</button></div><div class="dmain">${body}</div>`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function hide(){document.body.appendChild($('#flash'));$('#modal').close();$('#modal').replaceChildren()}
const start=(p='home')=>({p,id:null,tab:'overview',sort:'status',filter:'all',query:'',range:30,topic:'all',tool:'all',room:-1,from:null});
let ui=start(),trail=[];
function route(next,remember=true){
 hide();if(remember)trail.push({ui:{...ui},y:window.scrollY});
 if(trail.length>30)trail.shift();ui=next;render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});
}
function go(p,filter='all',other={}){if(Object.hasOwn(links,p)){window.top.location.href=links[p];return}route({...start(p),filter,...other})}
function back(){let prev=trail.pop();route(prev?.ui||start(),false);window.scrollTo(0,prev?.y||0)}
function openMember(id,tab='overview'){if(id===db.self?.id)return verifyPanel();if(member(id))route({...start('member'),id,tab})}
function changeTab(tab){ui.tab=tab;ui.range=30;ui.month=0;ui.filter='all';ui.room=-1;ui.query='';ui.topic='all';render();window.scrollTo(0,0)}
function filt(key){ui.filter=key;render()}
function badgeFor(key){return key==='inbox'?unread().length:key==='care'?cares().length:key==='renew'?renewals().length:0}
function menuHTML(){return menu.map(([p,n,k],idx)=>`${[0,5,7].includes(idx)?`<p class="navhead">${idx===0?'會員管理':idx===5?'數據與探索':'教學與內容'}</p>`:''}<button class="navitem" ${(ui.p==='member'?'list':ui.p)===p?'aria-current="page"':''} onclick="go('${p}')">${icon(k,19)}${n}${count(badgeFor(p))}</button>`).join('')}
function brand(){return `<button class="brand" onclick="go('home')" aria-label="回到會員總覽"><span class="crest"></span><b>ZOLACOCO</b><small>—　T A R O T　—</small></button>`}
function guideBtn(){return `<button class="round" aria-label="後台說明與連線檢查" title="後台說明與連線檢查" onclick="guide()">${icon('settings-2',19)}</button>`}
function showMenu(){show('會員管理',`<nav>${menuHTML()}</nav><div class="line"></div><button class="navitem" onclick="guide()">${icon('settings-2')}後台說明與連線檢查</button>`)}
function nav(){
 $('#sidebar').innerHTML=brand()+`<nav>${menuHTML()}</nav><div class="railfoot"><span class="cat"></span><div><b>Zola</b><small>管理員</small></div>${guideBtn()}</div>`;
 $('#top').innerHTML=`<button aria-label="開啟選單" class="round" onclick="showMenu()">${icon('menu',22)}</button>${brand()}${guideBtn()}`;
 $('#foot').innerHTML=[['home','總覽','layout-dashboard'],['list','會員','users'],['care','關心','heart-handshake'],['inbox','提問','mail-open'],['menu','更多','menu']].map(([p,n,k])=>`<button ${ui.p===p||(p==='list'&&ui.p==='member')?'aria-current="page"':''} onclick="${p==='menu'?'showMenu()':`go('${p}')`}">${icon(k,21)}${n}${badgeFor(p)?'<i></i>':''}</button>`).join('')
}

function confirmBox(title,txt,act,label='確認'){
 show(title,`<p>${esc(txt)}</p><div class="actions end"><button class="btn" onclick="hide()">取消</button><button id="confirm" class="btn primary">${esc(label)}</button></div>`);
 $('#confirm').onclick=()=>{hide();act()}
}

function header(){
 let isHome=ui.p==='home';
 return `<header class="pagehead ${isHome?'welcome':''}">${isHome?'<div class="landscape" aria-hidden="true"><span class="trees"></span><span class="house"></span><span class="hedge"></span><span class="hedge second"></span></div>':''}
 <div class="kicker">${isHome?`${icon('calendar-days',15)}${new Intl.DateTimeFormat('zh-TW',{year:'numeric',month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Taipei'}).format(new Date())}`:`<button class="link" onclick="back()">${icon('arrow-left',16)}返回</button><span class="pipe"></span>${ui.p==='member'?'會員管理':'Zolacoco Tarot'}`}</div>
 <div class="pagetitle"><h1>${navName(ui.p)}</h1><button class="demo" onclick="refresh('已更新會員資料')">${icon('calendar-clock',14)}更新資料<span> · ${db.updated}</span></button></div>
 ${isHome?`<p class="summary">今天有 <button onclick="go('care')">${cares().length} 位會員</button> 需要關心，<button onclick="go('inbox','unread')">${unread().length} 則提問</button> 待閱讀。</p>`:''}</header>`
}
function stats(){
 let mo=active().filter(m=>last(m)?.d<30).length;
 const tiles=[
 ['users','全部會員',db.members.length,'list','all','共 '+active().length+' 位會籍有效'],
 ['activity','近 30 天活躍',mo,'list','live','有效會員的 '+Math.round(100*mo/Math.max(1,active().length))+'%'],
 ['message-circle-heart','未讀提問',unread().length,'inbox','unread','共 '+shares().length+' 則分享'],
 ['calendar-clock','即將到期',expiring().length,'renew','upcoming','未來 14 天內']
 ];
 return `<div class="metrics">${tiles.map(([i,n,v,p,f,s],j)=>`<button class="metric" onclick="go('${p}','${f}')"><span class="tile i${j}">${icon(i,23)}</span><span class="metricbody"><span>${n}</span><b>${v}</b><small>${s}</small></span>${icon('arrow-up-right',15)}</button>`).join('')}</div>`
}
function dashboard(){
 return stats()+`<div class="twocol homegrid"><section class="panel">${pgHead(icon('heart-handshake',21)+'需要關心的會員'+count(cares().length),allBtn('care'))}
 <div class="list">${cares().slice(0,4).map(m=>`<button class="row shortcare" onclick="openMember(${m.id})">${names(m,last(m)?'上次使用 '+day(last(m).d):'開通 '+careAge(m)+' 天')}${tag(careReason(m),careGroup(m)==='30'?'red':careGroup(m)==='14'?'amber':careGroup(m)==='none'?'lilac':'sand')}${icon('chevron-right',17)}</button>`).join('')||empty('今天的關心清單已完成','可在關心頁查看處理紀錄。','circle-check')}</div></section>
 <section class="panel">${pgHead(icon('mails',21)+'最新分享提問',allBtn('inbox'))}<div class="list">${shares().slice(0,3).map(s=>shortQuestion(s)).join('')||empty('還沒有主動分享的提問')}</div></section></div>
 <div class="twocol plots"><section class="panel">${pgHead('會員使用趨勢',rangeBtns())}${activityChart(db.members,ui.range)}</section>
 <section class="panel">${pgHead('占卜工具使用',linkButton('查看全部',`go('analytics','all',{range:${ui.range}})`))}${toolChart(db.members,ui.range,true)}</section></div>
 <section class="panel">${pgHead(icon('calendar-clock',20)+'續約提醒',allBtn('renew'))}${reminderRows(renewals())}</section>`
}
function render(){
 nav();let view=({home:dashboard,list:memberList,member:profile,care:carePage,renew:renewPage,inbox:inbox,analytics:insights,garden:gardenPage})[ui.p];
 $('#main').innerHTML=`<div class="wrap">${header()}${view()}<footer>${icon('lock-keyhole',13)}限管理員查看<span>·</span><button onclick="go('classic')">原權限後台</button><span>·</span><button onclick="guide()">後台說明</button></footer></div>`;
 document.title=navName(ui.p)+' ｜ Zolacoco 會員後台'
}

function filteredMembers(){
 let clean=s=>s.toLowerCase().replace(/\s+/g,'');
 let f=ui.filter,match=m=>(f==='all'||m.status===f||(f==='live'&&m.status==='active'&&last(m)?.d<30)||(f==='student'&&m.student)||(f==='coach'&&m.coach))&&[m.name,m.line,m.email,m.note].some(k=>clean(k).includes(clean(ui.query)));
 const statusOrder=['pending','active','suspended','expired'];
 const score=m=>({status:statusOrder.indexOf(m.status),expiry:m.expires??1e6,created:m.joined,latest:last(m)?.d??1e5,uses:-sumCounts(m.events.filter(e=>e.d<30)),share:-m.shares.length}[ui.sort]);
 return db.members.filter(match).sort((a,b)=>score(a)-score(b)||(ui.sort==='latest'?(last(b)?.time||'').localeCompare(last(a)?.time||''):a.id-b.id))
}
function updateSearch(v){ui.query=v;$('#rows').innerHTML=table()}
function memberList(){
 const st=[['all','全部',db.members.length],...['active','pending','suspended','expired'].map(k=>[k,labels[k],db.members.filter(m=>m.status===k).length]),['live','近 30 天活躍'],['student','學員'],['coach','陪跑中']];
 return `<section class="panel">${countPills(st,ui.filter,'filt')}
 <div class="toolbar"><label class="search">${icon('search')}<input aria-label="搜尋會員" type="search" placeholder="搜尋姓名、Email、LINE ID 或備註" value="${esc(ui.query)}" oninput="updateSearch(this.value)"></label>
 <select aria-label="會員排序" onchange="ui.sort=this.value;updateSearch(ui.query)">${opts([['status','依狀態排序'],['expiry','依到期日'],['created','依最新申請'],['latest','依最近使用'],['uses','依近 30 天工具次數'],['share','依分享數量']],ui.sort)}</select></div>
 <div id="rows">${table()}</div></section>`
}
function table(){
 let ms=filteredMembers();
 if(!ms.length)return empty('沒有符合的會員','換個關鍵字或調整上方篩選。','search');
 return `<div class="membergrid legend"><span>會員 · ${ms.length} 位</span><span>會籍</span><span>最近使用</span><span>30 天工具次數</span><span>分享提問</span><span>到期日</span><span></span></div>${ms.map(m=>{
 let recent=sumCounts(m.events.filter(e=>e.d<30));
 return `<button class="membergrid memberrow" onclick="openMember(${m.id})">${names(m,[m.coach?'陪跑中':'',m.student?'學員':''].filter(Boolean).join(' · ')||(m.status==='pending'?'體驗 '+m.trial+' / 3 次':m.line))}${status(m)}
 <span class="cell"><small>最近使用</small>${last(m)?relativeDays(last(m).d):'尚無紀錄'}</span><span class="cell"><small>30 天工具</small>${recent} 次</span><span class="cell"><small>分享提問</small>${m.shares.length} 則${m.shares.some(s=>!s.read)?'<i class="newdot"></i>':''}</span>
 <span class="cell">${m.expires!=null?day(-m.expires,true):'—'}</span>${icon('chevron-right',16)}</button>`
 }).join('')}`
}
function profile(){
 let m=member(ui.id),un=m.shares.filter(s=>!s.read).length;
 let tabs=[['overview','使用概況'],['shares','牌面與提問',m.shares.length],['explore','莊園探索'],['notes','關心紀錄',m.contacts.length],['settings','會籍管理']];
 let page=({overview:overview,shares:memberQuestions,explore:memberRooms,notes:contacts,settings:management})[ui.tab];
 return `<section class="panel profile"><div class="flex widegap"><span class="av a${(m.id-1)%8} lg">${esc(m.name.slice(-1))}</span><div class="grow"><div class="flex"><h2>${esc(m.name)}</h2>${status(m)}${m.coach?tag('陪跑中','lilac'):''}${m.student?tag('學員','sand'):''}</div><p class="hint">${m.expires===null?'尚未開通':day(-m.expires,true)+' 到期'} · ${m.status==='pending'?'體驗已用 '+m.trial+'／3 次':'申請於 '+day(m.joined,true)}</p></div>
 <div class="flex actions profileact"><button class="btn" onclick="changeTab('settings')">${icon('settings-2',16)}會籍管理</button><button class="btn primary" onclick="contactBox(${m.id},'care')">${icon('heart',16)}關心會員</button></div></div>
 ${m.note?`<p class="note">${icon('notebook-pen',15)}<span>${esc(m.note)}</span><button class="link" onclick="editNote(${m.id})">編輯</button></p>`:''}
 <div class="tabstrip">${tabs.map(([k,n,num])=>`<button aria-pressed="${ui.tab===k}" onclick="changeTab('${k}')">${n}${num!=null?' '+num:''}${k==='shares'&&un?'<i class="newdot"></i>':''}</button>`).join('')}</div></section>${page(m)}`
}
function overview(m){
 let v=visits(m).filter(e=>e.d<ui.range),e=m.events.filter(ev=>ev.d<ui.range),recent=last(m);
 return `<section class="panel">${pgHead('使用概況',rangeBtns())}
 <div class="summarygrid">${[['最近使用',recent?ts(recent):'尚無紀錄'],['使用天數',new Set(v.map(x=>x.d)).size+' 天'],['工具使用',sumCounts(e)+' 次'],['莊園探索',m.rooms.filter(x=>x.d<ui.range).length+' 次']].map(([t,n])=>`<div><small>${t}</small><strong>${n}</strong></div>`).join('')}</div>
 <p class="hint">最近使用取全部紀錄，其他數字以所選期間計算。同一工具 10 分鐘內合併計次。莊園須由會員中心進入並同意分享，同一空間 10 分鐘內合併計次。</p><p class="hint split">最近帳號驗證　${esc(m.lastLogin)} · 僅代表登入或開啟會員頁面。工具紀錄按日彙整，顯示當天最後計次時間。沒有紀錄不代表未使用。</p></section>
 <div class="twocol"><section class="panel">${pgHead('分享的牌面與提問',linkButton('查看全部',`changeTab('shares')`))}${m.shares.slice(0,2).map(s=>shortQuestion({...s,m})).join('')||empty('尚未分享牌面或提問','工具使用次數會另行記錄，只有會員確認分享的內容才會出現在這裡。','mail')}</section>
 <section class="panel">${pgHead('工具使用分布',tag('近 '+ui.range+' 天'))}${toolChart([m],ui.range,false)}</section></div>
 <section class="panel">${pgHead('使用趨勢',rangeBtns())}${activityChart([m],ui.range)}</section>
 <section class="panel">${pgHead('最近活動',linkButton('莊園探索',`changeTab('explore')`))}${v.length?timeline(v):empty('這段期間沒有使用紀錄','可以切換到更長的統計期間。')}</section>${monthly([m])}`
}
function timeline(v){
 const row=(e)=>`<div class="row tl"><span class="tile i${e.tool?0:2}">${icon(e.tool?tIcons[tools.indexOf(e.tool)]:'castle',17)}</span><span class="grow">${esc(e.tool||e.room)}${e.tool?` · ${e.n} 次`:""}</span><small>${ts(e)}</small></div>`;
 return v.slice(0,5).map(row).join('')+(v.length>5?`<details><summary>更多活動（${v.length-5} 筆）</summary>${v.slice(5).map(row).join('')}</details>`:'')
}
function management(m){
 return `<div class="twocol"><section class="panel">${pgHead('會員資料')}
 <dl>${[['Email',m.email],['LINE ID',m.line],['生日',m.birth],['最近驗證',m.lastLogin],['申請日期',day(m.joined,true)],['體驗紀錄',m.trial+'／3 次'],['郵件紀錄',m.mail||'尚無通知']].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 <div class="line"></div>${pgHead('私人備註',linkButton('編輯備註',`editNote(${m.id})`,'pencil'))}<p class="pre">${esc(m.note)||'尚未加備註'}</p></section>
 <section class="panel">${pgHead('會員權限',status(m))}
 <div class="stack"><p>${m.expires===null?'尚未開通':'原期限　'+day(-m.expires,true)}</p>
 <div class="flex"><select class="grow" aria-label="增加月份" id="months">${opts(Array.from({length:12},(_,i)=>[i+1,(i+1)+' 個月']),1)}</select><button class="btn primary" onclick="changePlan(${m.id},'activate')">${m.status==='active'?'增加月份':'立即開通'}</button></div>
 <div class="flex"><button class="btn" onclick="changePlan(${m.id},'student')">${m.student?'取消學員':'設為學員'}</button><button class="btn" onclick="changePlan(${m.id},'coach')">${m.coach?'結束陪跑':'設為陪跑中'}</button></div>
 <div><button class="btn danger" onclick="changePlan(${m.id},'pause')">${m.status==='suspended'?'恢復原期限':'手動停權'}</button></div>
 <p class="hint">會籍變更直接生效。開通或延長時會沿用原本的通知信設定，學員與陪跑權限各自獨立。</p></div></section></div>
 <section class="panel">${pgHead('會籍操作紀錄')}${m.history.map(v=>`<div class="row"><span class="grow">${esc(v.description)}</span><small>${day(v.d,true)} ${v.time}</small></div>`).join('')||'<p class="hint">尚無會籍調整紀錄。</p>'}</section>`
}
function editNote(id){
 const m=member(id);show('編輯私人備註',`<label>${esc(m.name)} · 僅管理員可見<textarea id="editNote" rows="5" maxlength="500" placeholder="記下適合聯絡的時間或下次想追蹤的事">${esc(m.note)}</textarea></label><div class="actions end"><button class="btn" onclick="hide()">取消</button><button class="btn primary" id="noteOk">儲存備註</button></div>`);
 $('#noteOk').onclick=()=>update({action:'note',memberId:m.uuid,note:$('#editNote').value.trim()},'已更新私人備註',membershipApi)
}
function changePlan(id,kind){

 const m=member(id);
 const n=Number($('#months').value);
 const action=kind==='pause'?(m.status==='suspended'?'restore':'suspend'):kind==='coach'?'coaching':kind;
 const payload={action,memberId:m.uuid};
 if(action==='activate')payload.months=n;
 if(action==='coaching')payload.coaching=!m.coach;
 if(action==='student')payload.student=!m.student;
 const msg={activate:(m.status==='active'?'延長':'開通')+n+' 個月，並依原設定寄送通知信',student:m.student?'取消學員權限':'設為學員',coaching:m.coach?'結束陪跑':'開啟陪跑權限',suspend:'暫停使用權限，保留原期限',restore:'依原期限恢復，過期者仍為已到期'}[action];
 if(!msg)return;
 confirmBox('確認變更正式會籍',m.name+'（'+m.email+'）將'+msg+'。',()=>update(payload,'已更新會籍',membershipApi),'確認變更')

}
function carePage(){
 let all=candidates(),pending=cares(),done=all.filter(m=>contactDone(m,'care')),f=ui.filter;
 let groups=[['all','待關心',pending.length],...['30','14','7','none'].map((k,i)=>[k,['30 天以上','14–29 天','7–13 天','尚無紀錄'][i],pending.filter(m=>careGroup(m)===k).length]),['done','已處理',done.length]];
 let ms=f==='all'?pending:f==='done'?done:pending.filter(m=>careGroup(m)===f);
 return `<div class="notice">${icon('heart-handshake',21)}<span>會籍有效且 7、14、30 天沒有新使用紀錄時，依最長的間隔提醒一次。開通滿 7 天仍無紀錄的會員另列。關心和續約分開追蹤。 ${linkButton("預覽之後的提醒","forecast('care')","calendar-range")}</span></div>
 <section class="panel">${countPills(groups,f,'filt')}${ms.map(m=>followRow(m,'care')).join('')||empty('這一區沒有待辦事項','可以切換其他區間，或查看已處理的會員。','circle-check')}</section>`
}
function renewPage(){
 let all=expiring(),pending=renewals(),done=all.filter(m=>contactDone(m,'renew')),f=ui.filter;
 let groups=[['all','待提醒',pending.length],['upcoming','14 天內全部',all.length],...['3','7','14'].map((k,i)=>[k,['0–3 天','4–7 天','8–14 天'][i],pending.filter(m=>renewGroup(m)===k).length]),['done','已處理',done.length],['expired','已到期',db.members.filter(m=>m.status==='expired').length]];
 let ms=f==='all'?pending:f==='upcoming'?all:f==='done'?done:f==='expired'?db.members.filter(m=>m.status==='expired'):pending.filter(m=>renewGroup(m)===f);
 return `<div class="notice">${icon('calendar-days',20)}<span>會籍到期前 14、7、3 天分階段提醒。每人只列最近的一階，延長後依新期限重新計算。這裡的手動標記不會寄信，不影響原有的到期通知。 ${linkButton("預覽之後的提醒","forecast('renew')","calendar-range")}</span></div><section class="panel">${countPills(groups,f,'filt')}${reminderRows(ms)}</section>`
}
function reminderRows(ms){return ms.map(m=>followRow(m,'renew')).join('')||empty('這個區間沒有續約提醒','延長或處理後，名單會自動更新。','calendar-check')}
function followRow(m,k){
 const r=k==='renew',done=contactDone(m,k),prev=m.contacts.find(e=>e.kind===k);
 return `<div class="row follow"><button class="grow rowleft" onclick="openMember(${m.id})">${names(m,r?'到期 '+day(-m.expires,true):last(m)?'最近使用 '+day(last(m).d):'開通 '+careAge(m)+' 天')}
 ${tag(r?until(m.expires):careReason(m),r?m.expires<=3?'red':'amber':careGroup(m)==='30'?'red':'sand')}${!r&&m.expires<=14?tag(until(m.expires),'amber'):''}</button>
 <div class="flex">${r?`<button class="link" onclick="openMember(${m.id},'settings')">會籍管理</button>`:`<button class="link" onclick="openMember(${m.id})">會員檔案</button>`}
 ${done?`<button class="btn small" onclick="openMember(${m.id},'notes')">${esc(prev.label)} ${icon('chevron-right',14)}</button>`:`<button class="btn small" onclick="contactBox(${m.id},'${k}')">${icon(r?'bell':'heart',15)}${r?'準備提醒':'關心會員'}</button>`}</div></div>`
}
function contactBox(id,kind){
 const m=member(id),r=kind==='renew',draftKey=r?'renewDraft':'careDraft';
 const draft=r?`${m.name}，妳好呀 🌷 ${m.expires<0?"妳的會籍已到期，原期限是":"妳的會籍可以使用到"} ${day(-m.expires,true)}。最近用起來還習慣嗎？如果有想繼續使用的工具，或是想了解續約方式，都可以跟我說喔。`:!last(m)?`嗨，${m.name} 🌷 想問妳第一次打開會員頁面還順利嗎？如果不知道從哪裡開始，我可以陪妳挑一個適合現在心情的練習。`:`${m.name}，最近過得怎麼樣呀？🌷 想來關心一下妳。最近如果有想一起整理的事，或是網站用起來有卡住的地方，都可以慢慢跟我說喔。`;
 show((r?'續約提醒':'關心會員')+' · '+m.name,`<div class="stack"><div class="flex">${r?tag(until(m.expires),'amber'):tag(last(m)?'最近使用 '+day(last(m).d):'尚無紀錄','sand')}<small>LINE ID　${esc(m.line)}</small></div>
 <label>訊息草稿<textarea maxlength="800" rows="4" id="draft">${esc(m[draftKey]??draft)}</textarea></label>
 <div class="flex"><button class="btn small" onclick="copyText('#draft')">${icon('copy',16)}複製文字</button><button class="btn small" id="draftSave">保留草稿</button></div>
 <div class="line"></div><label>處理備註（選填）<input id="log" maxlength="220" placeholder="例如，週末再確認是否需要協助"></label>
 <p class="hint">只記錄處理狀態，不會傳送訊息。標記後可從會員的「關心紀錄」復原。</p>
 <div class="flex end"><button class="btn" id="later">${r&&m.expires<3?'延至到期後':'延後 3 天'}</button><button class="btn primary" id="done">${r?'標記已提醒':'標記已關心'}</button></div></div>`)
 $('#draftSave').onclick=()=>update({action:'draft',memberId:m.uuid,kind,draft:$('#draft').value},'已儲存草稿，沒有傳送訊息');
 function record(later){
 let interval=later?(r&&m.expires>=0?Math.min(3,m.expires+1):3):r?Math.max(1,m.expires-(m.expires>7?7:m.expires>3?3:-1)):careAge(m)<14?14-careAge(m):careAge(m)<30?30-careAge(m):30;
 update({action:'contact',memberId:m.uuid,kind,label:later?'已延後':r?'已提醒':'已關心',interval,note:$('#log').value.trim()},later?'已延至 '+day(-interval)+' 重新檢查':'已記錄，沒有傳送訊息')

 }
 $('#later').onclick=()=>record(true);$('#done').onclick=()=>record(false)
}
async function copyText(sel){
 const el=$(sel);if(!el.value.trim())return toast('請先填寫草稿');
 try{await navigator.clipboard.writeText(el.value);toast('文字已複製，尚未傳送')}catch{el.focus();el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'文字已複製':'已選取文字，請手動複製')}
}
function contacts(m){
 return `<section class="panel">${pgHead('關心與續約紀錄',`<div class="flex"><button class="btn small" onclick="contactBox(${m.id},'care')">關心草稿</button>${m.expires!==null?`<button class="btn small" onclick="contactBox(${m.id},'renew')">續約草稿</button>`:''}</div>`)}
 ${m.contacts.map((e,i)=>`<div class="row"><div class="grow"><strong>${e.kind==='care'?'關心':'續約'} · ${esc(e.label)}</strong><p class="hint">${day(e.d)} 記錄 · ${e.kind==='renew'&&e.expiry!==m.expires?'期限已更新':day(e.d-e.interval)+' 重新檢查'} </p><p class="pre">${esc(e.note)}</p></div><button class="btn small" onclick="undoContact(${m.id},${i})">${icon('undo-2',15)}復原</button></div>`).join('')||empty('還沒有處理紀錄','標記已關心、已提醒或延後後，就會在這裡看到。','heart')}</section>`
}
function undoContact(id,i){const entry=member(id).contacts[i];confirmBox('復原處理狀態','取消這次標記，重新檢查是否符合提醒條件。',()=>update({action:'undo',id:entry.uuid},'已復原處理狀態'),'確認復原')}

// Keep the artwork local. Shared text is editable, never a file name or a URL.
// The deck test verifies every ID against app/tarot-data.ts.
const cardArt = new Map();
['愚人','魔術師','女祭司','皇后','皇帝','教皇','戀人','戰車','力量','隱者','命運之輪','正義','吊人','死神','節制','惡魔','高塔','星星','月亮','太陽','審判','世界'].forEach((name,i)=>{
 cardArt.set(name,'major-'+String(i).padStart(2,'0'));
});
for(const [suit,id] of Object.entries({權杖:'wands',聖杯:'cups',寶劍:'swords',錢幣:'pentacles'})){
 ['一','二','三','四','五','六','七','八','九','十','侍者','騎士','皇后','國王'].forEach((rank,i)=>{
  cardArt.set(suit+rank,id+'-'+String(i+1).padStart(2,'0'));
 });
}
function hasTarot(s){return s.tool===tools[0]&&!!s.draw?.trim()}
function readSpread(s){
 if(!hasTarot(s))return null;
 const lines=s.draw.trim().split(/\r?\n/);
 const header=lines[0].match(/^【塔羅｜([^｜【】]{1,30})｜([^｜【】]{1,40})】$/);
 // Earlier opt-in shares used "牌位 · 牌名、牌位 · 牌名" without a title.
 const rows=header?lines.slice(1):s.draw.trim().split('、');
 if(![1,3].includes(rows.length))return null;
 const cards=[];
 for(const [i,line] of rows.entries()){
  const prefix=(i+1)+'. ';
  if(header&&!line.startsWith(prefix))return null;
  const pair=(header?line.slice(prefix.length):line).match(/^([^\n·]{1,50}) · ([^\n·]{1,12})$/);
  if(!pair||!cardArt.has(pair[2]))return null;
  cards.push({position:pair[1],name:pair[2],id:cardArt.get(pair[2])});
 }
 return {label:header?header[1]+' · '+header[2]:'',cards};
}
function drawPreview(s){
 if(!hasTarot(s))return s.tool===tools[0]?'<span class="share-only">只分享提問，未附牌面</span>':'';
 const spread=readSpread(s);
 if(!spread)return `<span class="card-line plain-result">${esc(s.draw)}</span>`;
 return `<span class="card-line">${spread.label?`<span>${esc(spread.label)}</span>`:''}${spread.cards.map(c=>`<b>${esc(c.name)}</b>`).join('')}</span>`;
}
function drawDetail(s){
 if(!s.draw)return s.tool===tools[0]?'<p class="hint">會員未附上這次的牌面。</p>':'';
 const spread=readSpread(s);
 if(!spread)return `<div class="line"></div><small>會員分享的結果</small><p class="draw pre">${esc(s.draw)}</p>`;
 return `<div class="line"></div><div class="flex"><strong>會員分享的牌面</strong><small>${esc(spread.label)}</small></div>
 <ol class="shared-spread">${spread.cards.map((c,i)=>`<li><img src="/tarot-scenes/${c.id}.webp" alt="" width="110" height="176" onerror="this.hidden=true">
 <b>${esc(c.name)}</b><small>${i+1}. ${esc(c.position)}</small></li>`).join('')}</ol>`;
}

function shortQuestion(s){
 return `<button class="row qrow" onclick="question(${s.m.id},'${s.id}')">${avatar(s.m)}<span class="grow"><span class="flex qname"><strong>${esc(s.m.name)}</strong>${!s.read?'<i class="newdot" aria-label="未讀"></i>':''}<small>${s.tool}</small><small class="push">${ts(s)}</small></span><span class="clamp">${esc(s.q)}</span>${drawPreview(s)}</span>${icon('chevron-right',16)}</button>`
}
function inbox(){return `<div class="notice">${icon('shield-check',21)}<span>只顯示會員主動分享的內容。撤回後，提問與回覆一併移除。${linkButton('更新提問',"refresh()")}</span></div>`+questionList(db.members)}
function memberQuestions(m){
 return questionList([m],m)
}
function questionList(ms,m){
 let all=shares(ms);
 let types=[['all','全部',all.length],['cards','附牌面',all.filter(hasTarot).length],['unread','未讀',all.filter(x=>!x.read).length],['pending','待回覆',all.filter(x=>!x.reply).length],['answered','已回覆',all.filter(x=>x.reply).length]];
 return `<section class="panel">${m?pgHead('主動分享的提問',linkButton('更新提問','refresh()'),'點選提問可看完整牌面、牌位與回覆。列表時間為會員分享時間。'):''}
 ${countPills(types,ui.filter,'filt')}<div class="toolbar"><label class="search">${icon('search')}<input type="search" aria-label="搜尋提問" placeholder="搜尋${!m?'會員、':''}提問或牌面" value="${esc(ui.query)}" oninput="searchShares(this.value)"></label>
 <select aria-label="篩選主題" onchange="ui.topic=this.value;searchShares(ui.query)">${opts([['all','全部分類'],...cats,'未分類'],ui.topic)}</select></div>
 <div id="questions">${questionRows(all)}</div></section>`
}
function searchShares(v){ui.query=v;$('#questions').innerHTML=questionRows(shares(ui.p==='member'?[member(ui.id)]:db.members))}
function questionRows(all){
 let result=all.filter(s=>(ui.filter==='all'||ui.filter==='cards'&&hasTarot(s)||ui.filter==='unread'&&!s.read||ui.filter==='pending'&&!s.reply||ui.filter==='answered'&&s.reply)&&(ui.topic==='all'||ui.topic===s.topic)&&[s.m.name,s.q,s.draw].join(' ').toLowerCase().includes(ui.query.trim().toLowerCase()));
 return result.map(s=>`<article class="questionrow"><div class="flex"><button onclick="openMember(${s.m.id})">${names(s.m,'','sm')}</button>${tag(s.tool,'sand')}${s.topic!=='未分類'?tag(s.topic):''}<small class="push">${ts(s)}</small></div><button class="qtitle" onclick="question(${s.m.id},'${s.id}')"><span class="grow">${!s.read?'<i class="newdot"></i> ':''}${esc(s.q)}${drawPreview(s)}</span>${tag(!s.read?'未讀':s.reply?'已回覆':'待回覆',!s.read?'red':s.reply?'active':'amber')}${icon('chevron-right',17)}</button></article>`).join('')||empty(all.length?'沒有符合的提問':'尚未主動分享',all.length?'請調整篩選條件。':'即使有使用工具，私人提問也不會出現在這裡。','mail-open')
}
function question(id,key){
 const m=db.self?.id===id?db.self:member(id),s=m?.shares.find(x=>x.id===key);if(!s){hide();render();toast('這則分享已移除');return}
 if(!s.read)return update({action:'read',id:s.uuid,read:true},'',api,()=>question(id,key));
 show(hasTarot(s)?'牌面與提問':'分享提問',`<div class="stack">
 <div class="flex"><button onclick="openMember(${m.id},'shares')">${names(m,'查看會員檔案')}</button><small class="push">${ts(s)}</small></div>
 <div class="letter"><div class="flex">${tag(s.tool,'sand')}${s.topic!=='未分類'?tag(s.topic,'red'):''}</div><h3>${esc(s.q)}</h3>
 ${drawDetail(s)}${s.reflection?`<div class="line"></div><small>會員的想法</small><p class="pre">${esc(s.reflection)}</p>`:''}</div>
 <label>${s.reply?'Zola 的回覆':'寫下回覆'}<textarea rows="3" id="reply" maxlength="2000" placeholder="確認後將顯示於對方的會員中心">${esc(s.reply)}</textarea></label>
 <div class="flex end"><button class="btn" id="unread">標記未讀</button><button class="btn primary" id="replySave">${s.reply?'更新回覆':'回覆給會員'}</button></div>
 <small class="hint">${s.consent?'會員同意將主題計入匿名統計。':'只分享給 Zola，未加入主題統計。'}回覆僅顯示在會員中心。${s.repliedAt?"上次回覆 "+day(ago(s.repliedAt),true)+" "+timeAt(s.repliedAt):""}</small>
 </div>`);
 $('#unread').onclick=()=>update({action:'read',id:s.uuid,read:false},'已標記為未讀');
 $('#replySave').onclick=()=>{
 const reply=$('#reply').value.trim();
 if(!reply)return toast('請先輸入回覆');
 if(!window.confirm('確認將這段回覆顯示在 '+m.name+' 的會員中心？'))return;
 update({action:'reply',id:s.uuid,reply},'回覆已儲存至會員中心',api,m===db.self?verifyPanel:null);
 }

}

function rangeBtns(){
 return `<div class="segments" aria-label="統計期間">${[7,30,90].map(n=>`<button aria-pressed="${ui.range===n}" onclick="ui.range=${n};render()">${n} 天</button>`).join('')}</div>`
}
function activityChart(ms,range){
 const indiv=ui.p==='member',days=Array.from({length:range},(_,i)=>range-1-i);
 let data=days.map(d=>{let counts=ms.map(m=>sumCounts(visits(m).filter(e=>e.d===d)));return {d,n:indiv?counts[0]:counts.filter(Boolean).length,hits:counts.reduce((a,b)=>a+b,0)}});
 let max=Math.max(2,...data.map(e=>e.n));if(max%2)max++;
 let points=data.map(({n},i)=>[i*600/(range-1),116-108*n/max]);
 let path=points.map(([x,y],i)=>i?`C ${(points[i-1][0]+x)/2},${points[i-1][1]} ${(points[i-1][0]+x)/2},${y} ${x},${y}`:`M${x},${y}`).join(' ');
 const total=data.reduce((n,e)=>n+e.hits,0);
 let unit=indiv?'活動次數':'每日使用人數',uid=indiv?'my':'all',amt=indiv?'次':'人';
 if(!total)return empty('這段期間沒有活動','可選擇其他期間查看。','calendar-days');
 return `<div class="chartblock"><p class="hint">${unit} · ${day(range-1)} – ${day(0)}<span class="push">共 ${total} 次活動</span></p>
 <div class="plot"><div class="scales"><span>${max}</span><span>${max/2}</span><span>0</span></div>
 <svg aria-hidden="true" viewBox="0 0 600 125" preserveAspectRatio="none">
 <defs><linearGradient id="${uid}fade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#c98486" stop-opacity=".4"/><stop offset="1" stop-color="#f5d8ce" stop-opacity=".12"/></linearGradient></defs>
 ${[8,62,116].map(y=>`<path d="M0 ${y}H600" stroke="#e8dbd3" stroke-dasharray="4 4"/>`).join('')}
 <path d="${path} L600 116 L0 116Z" fill="url(#${uid}fade)"/><path d="${path}" fill="none" stroke="#ae5966" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
 </svg>
 ${data.map(({d,n,hits},i)=>`<button style="--x:${i*100/(range-1)}%;--y:${points[i][1]/1.25}%;width:${100/(range-1)}%" class="plotdot ${range===7?'showdot':''}" aria-label="${day(d)} 有 ${n} ${amt}，開啟當日活動" onclick="showDate(${d})"><span class="balloon ${i<range*.25?'left':i>range*.75?'right':''}">${day(d)} · ${n} ${amt}</span></button>`).join('')}</div>
 <div class="xscale">${Array.from({length:range===7?7:5},(_,i)=>`<small>${day(Math.round((range-1)*(1-i/(range===7?6:4))))}</small>`).join('')}</div></div>`
}
function showDate(d){
 let people=ui.p==='member'?[member(ui.id)]:db.members;
 let rows=people.map(m=>({m,v:visits(m).filter(x=>x.d===d)})).filter(x=>x.v.length);
 show(day(d,true)+' 的活動',rows.map(({m,v})=>`<div class="row"><button class="grow" onclick="openMember(${m.id})">${names(m,sumCounts(v)+' 次活動')}</button>${linkButton('會員檔案',`openMember(${m.id})`)}</div>${timeline(v)}`).join('')||empty('當天沒有活動'))
}
function toolChart(ms,r,short=false){
 let e=ms.flatMap(m=>m.events).filter(v=>v.d<r),n=sumCounts(e);
 if(!n)return empty('尚無工具使用紀錄','可試著切換統計區間。','layers');
 let data=tools.map((t,i)=>({t,i,v:sumCounts(e.filter(x=>x.tool===t))})).sort((a,b)=>b.v-a.v);
 if(short){
 let shortList=[...data.slice(0,3),{t:'其他',v:data.slice(3).reduce((s,t)=>s+t.v,0)}],offset=0;
 return `<div class="donutinner"><div class="donut"><svg viewBox="0 0 100 100" aria-hidden="true">${shortList.map(({v},i)=>{let len=100*v/n;let o=offset;offset+=len;return `<circle cx="50" cy="50" r="41" fill="none" stroke="${['#ad6070','#d6a774','#88a595','#e8d7cb'][i]}" pathLength="100" stroke-width="12" stroke-dasharray="${Math.max(0,len-.65)} 100" stroke-dashoffset="${-o}"/>`}).join('')}</svg><div><b>${n}</b><small>近 ${r} 天</small></div></div><div class="donlegend">${shortList.map(({t,v},i)=>`<button onclick="go('analytics','all',{range:${r},tool:'${i===3?'others':t}'})"><i style="background:${['#ad6070','#d6a774','#88a595','#e8d7cb'][i]}"></i>${t}<strong>${v} 次</strong></button>`).join('')}</div></div>`
 }
 return `<div class="bars">${data.filter(x=>x.v).map(({t,v,i})=>`<button class="barrow" onclick="toolDetail(${i})"><span>${icon(tIcons[i],15)}${t}</span><span class="track"><i style="width:${v/data[0].v*100}%;background:${pal[i]}"></i></span><span>${v} 次</span></button>`).join('')}</div>`
}
function toolDetail(i){
 let people=ui.p==='member'?[member(ui.id)]:db.members, t=tools[i],hits=people.map(m=>({m,v:m.events.filter(e=>e.d<ui.range&&e.tool===t)})).filter(x=>x.v.length).sort((a,b)=>sumCounts(b.v)-sumCounts(a.v));
 show(t+' · 近 '+ui.range+' 天',hits.map(({m,v})=>`<button class="row" onclick="${people.length===1?`showDate(${v[0].d})`:`openMember(${m.id})`}">${names(m,ts(v[0]))}<span class="push">${sumCounts(v)} 次</span>${icon('chevron-right')}</button>`+(people.length===1?timeline(v):'')).join('')||empty('沒有使用紀錄'))
}
function topics(){
 let a=cats.map((t,i)=>({t,i,n:sumCounts(db.topics.filter(x=>x.topic===t&&x.d<ui.range))})).sort((a,b)=>b.n-a.n),n=a.reduce((v,x)=>v+x.n,0);
 return `${pgHead('提問主題分析',tag(n+' 則','active'),'僅納入會員另行同意的主題，按題數統計。')}${n?`<div class="bars">${a.map(x=>`<div class="barrow topic"><span>${x.t}</span><span class="track"><i style="width:${x.n/n*100}%;background:${pal[x.i]}"></i></span><span>${x.n} 則 · ${Math.round(x.n/n*100)}%</span></div>`).join('')}</div><p class="hint">匿名統計不列出個人姓名和提問內容。</p>`:empty('這段期間尚無同意統計的提問')}`
}
function isChosenTool(t){
 if(ui.tool==='all')return true;
 if(ui.tool!=='others')return t===ui.tool;
 const ev=db.members.flatMap(m=>m.events).filter(e=>e.d<ui.range);
 const top=tools.map(name=>({name,n:sumCounts(ev.filter(e=>e.tool===name))})).sort((a,b)=>b.n-a.n).slice(0,3).map(item=>item.name);
 return !top.includes(t)
}
function insights(){
 let ms=db.members,ev=ms.flatMap(m=>m.events).filter(e=>e.d<ui.range),people=ms.filter(m=>last(m)?.d<ui.range),uniqueDays=people.reduce((n,m)=>n+new Set(visits(m).filter(e=>e.d<ui.range).map(e=>e.d)).size,0);
 return `<section class="panel">${pgHead('會員使用趨勢',rangeBtns(),'含全部帳號的工具使用與莊園造訪，同一天同一帳號只算一人。')}
 <div class="summarygrid">${[['有活動帳號',people.length+' 人'],['平均使用天數',(uniqueDays/Math.max(people.length,1)).toFixed(1)+' 天'],['工具使用',sumCounts(ev)+' 次'],['主動分享',shares().filter(s=>s.d<ui.range).length+' 則']].map(([t,v])=>`<div><small>${t}</small><strong>${v}</strong></div>`).join('')}</div>${activityChart(ms,ui.range)}</section>
 <div class="twocol"><section class="panel">${pgHead('工具使用次數',tag('近 '+ui.range+' 天'),'點選工具可查看使用過的會員。')}${toolChart(ms,ui.range)}</section><section class="panel">${topics()}</section></div>
 <section class="panel">${pgHead('各會員使用狀況',`<select class="fit" aria-label="篩選工具" onchange="ui.tool=this.value;render()">${opts([['all','全部工具'],...tools,['others','其他（前三名以外）']],ui.tool)}</select>`)}
 ${ms.map(m=>({m,v:m.events.filter(e=>e.d<ui.range&&isChosenTool(e.tool))})).filter(x=>x.v.length).sort((a,b)=>sumCounts(b.v)-sumCounts(a.v)).map(({m,v})=>`<button class="row" onclick="openMember(${m.id})">${names(m,ts(v[0]))}<small class="push">${new Set(v.map(e=>e.d)).size} 天</small><strong>${sumCounts(v)} 次</strong>${icon('chevron-right',16)}</button>`).join('')||empty('這段期間沒有符合的活動')}</section>${monthly(ms)}`
}
function gardenPage(){return garden(db.members)}
function memberRooms(m){return garden([m],m)}
function roomImg(i){return `<span class="roomimg r${i}"></span>`}
function garden(ms,m=null){
 const i=ui.room,all=ms.flatMap(person=>person.rooms.map(r=>({...r,m:person}))).sort(newer);
 const fav=ms.flatMap(person=>person.favorites.map(r=>({...r,m:person}))).sort((a,b)=>a.d-b.d);
 const favorites=fav.filter(r=>i<0||r.room===rooms[i]),vis=all.filter(r=>i<0||r.room===rooms[i]);
 return `<section class="panel">${pgHead(m?'莊園足跡':'七個空間',tag(new Set(all.map(v=>v.room)).size+' / 7 已造訪','active'),`已同意分享的造訪 ${all.length} 次 · 收藏 ${fav.length} 幅作品。由會員中心進入並同意分享後開始記錄，同一空間 10 分鐘內合併計次。`)}
 <div class="gallery">${rooms.map((r,j)=>{let v=all.filter(x=>x.room===r);
 return `<button class="space ${!v.length?'virgin':''}" aria-pressed="${j===i}" onclick="ui.room=ui.room===${j}? -1:${j};render()">${roomImg(j)}<span><strong>${r}</strong><small>${!v.length?'還沒造訪':m?`${v.length} 次 · ${day(v[0].d)}`:`${new Set(v.map(x=>x.m.id)).size} 人 · ${v.length} 次`}</small></span></button>`}).join('')}</div>
 ${i>=0?`<div class="actions">${tag(rooms[i],'red')}${linkButton('清除篩選','ui.room=-1;render()','x')}</div>`:''}</section>
 <div class="twocol"><section class="panel">${pgHead('收藏畫作',tag(favorites.length+' 幅'))}${favorites.map(f=>`<button class="row fav" onclick="${m?'artDetail('+m.id+','+m.favorites.indexOf(m.favorites.find(x=>x.title===f.title&&x.room===f.room))+')':`openMember(${f.m.id},'explore')`}">${icon('bookmark',18)}<span class="grow"><strong>${esc(f.title)}</strong><small>${m?'':esc(f.m.name)+' · '}${f.room} · ${day(f.d)}</small></span>${icon('chevron-right',16)}</button>`).join('')||empty('還沒有收藏畫作','','bookmark')}</section>
 <section class="panel">${pgHead('造訪紀錄',tag(vis.length+' 次'))}<div class="visitlist">${vis.map(v=>`<button class="row" onclick="${m?'showDate('+v.d+')':`openMember(${v.m.id},'explore')`}">${names(v.m,v.room,'sm')}<small class="push">${ts(v)}</small>${icon('chevron-right',15)}</button>`).join('')||empty('沒有造訪紀錄','','castle')}</div></section></div>`
}

function monthly(ms){
 const opt=ui.month||0,dt=new Date(today0);
 let monthData=Array.from({length:4},(_,idx)=>{
  const start=(today0-Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()-idx,1))/DAY;
  const end=Math.max(0,(today0-Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()-idx+1,0))/DAY);
  const dates=Array.from({length:start-end+1},(_,i)=>start-i);
  const log=ms.flatMap(m=>visits(m).map(e=>({...e,person:m.id}))).filter(e=>e.d>=end&&e.d<=start);
  let days=new Set(log.map(e=>e.d)).size;
  return {start,end,dates,log,days,month:dt.getUTCMonth()+1-idx}
 })[opt];
 let {start,end,log,days,month,dates}=monthData;
 let activePeople=new Set(log.map(e=>e.person)).size,toolCount=sumCounts(log.filter(x=>x.tool));
 let tiles=dates.map(d=>{
 let hits=sumCounts(log.filter(e=>e.d===d));
 return `<button class="datebox level${Math.min(hits,4)}" ${hits?'':'disabled'} aria-label="${day(d)}　${hits} 次活動" onclick="showDate(${d})"><span>${day(d).split('/')[1]}</span>${hits?`<small>${hits} 次</small>`:''}</button>`
 }).join('');
 return `<section class="panel monthview">${pgHead('每月使用日曆',`<select aria-label="切換統計月份" class="fit" onchange="ui.month=+this.value;render()">${opts([0,1,2,3].map(i=>[i,new Intl.DateTimeFormat('zh-TW',{year:'numeric',month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()-i,1)))]),opt)}</select>`,`${day(start)} 至 ${day(end)} · ${ms.length>1?activePeople+' 位會員，':''}共使用 ${days} 天，工具 ${toolCount} 次，造訪莊園 ${log.filter(x=>!x.tool).length} 次。`)}
 <div class="calendar">${[...'一二三四五六日'].map(n=>`<small>${n}</small>`).join('')}${'<i></i>'.repeat((new Date(today0-start*DAY).getUTCDay()+6)%7)}${tiles}</div><p class="hint">點選有顏色的日期可看當天活動。沒有留下使用紀錄的日子以淺色顯示。</p></section>`
}
function forecast(k,d=3){
 let r=k==='renew',ms=active().filter(m=>m.expires>=d&&!m.contacts.some(c=>c.kind===k&&c.d+d<c.interval&&(!r||m.expires===c.expiry))&&(r?m.expires-d<=14:careAge(m)+d>=7)).sort((a,b)=>r?a.expires-b.expires:careAge(b)-careAge(a));
 let expired=active().filter(m=>m.expires<d);
 show('預覽提醒日期',`<div class="stack"><p>假設會員沒有新增活動或續約，以下是 ${day(-d,true)} 的${r?'續約':'關心'}提醒。這個預覽不會改動資料。</p>${countPills([['1','隔天'],['3','3 天後'],['7','7 天後'],['14','14 天後'],['30','30 天後']],String(d),'forecastChange')}
 <div>${ms.map(m=>`<button class="row" onclick="openMember(${m.id})">${names(m)}<span class="push">${tag(r?until(m.expires-d):last(m)?(careAge(m)+d)+' 天無使用紀錄':'開通後無紀錄','amber')}</span>${icon('chevron-right',15)}</button>`).join('')||empty('這天暫無提醒')}</div>
 ${expired.length?`<small>屆時已到期，另列於「已到期」的會員有 ${expired.map(m=>esc(m.name)).join('、')}。</small>`:''}</div>`,true);
 $('#modal').dataset.preview=k
}
function forecastChange(d){forecast($('#modal').dataset.preview,+d)}

function artDetail(id,index){
 let m=member(id),f=m.favorites[index],r=rooms.indexOf(f.room);
 show('收藏紀錄',`<div class="stack"><span class="roomimg detail r${r}" role="img" aria-label="${f.room}"></span><h3>${esc(f.title)}</h3><p>${esc(m.name)} 於 ${day(f.d,true)} 在${f.room}收藏。封面顯示的是收藏地點。</p>${linkButton('查看當天活動',`showDate(${f.d})`)}</div>`)
}

$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}});
$('#modal').addEventListener('close',()=>{if(!$('#modal').open){document.body.appendChild($('#flash'));$('#modal').replaceChildren()}});

// Drop private snapshots on navigation and revalidate on return.
window.addEventListener('pagehide',()=>{hide();db={members:[],topics:[]};$('#main').replaceChildren()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden && !busy && !$('#modal').open && db.updated)refresh();
});
refresh();
