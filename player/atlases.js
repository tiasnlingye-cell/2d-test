// Shared 112px cells. Erin's supplied sheet has a fourth row of side-walk frames.
const characterCellSize=112;
function atlasCell(column, row) {
  return [column*characterCellSize,row*characterCellSize,characterCellSize,characterCellSize];
}

const characterAtlases=Object.fromEntries(Object.keys(CHARACTERS).map(form=>[
  form,
  makeSheet('player/art/'+form+'/sprites.webp',characterCellSize*4,characterCellSize*(form==='erin' ? 4 : 3))
]));
const erinLeftWalk=Array.from({length:4},(_,column)=>atlasCell(column,3));
const idleCells={front:atlasCell(0,0),side:atlasCell(1,0),back:atlasCell(2,0)};
const walkCycles={
  side:Array.from({length:4},(_,column)=>atlasCell(column,1)),
  front:[atlasCell(2,2),idleCells.front],
  back:[atlasCell(3,2),idleCells.back]
};
const attackCells=[atlasCell(3,0),atlasCell(0,2),atlasCell(1,2)];

function characterView(dx,dy) {
  if (Math.abs(dx)>=Math.abs(dy)) return 'side';
  return dy<0 ? 'back' : 'front';
}
