const tf = require("@tensorflow/tfjs-node");

module.exports = class PongAgent {
    static model = null

    static initializeModel() {
        if (PongAgent.model != null) return
        PongAgent.model = tf.sequential()
        //Input Neurons: Side; Player1 and 2: coordinates of each corner, vertical velocity; Ball: coordinates and velocity
        //1 + 2 * (8 + 1) + 4 = 23 Neurons
        PongAgent.model.add(tf.layers.dense({units: 16, activation: "relu", inputShape: [23]}))
        PongAgent.model.add(tf.layers.dense({units: 1, activation: "tanh"}))
        PongAgent.model.compile({optimizer: "adam", loss: "meanSquaredError"})
        PongAgent.model.summary()
    }

    static async loadModel(path) {
        PongAgent.model = await tf.loadLayersModel("file://" + path + "/model.json")
    }

    static async save(path) {
        await PongAgent.model.save("file://" + path)
    }

    constructor() {
        PongAgent.initializeModel()
        this.buffer = {inputs: [], outputs: []}
    }

    /**
     * @param game An instance of the PongGame class
     * @param player 1 for player 1; -1 for player 2
     * @param train Decides, whether the action is going to be saved in the replay-buffer for training
     * @param epsilon The probability for a random action
     */
    action(game, player, train = false, epsilon = 0.01) {
        // console.log("Train: " + train)

        const inputData = game.generateInputArray(player)

        // tf.tidy() gibt alle intern erstellten Tensoren automatisch frei
        let action = tf.tidy(() => {
            const input = tf.tensor2d([inputData], [1, 23])
            const prediction = PongAgent.model.predict(input)
            return prediction.dataSync()[0]
        })

        if (Math.random() < epsilon) action = Math.random() * 2 - 1
        if (action < 0.2 && action > -0.2) action = 0

        // Nur rohe Zahlen speichern, keine Tensoren
        if (train) {
            this.buffer.inputs.push(inputData)
            this.buffer.outputs.push(action)
        }

        return action
    }

    /**
     * @param reward The reward for the actions of the NN
     * @param discount High Value -> previous actions get more reward; Low Value -> previous actions get less reward
     */
    async train(reward, discount) {
        console.log("Start Training")
        if (this.buffer.inputs.length === 0) return
        console.log("Buffer not empty")
        try {
            console.log("A")
            const discountedOutputs = this.buffer.outputs.map(
                (v, i) => v + reward * Math.pow(discount, this.buffer.outputs.length - i - 1)
            )

            console.log("B")
            const inputTS = tf.tensor2d(this.buffer.inputs, [this.buffer.inputs.length, 23])
            const outputTS = tf.tensor2d(discountedOutputs, [discountedOutputs.length, 1])

            console.log("C - Tensor memory:", tf.memory().numTensors)

            // Minimaler Test: nur 1 Sample, kein Batching
            const testInput = tf.tensor2d([this.buffer.inputs[0]], [1, 23])
            const testOutput = tf.tensor2d([[discountedOutputs[0]]], [1, 1])
            console.log("C2 - Test tensors created")

            await PongAgent.model.fit(testInput, testOutput, {
                epochs: 1,
                batchSize: 1,
                verbose: 0
            })
            console.log("C3 - Minimal fit done")
            testInput.dispose()
            testOutput.dispose()

            await PongAgent.model.fit(inputTS, outputTS, {
                epochs: 1,
                batchSize: 8,
                verbose: 0
            })

            console.log("D")
            inputTS.dispose()
            outputTS.dispose()
        } catch (e) {
            console.error(e)
        }
        console.log("E")
        this.buffer.inputs = []
        this.buffer.outputs = []
    }
}