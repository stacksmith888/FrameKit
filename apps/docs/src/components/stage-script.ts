// Sizes ScaledStage markup that React hasn't taken over (yet): server HTML that is shown as is,
// such as the playground's static web preview (see playground/ui/Island.tsx). ScaledStage
// measures its width in JavaScript, so its server markup starts hidden at scale 0; this inline
// script, run right after that markup, does the same measuring without React. Plain module
// (not "use client"), so server pages can inline the string.
export const STAGE_SCRIPT = `(function(){
document.querySelectorAll("[data-stage-width]").forEach(function(el){
  var w=+el.getAttribute("data-stage-width"),inner=el.firstElementChild;if(!w||!inner)return;
  function fit(){var s=el.getBoundingClientRect().width/w;if(s){inner.style.transform="scale("+s+")";inner.style.visibility="visible";}}
  fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(el);
});
})();`;
