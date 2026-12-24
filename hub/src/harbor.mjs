// A stylized view of the Hampton Roads waterfront. All artwork is decorative.
export const harbor = `<svg class="harbor" viewBox="0 0 660 200" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#bcbafa"/><stop offset=".46" stop-color="#e9d6f5"/><stop offset=".72" stop-color="#ffdfc7"/></linearGradient>
  <linearGradient id="tide" x2=".1" y2="1"><stop stop-color="#c4b9ef"/><stop offset="1" stop-color="#938fe3"/></linearGradient>
  <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff9d1"/><stop offset="1" stop-color="#ffb575"/></linearGradient>
  <linearGradient id="mist"><stop stop-color="#eeedff"/><stop offset=".1" stop-color="#eeedff" stop-opacity=".95"/><stop offset=".49" stop-color="#eeedff" stop-opacity="0"/></linearGradient>
  <path id="gull" d="M0 0q6 1 9 6 1-6 9-8-6 3-8 11H8Q5 3 0 0"/>
  <g id="crane" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
    <path d="M-14 0l11-53h6L15 0M-10-15H10M-6-31H7M-4-47l9-19M-46-43l52-27 15 27M-49-44h74v4h-74zM-39-44v14m4-14v14"/>
    <path fill="currentColor" d="M-41-29h8v2h-8zM7-50h12v10H7zM-7-41H7v6H-7z"/>
  </g>
  <g id="tower">
    <path fill="#494684" d="M-8 0l3-96 3-2v98zm10 0v-98l3 2L9 0zM-6-89h12v4H-6zm1 24h10v4H-5zm-1 23H6v4H-6z"/>
    <path fill="#7672bc" d="M-8 0l3-96 1-1-1 97zm10 0v-98l2 1L5 0z"/>
    <path fill="#3f417f" d="M-10-6h21V0h-21z"/>
    <path stroke="#514c91" stroke-width="1" d="M3-96v-6"/>
  </g>
</defs>
<path fill="url(#sky)" d="M0 0h660v200H0z"/>
<circle cx="439" cy="96" r="54" fill="#ffe3cf" opacity=".29"/>
<circle cx="439" cy="96" r="44" fill="url(#sun)"/>
<path fill="#fff5eb" opacity=".63" d="M204 72h73q-5-6-19-5-12-10-23 0-17-1-31 5m99-41h116q-9-6-33-5-22-16-40-2-10-4-20 3-13 0-23 4m151 51h89q-16-5-25-5-12-9-27-1-13-1-37 6m130-47h105V15q-22 0-32 8-17-1-26 7zM282 95h122l-73-4zm92 11h102l-74-3z"/>
<path fill="#ac9fda" d="M7 148V116l71-1 54 8 54-6 10 5 60-2 31-4 33 5 12-2 13 3 14-2 8 3 23-3 17 3 30 4 35-5 55-1 34 4 85-19 40 14v32z"/>
<path fill="#998dce" d="M89 143v-18h61v-6h7v5h18v-8h25v-6h10v9h16v-6h6V98h10v-7h9v26h6V98h10v12h8v-7h9v17h12v-11h14v12h23v-6h10v6h15v-12h7v6h8v10h21v-5h5v6h29v-2h21v-3h32v-6h24v-16h14v10h11v-9h8v8h8V98h7v21h10v-15h6v-6h10v11h35v-9h52v45z"/>
<g color="#8b82c1"><use href="#crane" transform="translate(309 140) scale(.62)"/><use href="#crane" transform="translate(268 140) scale(.43)"/></g>
<g color="#625da2"><use href="#crane" transform="translate(607 144) scale(1.21)"/><use href="#crane" transform="translate(646 144) scale(.88)"/></g>
<path fill="#6e6bb0" d="M0 142v-12h113v-6h27v8h53v-8h26v9h14v-6h44v5h54v3h39v-5h27v2h76v-6h49v-7h25v8h14v-6h11v7h22v-8h42v-6h30v29z"/>
<path fill="url(#tide)" d="M0 141h660v59H0z"/>
<path fill="#ffdfc1" opacity=".85" d="M388 142h99l-36 2 29 2-62 2 39 2-28 2-24-2h-27l35-4zm13 12h77l-40 3zm-29 8h73l-27 2zm27 8h38l-17 2zm34 8h47l-23 2z"/>
<g stroke="#575193" fill="none">
  <path stroke-width="2" d="M41 126q110-2 164-45c42 35 109 46 155 29 66-26 96-56 145-66 42 9 86 71 180 69"/>
  <path opacity=".85" stroke-width="1.1" d="M103 121v23m15-26v24m16-29v27m15-31v29m15-36v34m14-40v39m13-44v42m28-42v38m13-30v28m14-21v19m14-14v12m16-9v7m17-5v4m61-7v5m13-10v10m15-17v16m15-24v24m15-32v32m16-41v41m17-51v51m18-60v61m18-69v71m14-76v76m28-69v71m16-62v62m16-50v51m16-41v41m16-31v33m17-24v25m17-17v18m18-12v13m18-8v10"/>
</g>
<use href="#tower" transform="translate(205 144) scale(.65)"/>
<use href="#tower" transform="translate(505 147) scale(1.05)"/>
<path fill="#464787" d="M0 147q190-22 330-33 153-11 330 4v7c-125-11-217-13-330-7Q154 133 0 153z"/>
<path stroke="#9489cb" stroke-width="1.2" fill="none" d="M0 147q190-22 330-33 153-11 330 4"/>
<path fill="#484681" d="M96 137v10h5v-10zm57-6v14h5v-14zm106-11v24h5v-24zm52-4v26h5v-26zm55-2v28h5v-28zm57-3v32h6v-32zm144 4v31h7v-31zm57 4v30h7v-30z"/>
<g fill="#504883"><use href="#gull" transform="translate(303 62) scale(.75) rotate(-12)"/><use href="#gull" transform="translate(328 54) scale(1.04) rotate(12)"/><use href="#gull" transform="translate(357 65) scale(.58)"/><use href="#gull" transform="translate(545 39) scale(.62) rotate(-14)"/></g>
<path fill="#6562ad" opacity=".7" d="M12 147h196l-23 3 48 2-33 3 122 3-34 3H12zm455-1h193v15l-106-4 48-4-77-1-35-2 19-1zm-127 31h44l-21 2zm-123-12h98l-29 3zm207 23h42l-28 2zm124-9h76l-58 3zm-32-18h66l-32 2z"/>
<g fill="#3c3b79">
  <path d="M478 161h52l7-5h74l4 4h34l-21 16H498zM592 154v-11h22v11zM597 143v-5h9v5zM601 139v-12h1v12z"/>
  <path fill="#595592" d="M509 160v-7h17v7zm20-2v-8h15v6h-8l-4 2zm18-3v-9h19v9zm22 0v-8h20v8z"/>
  <path stroke="#fbb793" stroke-width="2" d="M495 172h138"/>
  <path d="M363 161l-5 5h-28l-6-5zM345 130l-1 29h-15z"/>
  <path fill="#fff3ee" d="M348 136l12 23h-12z"/>
</g>
<path fill="#5855a5" opacity=".6" d="M483 177h158l-43 3 25 2-106 1 39 3-39 1-20-5zm-165-8h49l-20 2zm251 22h87l-56 2zm-348-7h125l-64 2z"/>
<path fill="#fff" opacity=".52" d="M199 171h117l-23 2zm179 12h80l-30 2zm-108 9h80l-41 2zm188-2h52l-20 2zm106-3h99v1zm-347-39h130l-81 2zm154 8h36l-6 2z"/>
<path fill="url(#mist)" d="M0 0h660v200H0z"/>
</svg>`;
