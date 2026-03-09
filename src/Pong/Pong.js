const PongGame = require(`./PongGame.js`)
const PongAgent = require(`./PongAgent.js`)

const ai1 = new PongAgent()
const ai2 = new PongAgent()

let game = new PongGame(ai1, ai2, true, true)
