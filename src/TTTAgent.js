const tf = require("@tensorflow/tfjs-node");

module.exports = class TTTAgent {
    static model = null

    static initializeModel() {
        if (TTTAgent.model != null) return
        TTTAgent.model = tf.sequential()
        TTTAgent.model.add(tf.layers.dense({units: 24, activation: "relu", inputShape: [10]}))
        TTTAgent.model.add(tf.layers.dense({units: 18, activation: "relu"}))
        TTTAgent.model.add(tf.layers.dense({units: 9, activation: "softmax"}))
        TTTAgent.model.compile({optimizer: "adam", loss: "categoricalCrossentropy"})
    }

    static async loadModel(path) {
        TTTAgent.model = await tf.loadLayersModel("file://" + path + "/model.json")
    }

    static async save(path) {
        await TTTAgent.model.save("file://" + path)
    }

    constructor() {
        TTTAgent.initializeModel()
        this.buffer = {inputs: [], outputs: [], indices: []}
    }

    async train(reward, discount) {
        for (let i = 0; i < this.buffer.outputs.length; i++) {
            const output = this.buffer.outputs[i]
            const add = [0, 0, 0, 0, 0, 0, 0, 0, 0]
            add[this.buffer.indices[i]] = reward * Math.pow(discount, this.buffer.outputs.length - i)
            const addTS = tf.tensor1d(add)
            this.buffer.outputs[i] = output.add(addTS)
        }
        await TTTAgent.model.fit(tf.concat(this.buffer.inputs), tf.concat(this.buffer.outputs), {epochs: 1, verbose: 0})
        this.buffer.inputs = []
        this.buffer.outputs = []
        this.buffer.indices = []
    }

    action(game, train = false, epsilon = 1 / 12) {
        const input = tf.tensor2d([game.inputVector()], [1, 10])
        let output = TTTAgent.model.predict(input)

        while (true) {
            let maxIndex
            if (!train || Math.random() > epsilon) maxIndex = output.argMax(1).dataSync()[0]
            else maxIndex = Math.floor(Math.random() * 9)

            const x = Math.floor(maxIndex / 3)
            const y = maxIndex % 3
            if (game.play(x, y)) {
                // console.log("Debug: X: " + x + "; Y: " + y)
                if (train) {
                    this.buffer.inputs.push(input)
                    this.buffer.outputs.push(output)
                    this.buffer.indices.push(maxIndex)
                }
                break
            } else {
                // console.log("stuck...; x: " + x + "; y: " + y + ";  output: " + output)
                const maskArray = [1, 1, 1, 1, 1, 1, 1, 1, 1]
                maskArray[maxIndex] = 0
                // console.log(Array.from(output.dataSync()))
                output = output.mul(tf.tensor1d(maskArray))
                // normalising
                const sum = output.sum().dataSync()[0];
                output = output.div(sum);
                // console.log(Array.from(output.dataSync()))
            }
        }
    }
}