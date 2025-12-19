const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const LEDGER_PATH = path.join(__dirname, '../../blockchain_ledger.json');

class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.hash = this.calculateHash();
        this.nonce = 0;
    }

    calculateHash() {
        return crypto.createHash('sha256')
            .update(this.index + this.previousHash + this.timestamp + JSON.stringify(this.data) + this.nonce)
            .digest('hex');
    }

    // Simple Proof of Work (Optional, keeps it realistic)
    mineBlock(difficulty) {
        while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        console.log("Block mined: " + this.hash);
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.difficulty = 2; // Keep it low for speed
        this.loadChain();
    }

    createGenesisBlock() {
        return new Block(0, "01/01/2024", "Genesis Block", "0");
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    addBlock(data) {
        const latestBlock = this.getLatestBlock();
        const newBlock = new Block(
            this.chain.length,
            new Date().toISOString(),
            data,
            latestBlock.hash
        );
        newBlock.mineBlock(this.difficulty);
        this.chain.push(newBlock);
        this.saveChain();
        return newBlock;
    }

    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            if (currentBlock.hash !== currentBlock.calculateHash()) {
                return false;
            }

            if (currentBlock.previousHash !== previousBlock.hash) {
                return false;
            }
        }
        return true;
    }

    saveChain() {
        fs.writeFileSync(LEDGER_PATH, JSON.stringify(this.chain, null, 2));
    }

    loadChain() {
        if (fs.existsSync(LEDGER_PATH)) {
            const fileData = fs.readFileSync(LEDGER_PATH);
            const loadedChain = JSON.parse(fileData);
            if (loadedChain.length > 0) {
                // Reconstruct Block objects
                this.chain = loadedChain.map(b => {
                    const block = new Block(b.index, b.timestamp, b.data, b.previousHash);
                    block.hash = b.hash;
                    block.nonce = b.nonce;
                    return block;
                });
            }
        }
    }
    verifyTransaction(hash) {
        const block = this.chain.find(b => b.hash === hash);
        if (!block) {
            return { valid: false, message: 'Transaction receipt not found on ledger.' };
        }

        const recomputedHash = block.calculateHash();
        if (block.hash !== recomputedHash) {
            return { valid: false, message: 'Data integrity failure: Hash mismatch.' };
        }

        if (block.index > 0) {
            const previousBlock = this.chain[block.index - 1];
            if (block.previousHash !== previousBlock.hash) {
                return { valid: false, message: 'Broken chain linkage: Previous hash mismatch.' };
            }
        }

        return { valid: true, block: block, message: 'Transaction verified: Data is immutable and authentic.' };
    }

    getChainStatus() {
        const isValid = this.isChainValid();
        return {
            isValid: isValid,
            length: this.chain.length,
            lastBlockHash: this.getLatestBlock().hash,
            status: isValid ? 'HEALTHY' : 'COMPROMISED'
        };
    }
}

const tourismBlockchain = new Blockchain();

module.exports = tourismBlockchain;
