import { Gameboard } from './Gameboard'

test('Gameboard is an array', () => {
    const gameboard = new Gameboard();
    expect(Array.isArray(gameboard.getBoard())).toBe(true);
});

test('Gameboard is an array of length 100', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getBoard().length).toBe(100);
});

test('The first space is A1', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getBoard()[0].position).toBe('A1');
});

test('The eleventh space is B1', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getBoard()[10].position).toBe('B1');
});

test('A1 is the first space', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getSpaceIndex('A1')).toBe(0);
});

test('J10 is the last space', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getSpaceIndex('J10')).toBe(gameboard.getBoard().length-1);
});