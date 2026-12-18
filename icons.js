const paths={
 gcp:'M6 19h12a4 4 0 1 0 0-8 7 7 0 0 0-14-1 5 5 0 0 0 2 9zm2-8a4 4 0 0 0-4-1',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3m-6 16 3-3 3 3M3 11l4-2-1-4m12 14-1-4 4-2M3 13l4 2-1 4m12-14-1 4 4 2',
 dbt:'M3 3c7 0 5 5 9 5s2-5 9-5c0 7-5 5-5 9s5 2 5 9c-7 0-5-5-9-5s-2 5-9 5c0-7 5-5 5-9S3 10 3 3z',
 nosql:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
 ops:'M2 12h5l3-8 4 16 3-8h5',
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 bank:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 mock:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6',
 trend:'M4 20v-8m6 8V4m6 16V9m5 11H2',
 bookmark:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9.1 9.1 0 1 0 20.8 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20m0-16-1.5 1.5m-13 13L4 20',
 target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l6-6m0 0V3l3-2v3h3l-3 3z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 shuffle:'M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q3 0 5-3m4-6q2-3 5-3h2m-3-3 3 3-3 3',
 play:'M6 4.5q0-2 1.8-1l12 7.5q1.6 1 0 2L7.8 20.5Q6 21.5 6 19.5Z',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
 close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 tick:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6',
 repeat:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 flash:'M13 2 3 14h8l-1 8 11-13h-9z',
 pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM15 5l4 4',
 db:'M3 6a9 3.5 0 1 1 18 0 9 3.5 0 1 1-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
 model:'M9 2h6v5H9zM2 17h7v5H2zM15 17h7v5h-7zM12 7v5M5 17v-5h14v5',
 etl:'M2 4h20l-7.5 9v6l-5 2v-8z',
 design:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 stream:'M12 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M8 8V6m0 12v-2m4-6 4-2m-4 6 4 2M10.5 3.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m0 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m0 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 git:'M6 3v12m3 3a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M18 9q0 9-9 9',
 behavior:'M21 11a9 8 0 0 1-9 8q-2 0-4-.7L3 21l1-6A9 8 0 1 1 21 11ZM8 10h8m-8 4h5',
 quality:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-6',
 quiz:'M4 5h16v16H4zM9 3h6v4H9zM8 13l3 3 5-5'
};
function icon(k,size=19,solid=false){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" fill="'+(solid?'currentColor':'none')+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
}
const logos={
 sql:'<g fill="#3877ee"><ellipse cx="16" cy="7.5" rx="11" ry="4.5"/><path d="M5 11c5 4.4 17 4.4 22 0v5c0 6-22 6-22 0zM5 19c5 4.4 17 4.4 22 0v5c0 6-22 6-22 0z"/></g>',
 python:'<path fill="#3475a6" d="M15.8 2Q8.6 2 8.6 6v3h8v1H6.8Q2 10 2 17q0 6 4.4 6H8v-4q0-4 4-4h7.8q3.6 0 3.6-3.6V6q0-4-7.6-4"/><path transform="rotate(180 16 16)" fill="#ffcc38" d="M15.8 2Q8.6 2 8.6 6v3h8v1H6.8Q2 10 2 17q0 6 4.4 6H8v-4q0-4 4-4h7.8q3.6 0 3.6-3.6V6q0-4-7.6-4"/><g fill="white"><circle cx="12.5" cy="6" r="1.45"/><circle cx="19.5" cy="26" r="1.45"/></g>',
 spark:'<path d="M1 22 12 14 6 10 15 10 20 1 22 11 31 14 23 18 22 29 15 21 2 28 13 17 17 17 20 22 20 16 25 14 20 13 19 8 17 13 13 13 16 15Z" fill="#ef6419"/>',
 aws:'<text x=".6" y="19" font-family="Arial,sans-serif" letter-spacing="-1" font-size="18" font-weight="600" fill="#222f42">aws</text><path d="M3 22q12 8 24 0m-3-1 5-.5-1 4" stroke="#ff9600" stroke-linecap="round" fill="none" stroke-width="1.9"/>',
 air:['#ec3752','#23baf2','#12bd8b','#1573c5'].map((c,i)=>'<path transform="rotate('+(90*i)+' 16 16)" fill="'+c+'" d="M16 16L4 4Q12 1 19 5Z"/>').join('')+'<circle cx="16" cy="16" r="2" fill="#163348"/>',
 delta:'<path d="M3 9l13-6 13 6-13 6zM3 14v3l13 6 13-6v-3M3 21v2l13 6 13-6v-2" stroke="#fc472f" fill="none" stroke-width="2.5"/>',
 azure:'<path d="M11 3h10L12 29H2Z" fill="#1788d7"/><path d="M21 3 30 29H20L10 20h8l1 1L14 6z" fill="#24b7f3"/>',
 pandas:'<path stroke="#19104f" stroke-width="3.6" d="M6 10v15M13 3v9m0 4v7M19 9v7m0 4v9m7-22v15"/><path stroke="#ffbc17" stroke-width="3" d="M13 13v2"/><path stroke="#eb4774" stroke-width="3" d="M19 17v2"/>'
};
const colors=['#3974fa','#3377b0','#ed6d21','#ee911b','#8952dc','#00a789','#db4c80','#12accc','#ef542e','#465470','#6849ad','#108fee','#2b9980','#ed6638','#cb5bb0','#4584fe','#1aace5','#f26a31','#35a96b','#8e5bdb'];
function logo(t,s=30){
 let c=colors[Object.keys(topics).indexOf(t)];
 return '<span class="logo" style="--c:'+c+'">'+(logos[t]?'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 32 32">'+logos[t]+'</svg>':icon(t,s*.9))+'</span>';
}
const fire='<svg width="20" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 1c1 5-3 7-4 9l-2-4C4 10 1 12 3 17a9 9 0 0 0 18-3c0-4-2-7-4-8l-1 4C16 6 13 3 11 1Z" fill="#ff7837"/><path d="M12 11q0 3-3 5c-4 8 10 8 7 1-1-3-4-6-4-6" fill="#ffcb4b"/></svg>';