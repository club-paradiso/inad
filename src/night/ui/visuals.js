// Local icons, engraved wordmark, prop sheet and the CCTV passage sequence.
const paths={
  sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  gear:'M2 6H12M16 6H22M2 12H5M9 12H22M2 18H14M18 18H22M12 4V8H16V4ZM5 10V14H9V10ZM14 16V20H18V16Z',
  guide:'M4 20V4H18V17H6Q2 19 6 21H19M8 8H14M8 12H12',
  talk:'M2 4H22V17H10L5 21V17H2ZM7 10H8M12 10H13M17 10H18',
  file:'M2 5H9L12 8H22V20H2ZM2 11H22',
  camera:'M2 7H15V18H2ZM15 11L22 7V18L15 14Z',
  pair:'M4 5H9V19H4ZM15 5H20V19H15ZM12 3V21',
  plus:'M5 12H19M12 5V19',check:'M3 12L9 18L21 5',
  clear:'M5 5L19 19M5 19L19 5',arrow:'M3 12H21M14 5L21 12L14 19',
  stamp:'M3 21H21M4 17V14L10 12L9 6C8 1 16 1 15 6L14 12L20 14V17Z',
  pin:'M6 4H18M8 4V11L5 14H19L16 11V4M12 14V22',
  passport:'M5 3H19V21H5ZM8 17H16M8 10A4 4 0 1 0 16 10A4 4 0 1 0 8 10',
  plane:'M2 14L10 9V4Q12 0 14 4V9L22 14V16L14 14V19L16 21H8L10 19V14L2 16Z',
  back:'M10 5L3 12L10 19M3 12H21',
  phone:'M5 3L9 2L11 8L8 10Q10 14 14 16L16 13L22 15L21 19Q19 22 15 21Q5 17 3 8Q2 4 5 3Z',
  moon:'M20 15A9 9 0 1 1 10 3A7 7 0 0 0 20 15'
};
export const icon=id=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
export const prop=(item)=>`<span class="prop ${item}" aria-hidden="true"></span>`;
// People met after the first night come with the week's own file (ui/week.js), which adds `cast`.
export const cast={figure:()=>'',thing:()=>'',drawn:new Set()};
export const sprite=(face,pose=false)=>typeof face==='number'?
  `<i class="portrait ${face<3?'east':'west'} ${pose?'pose':''}" style="--col:${face%3*50}%" aria-hidden="true"></i>`:
  `<i class="portrait cast ${pose?'pose':''}" aria-hidden="true">${cast.figure(face)}${cast.drawn.has(face)?`<img class="drawn" alt="" src="art/cast/${face}.webp">`:''}</i>`;
export const logo=`<svg class="word" role="img" aria-label="INAD" viewBox="0 0 394 116" fill="currentColor">
<path d="M0 0H32V116H0ZM44 0H75L108 60V0H138V116H109L74 54V116H44ZM183 0H224L262 116H227L204 31L180 116H145ZM270 0H343L373 29V88L344 116H270ZM303 28V88H329L340 76V40L329 28Z" fill-rule="evenodd"/>
<path fill="#f8b362" d="M204 68L217 109L204 102L191 109Z"/>
<path d="M384 0h10v8h-10zM384 17h10v8h-10zM384 34h10v8h-10zM384 51h10v8h-10zM384 68h10v8h-10zM384 85h10v8h-10zM384 102h10v8h-10z" opacity=".65"/>
</svg>`;
