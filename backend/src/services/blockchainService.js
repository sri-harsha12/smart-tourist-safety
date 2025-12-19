const ethers = require('ethers');
const logger = require('../utils/logger');

class BlockchainService {
    constructor() {
        this.initialized = false;
        this.contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS;
        this.rpcUrl = process.env.BLOCKCHAIN_RPC_URL;
        this.privateKey = process.env.BLOCKCHAIN_PRIVATE_KEY;

        if (this.contractAddress && this.rpcUrl && this.privateKey) {
            try {
                this.provider = new ethers.JsonRpcProvider(this.rpcUrl);
                this.wallet = new ethers.Wallet(this.privateKey, this.provider);
                // Minimal ABI for now
                const abi = [
                    "function registerTourist(bytes32,string,uint256,uint256,string,address[]) public returns (bool)",
                    "function reportIncident(bytes32,bytes32,string,string) public returns (bool)"
                ];
                this.contract = new ethers.Contract(this.contractAddress, abi, this.wallet);
                this.initialized = true;
                logger.info("Blockchain Service Initialized (Connected to Network)");
            } catch (error) {
                logger.error("Blockchain Service Initialization Failed:", error.message);
            }
        } else {
            logger.warn("Blockchain Service running in SIMULATION MODE (Missing Env Variables)");
        }
    }

    async logIncident(alert) {
        const incidentId = ethers.id(alert.id + Date.now()); // Generate bytes32 ID
        const touristId = ethers.id(alert.tourist_id);
        const detailsHash = ethers.id(JSON.stringify(alert)); // In reality, IPFS hash

        if (this.initialized) {
            try {
                logger.info(`Writing Incident to Blockchain: ${alert.id}`);
                const tx = await this.contract.reportIncident(
                    incidentId,
                    touristId,
                    alert.type,
                    detailsHash
                );
                await tx.wait();
                logger.info(`Incident Logged on Chain. Tx: ${tx.hash}`);
                return tx.hash;
            } catch (error) {
                logger.error("Blockchain Write Failed:", error);
                return null;
            }
        } else {
            // Simulation
            logger.info(`[MOCK-CHAIN] writeBlock(Incident): { id: ${alert.id}, hash: ${detailsHash} }`);
            return `0xsimulated${Date.now()}hash`;
        }
    }
}

module.exports = new BlockchainService();
