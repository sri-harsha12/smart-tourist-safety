from typing import Dict
from datetime import datetime
import os
import json

class SmartDigitalWitness:
    """
    Manages automated evidence collection during emergencies.
    Securely stores audio clips and sensor data metadata.
    """
    
    def __init__(self):
        # In a real system, this would point to a secure S3 bucket or IPFS
        self.evidence_storage_path = "secure_evidence_store/"
        self.simulated_blockchain_ledger = []
        
        if not os.path.exists(self.evidence_storage_path):
            os.makedirs(self.evidence_storage_path, exist_ok=True)

    def secure_evidence(self, tourist_id: str, evidence_type: str, data: Dict, location: Dict) -> Dict:
        """
        Securely log evidence (audio, sensor data) and create a tamper-proof record.
        """
        timestamp = datetime.now().isoformat()
        evidence_id = f"EVD-{tourist_id[-4:]}-{int(datetime.now().timestamp())}"
        
        # 1. Create Evidence Packet
        packet = {
            "evidence_id": evidence_id,
            "tourist_id": tourist_id,
            "type": evidence_type, # e.g. "AUDIO_CLIP", "SENSOR_LOG"
            "data_summary": f"Captured {evidence_type} at {timestamp}",
            "location": location,
            "timestamp": timestamp,
            "metadata": data.get("metadata", {}),
            # In real app, 'content' would be the file hash
            "content_hash": hash(str(data)) 
        }
        
        # 2. Simulate Blockchain Hashing (Digital Witness)
        # We store the hash of this packet to prove it wasn't altered later
        ledger_entry = {
            "hash": abs(hash(json.dumps(packet, sort_keys=True))),
            "timestamp": timestamp,
            "evidence_id": evidence_id,
            "status": "IMMUTABLE"
        }
        self.simulated_blockchain_ledger.append(ledger_entry)
        
        # 3. Store "File" (Simulated)
        # We don't actually save large binaries in this demo environment, just the JSON record
        file_path = f"{self.evidence_storage_path}{evidence_id}.json"
        with open(file_path, "w") as f:
            json.dump(packet, f, indent=2)
            
        return {
            "status": "SECURED",
            "evidence_id": evidence_id,
            "blockchain_hash": ledger_entry["hash"],
            "message": "Evidence secured and logged on digital ledger."
        }

    def get_evidence_log(self, tourist_id: str) -> list:
        """Retrieve evidence logs for a tourist (Police Access)"""
        # In real app, this would query the DB
        # Here we just scan our simplified ledger/files
        logs = []
        # Mock retrieval from file system for demo
        try:
            for filename in os.listdir(self.evidence_storage_path):
                if tourist_id in filename:
                    with open(os.path.join(self.evidence_storage_path, filename), 'r') as f:
                        logs.append(json.load(f))
        except Exception:
            pass
        return logs
