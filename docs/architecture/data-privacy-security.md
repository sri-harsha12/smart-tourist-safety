# Data Privacy & Security (No IoT)

## 1. Security Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              IDENTITY & ACCESS MANAGEMENT               │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  JWT Tokens  │  OAuth 2.0  │  RBAC  │  MFA             │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              DATA ENCRYPTION LAYER                      │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  AES-256 (At Rest)  │  TLS 1.3 (In Transit)            │    │
│  │  RSA-2048 (Keys)    │  SHA-256 (Hashing)               │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              PRIVACY PRESERVATION                       │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  Data Anonymization │  Consent Management              │    │
│  │  Data Minimization  │  Retention Policy                │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              COMPLIANCE & AUDIT                         │    │
│  ├────────────────────────────────────────────────────────┤    │
│  │  DPDP Act 2023      │  GDPR Compliance                 │    │
│  │  Audit Logs         │  Access Reviews                  │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Data Protection Implementation

### 2.1 Encryption Strategy

**1. Data at Rest:**
- All databases (PostgreSQL, MongoDB) encrypted using AES-256.
- Sensitive fields (passport numbers, phone numbers) column-level encryption.
- Backup encryption with separate key management.

**2. Data in Transit:**
- All API communication over HTTPS (TLS 1.3).
- Certificate pinning in mobile app.
- End-to-end encryption for chat/emergency messages.

**3. Key Management:**
- AWS KMS / HashiCorp Vault for key storage.
- Automatic key rotation every 90 days.
- Hardware Security Modules (HSM) for blockchain keys.

### 2.2 Access Control (RBAC)

```javascript
const ROLES = {
    TOURIST: 'TOURIST',
    POLICE_OFFICER: 'POLICE_OFFICER',
    POLICE_ADMIN: 'POLICE_ADMIN',
    TOURISM_OFFICIAL: 'TOURISM_OFFICIAL',
    SYSTEM_ADMIN: 'SYSTEM_ADMIN'
};

const PERMISSIONS = {
    VIEW_OWN_PROFILE: ['TOURIST'],
    VIEW_ALL_TOURISTS: ['POLICE_ADMIN', 'TOURISM_OFFICIAL'],
    VIEW_ACTIVE_ALERTS: ['POLICE_OFFICER', 'POLICE_ADMIN'],
    RESPOND_TO_ALERTS: ['POLICE_OFFICER'],
    GENERATE_FIR: ['POLICE_ADMIN'],
    SYSTEM_CONFIG: ['SYSTEM_ADMIN']
};

function checkPermission(user, resource, action) {
    // Check if user has required role
    if (!user.roles.some(role => PERMISSIONS[action].includes(role))) {
        throw new Error('Access Denied');
    }
    
    // Additional checks for specific resources
    if (resource.type === 'TOURIST_PROFILE') {
        // Police can only view full profile if there is an active alert
        if (user.role === 'POLICE_OFFICER' && !resource.hasActiveAlert) {
            return getAnonymizedProfile(resource);
        }
    }
    
    return true;
}
```

## 3. Compliance with Indian Data Protection Laws (DPDP Act 2023)

### 3.1 Consent Manager

```javascript
class ConsentManager {
    async requestConsent(touristId, purpose) {
        const consentRequest = {
            touristId,
            purpose, // e.g., 'LOCATION_TRACKING', 'EMERGENCY_CONTACT_ACCESS'
            dataItems: this.getDataItemsForPurpose(purpose),
            retentionPeriod: 'TRIP_DURATION_PLUS_30_DAYS',
            timestamp: new Date()
        };
        
        // Show consent dialog to user
        const granted = await this.showConsentDialog(consentRequest);
        
        if (granted) {
            await this.logConsent(consentRequest);
            return true;
        }
        
        return false;
    }
    
    async logConsent(consent) {
        // Log to immutable blockchain ledger for audit
        await blockchain.logConsent({
            touristId: consent.touristId,
            purpose: consent.purpose,
            timestamp: consent.timestamp,
            hash: this.hashConsent(consent)
        });
    }
    
    async revokeConsent(touristId, purpose) {
        // Stop data collection
        await this.stopDataCollection(touristId, purpose);
        
        // Delete associated data if required
        if (this.requiresDeletion(purpose)) {
            await this.deleteData(touristId, purpose);
        }
        
        // Log revocation
        await blockchain.logConsentRevocation(touristId, purpose);
    }
}
```

### 3.2 Data Minimization & Retention

