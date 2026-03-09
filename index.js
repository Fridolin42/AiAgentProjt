const TikTakToe = require("./src/TikTakToe")
const TTTAgent = require("./src/TTTAgent")
const prompt = require("prompt-sync")({sigint: true})

const agent1 = new TTTAgent()
const agent2 = new TTTAgent()

async function train() {
    let firstPlayer = 0
    let secondPlayer = 0

    for (let _ = 0; _ < 100000; _++) {
        process.stdout.write(`${_} ${firstPlayer} ${secondPlayer}\r`)
        const game = new TikTakToe()
        while (game.running) {
            // game.print()
            if (game.player === 1) agent1.action(game, true)
            else agent2.action(game, true)
        }
        const epsilon = 0.2
        if (!game.victory) {
            await agent1.train(1, 0.5, epsilon)
            await agent2.train(1, 0.5, epsilon)
        } else if (game.player > 0) {
            firstPlayer++
            await agent1.train(5, 0.5, epsilon)
            await agent2.train(-5, 0.5, epsilon)
        } else {
            secondPlayer++
            await agent2.train(5, 0.5, epsilon)
            await agent1.train(-5, 0.5, epsilon)
        }
    }
    await TTTAgent.save("models/ttt")
}

// train().then(() => {
TTTAgent.loadModel("models/ttt").then(() => {
    const game = new TikTakToe()
    while (game.running) {
        if (game.player === 1) {
            console.log()
            console.log("Player: " + game.player)
            game.print()
            const x = prompt("X-Koordinate: ")
            const y = prompt("Y-Koordinate: ")
            game.play(x, y)
        } else {
            agent1.action(game, false)
        }
    }
    if (!game.victory) console.log("No victory")
    else console.log("The winner is " + game.player)
})