import Blockchain from "./blockchain.js";
import Block from "./block.js";

const chain = new Blockchain();

chain.addBlock(new Block(1, Date.now(), { from: "Alice", to: "Bob", amount: 50 }));
chain.addBlock(new Block(2, Date.now(), { from: "Bob", to: "Charlie", amount: 30 }));

console.log("Chaîne valide ?", chain.verifyBlocks());

// Simule une triche :
chain.chain[1].transactions.amount = 9999;

console.log("Chaîne valide après triche ?", chain.verifyBlocks());
