function drawBoard(div, gameboard, shipsRevealed) {
    div.innerHTML = '';
    for(const square of gameboard.getBoard()) {
        const space = document.createElement('div');
        space.id = square.position;
        space.classList.add("space");

        const state = gameboard.getSquareState(square, shipsRevealed);
        if(state !== 'empty') {
            space.classList.add(state)
        }
        div.append(space)
    }
}

export { drawBoard }