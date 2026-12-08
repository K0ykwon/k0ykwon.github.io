export function outcomeWeights(winningHistories, nonWinningHistories, extraWin=false) {
  const extra=extraWin?1:0;
  return {
    history: {wins:winningHistories+extra,total:winningHistories+nonWinningHistories+extra},
    board: {wins:1+extra,total:2+extra},
  };
}

function coastLab(root, signal) {
  root.classList.add('research-lab','localized-demo');
  root.innerHTML=`
    <p class="demo-kicker">Interactive lab · hypothetical histories</p>
    <p>Pick one candidate move. A and B are two different terminal boards it can reach. Vary the number of paths to each, then try adding a genuinely new winning board. Watch which denominator changes.</p>
    <fieldset class="lab-controls">
      <legend>Change the continuations</legend>
      <label class="lab-slider"><span>Histories to board A (win)</span><input data-win type="range" min="1" max="8" step="1" value="2"><output data-win-value aria-hidden="true"></output></label>
      <label class="lab-slider"><span>Histories to board B (no win)</span><input data-non-win type="range" min="1" max="8" step="1" value="1"><output data-non-win-value aria-hidden="true"></output></label>
      <label class="lab-check"><input data-extra type="checkbox"> Add a distinct winning board C (one new history)</label>
      <div class="lab-buttons"><button type="button" data-duplicate>Duplicate a path to A</button><button type="button" data-reset>Reset</button></div>
    </fieldset>
    <div class="lab-panels lab-boards">
      <div class="lab-panel"><h3>Board A · Win</h3><p data-paths-a></p><div class="lab-paths" data-tokens-a aria-hidden="true"></div></div>
      <div class="lab-panel"><h3>Board B · No win</h3><p data-paths-b></p><div class="lab-paths" data-tokens-b aria-hidden="true"></div></div>
      <div class="lab-panel" data-board-c hidden><h3>Board C · Win</h3><p>1 history reaches this board.</p><div class="lab-paths" aria-hidden="true"><i></i></div></div>
    </div>
    <div class="lab-panels lab-ratios">
      <div class="lab-panel"><h3>Equal weight per history</h3><p data-by-history></p><div class="lab-meter" aria-hidden="true"><i data-meter-history></i></div></div>
      <div class="lab-panel"><h3>Equal weight per terminal board</h3><p data-by-board></p><div class="lab-meter" aria-hidden="true"><i data-meter-board></i></div></div>
    </div>
    <p class="lab-takeaway">Duplicating a move history never adds a new terminal board. Adding board C does, so it changes the board-weighted fraction too.</p>
    <p class="demo-caption">Each token stands for one hypothetical history. These exact fractions illustrate the scoring rule, not experimental outcomes or a model of opponent play.</p>
    <span class="lab-announcement" data-announcement role="status"></span>`;
  const q=selector=>root.querySelector(selector);
  const win=q('[data-win]'), nonWin=q('[data-non-win]'), extra=q('[data-extra]'), duplicate=q('[data-duplicate]');
  const paths=n=>`${n} ${n===1?'history reaches':'histories reach'} this board.`;
  const fraction=({wins,total})=>`${wins}/${total} = ${(100*wins/total).toFixed(1)}%`;
  const draw=(announce=false)=>{
    const a=Number(win.value), b=Number(nonWin.value);
    q('[data-win-value]').textContent=String(a);
    q('[data-non-win-value]').textContent=String(b);
    q('[data-paths-a]').textContent=paths(a);
    q('[data-paths-b]').textContent=paths(b);
    q('[data-tokens-a]').innerHTML='<i></i>'.repeat(a);
    q('[data-tokens-b]').innerHTML='<i></i>'.repeat(b);
    q('[data-board-c]').hidden=!extra.checked;
    duplicate.setAttribute('aria-disabled',String(a>=Number(win.max)));
    const {history,board}=outcomeWeights(a,b,extra.checked);
    q('[data-by-history]').textContent=fraction(history);
    q('[data-by-board]').textContent=fraction(board);
    q('[data-meter-history]').style.width=`${100*history.wins/history.total}%`;
    q('[data-meter-board]').style.width=`${100*board.wins/board.total}%`;
    if(announce)q('[data-announcement]').textContent=`By histories, ${fraction(history)}. By distinct terminal boards, ${fraction(board)}.`;
  };
  for(const control of [win,nonWin]){
    control.addEventListener('input',()=>draw(),{signal});
    control.addEventListener('change',()=>draw(true),{signal});
  }
  extra.addEventListener('change',()=>draw(true),{signal});
  duplicate.addEventListener('click',()=>{
    if(Number(win.value)>=Number(win.max))return;
    win.stepUp();
    draw(true);
  },{signal});
  q('[data-reset]').addEventListener('click',()=>{
    win.value='2'; nonWin.value='1'; extra.checked=false;
    draw(true);
  },{signal});
  draw();
}

export const DEMOS={'coast-outcomes-lab':coastLab};
