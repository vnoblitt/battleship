import "./styles.css";
import { Ship } from "./Ship.js"
import { Gameboard } from "./Gameboard.js"

const content = document.getElementById('content');

const carrier = new Ship(5)

console.log(carrier.hits)

for(let i = 0; i < 3; i++) carrier.hit()

console.log(carrier.hits)
console.log(carrier.isSunk())