- **Location Data:** Stored in high resolution only for 24 hours. Aggregated/anonymized after 24 hours. Deleted after 30 days unless part of an investigation.
- **Personal Data:** Retained for the duration of the trip + 30 days.
- **Incident Data:** Retained for 7 years as per legal requirements.

## 4. Blockchain Identity Verification (No IoT)

### 4.1 Zero-Knowledge Proofs for Identity

We use Zero-Knowledge Proofs (ZKP) to verify identity attributes (e.g., "Is over 18", "Has valid visa") without revealing the underlying documents.

```javascript
class IdentityVerifier {
    async verifyAge(touristId, minAge) {
        // Get ZK proof from tourist device
        const proof = await this.getAgeProof(touristId);
        
        // Verify proof on blockchain without seeing DOB
        const isValid = await smartContract.verifyAgeProof(
            proof,
            minAge
        );
        
        return isValid;
    }
    
    async verifyVisaStatus(touristId) {
        // Verify visa validity without exposing passport number
        return await smartContract.checkVisaStatus(touristId);
    }
}
```

### 4.2 Secure QR Code System

Instead of IoT devices, we use dynamic, time-based QR codes for verification at checkpoints.

```javascript
class SecureQRGenerator {
    generateAccessQR(tourist) {
        const timestamp = Date.now();
        const payload = {
            id: tourist.id,
            timestamp: timestamp,
            nonce: crypto.randomBytes(16).toString('hex')
        };
        
        // Sign payload with private key
        const signature = this.signData(payload, tourist.privateKey);
        
        // Create QR data
        const qrData = JSON.stringify({
            payload,
            signature
        });
        
        // Encrypt for the verifier (e.g., Police scanner)
        return this.encryptForVerifier(qrData);
    }
    
    verifyQR(scannedData, verifierPublicKey) {
        // Decrypt
        const data = this.decrypt(scannedData, verifierPublicKey);
        
        // Verify signature
        if (!this.verifySignature(data.payload, data.signature)) {
            throw new Error('Invalid Signature');
        }
        
        // Check timestamp (valid for 60 seconds)
        if (Date.now() - data.payload.timestamp > 60000) {
            throw new Error('QR Code Expired');
        }
        
        return data.payload.id;
    }
}
```

## 5. Implementation Strategy

### 5.1 Phase 1: Foundation (Months 1-3)
- Blockchain network setup
- Basic mobile app with manual SOS
- Police dashboard prototype
- Core API development

### 5.2 Phase 2: Intelligence (Months 4-6)
- AI model training and integration
- Geo-fencing implementation
- Automated alert system
- Real-time heatmap

### 5.3 Phase 3: Integration & Scale (Months 7-9)
- Integration with CCTNS (Crime and Criminal Tracking Network & Systems)
- Multi-language support
- Performance optimization
- Security audit and compliance certification

## 6. Challenges & Limitations

### 6.1 Challenges
1. **Network Connectivity:** Remote tourist areas may have poor internet.
   - *Solution:* Offline-first app architecture, SMS fallback for alerts.
2. **Battery Drain:** Continuous GPS tracking drains battery.
   - *Solution:* Adaptive tracking frequency based on movement and risk level.
3. **False Positives:** AI might trigger alerts for normal behavior.
   - *Solution:* Human-in-the-loop verification for high-severity alerts.

### 6.2 Scalability
- **Microservices:** Independently scalable components.
- **Sharding:** Database sharding based on geographic regions.
- **Edge Computing:** Process initial data on device to reduce server load.

## 7. Real-World Example: Northeast India Tourism

### Scenario: Tawang, Arunachal Pradesh

1. **Registration:** Tourist registers on app, uploads Inner Line Permit (ILP). Blockchain verifies ILP.
2. **Arrival:** Tourist arrives in Tawang. App detects location and downloads offline map/risk zones.
3. **Monitoring:**
   - Tourist enters "Bum La Pass" (High Altitude/Restricted).
   - App checks permit validity for this specific zone.
   - If valid: Logs entry, enables high-frequency tracking.
   - If invalid: Alerts tourist and nearby check post.
4. **Incident:**
   - Tourist vehicle breaks down in isolated area.
   - No movement for 2 hours.
   - AI detects "Prolonged Inactivity" in "High Risk Zone".
   - System triggers "Yellow Alert" (Check-in request).
   - No response from tourist.
   - System escalates to "Red Alert".
5. **Response:**
   - Police dashboard flashes alert.
   - Nearest patrol car assigned.
   - Family notified with last known location.
   - Tourist rescued.
