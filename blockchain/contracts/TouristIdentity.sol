// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title TouristIdentity
 * @dev Smart contract for managing tourist digital identities on blockchain
 */
contract TouristIdentity {
    
    struct Tourist {
        bytes32 touristId;
        string encryptedKYC;      // IPFS hash of encrypted KYC data
        uint256 validFrom;
        uint256 validUntil;
        string nationality;
        bytes32[] itineraryHashes;
        address[] emergencyContacts;
        bool isActive;
        uint256 createdAt;
        uint256 updatedAt;
    }
    
    struct Itinerary {
        bytes32 itineraryId;
        bytes32 touristId;
        string destination;
        uint256 plannedDate;
        string coordinates;
        bool completed;
        uint256 createdAt;
    }
    
    struct Consent {
        bytes32 touristId;
        string purpose;
        uint256 grantedAt;
        uint256 expiresAt;
        bool isActive;
    }

    struct Incident {
        bytes32 incidentId;
        bytes32 touristId;
        string incidentType;
        string detailsHash;
        uint256 timestamp;
        string status;
    }

    struct ServiceProvider {
        bytes32 providerId;
        string name;
        string serviceType; // Guide, Driver, Hotel
        string verificationHash;
        uint256 ratingCount;
        uint256 totalRatingScore;
        bool isVerified;
    }
    
    // Mappings
    mapping(bytes32 => Tourist) public tourists;
    mapping(bytes32 => Itinerary) public itineraries;
    mapping(bytes32 => Consent[]) public consents;
    mapping(bytes32 => Incident) public incidents;
    mapping(bytes32 => ServiceProvider) public serviceProviders;
    mapping(address => bool) public authorizedVerifiers;
    
    // Events
    event TouristRegistered(bytes32 indexed touristId, string nationality, uint256 validFrom, uint256 validUntil);
    event TouristDeactivated(bytes32 indexed touristId, uint256 timestamp);
    event ItineraryAdded(bytes32 indexed touristId, bytes32 indexed itineraryId, string destination);
    event ItineraryUpdated(bytes32 indexed itineraryId, bool completed);
    event ConsentGranted(bytes32 indexed touristId, string purpose, uint256 expiresAt);
    event ConsentRevoked(bytes32 indexed touristId, string purpose, uint256 timestamp);
    event IncidentReported(bytes32 indexed incidentId, bytes32 indexed touristId, string incidentType);
    event VerifierAuthorized(address indexed verifier, uint256 timestamp);
    event VerifierRevoked(address indexed verifier, uint256 timestamp);
    event ServiceProviderVerified(bytes32 indexed providerId, string serviceType, string name);
    event ServiceProviderRated(bytes32 indexed providerId, uint256 newRating);
    
    // Modifiers
    modifier onlyAuthorized() {
        require(authorizedVerifiers[msg.sender], "Not authorized");
        _;
    }
    
    modifier touristExists(bytes32 _touristId) {
        require(tourists[_touristId].touristId != bytes32(0), "Tourist does not exist");
        _;
    }
    
    modifier touristActive(bytes32 _touristId) {
        require(tourists[_touristId].isActive, "Tourist ID is not active");
        _;
    }
    
    constructor() {
        // Contract deployer is the first authorized verifier
        authorizedVerifiers[msg.sender] = true;
        emit VerifierAuthorized(msg.sender, block.timestamp);
    }
    
    /**
     * @dev Register a new tourist
     */
    function registerTourist(
        bytes32 _touristId,
        string memory _encryptedKYC,
        uint256 _validFrom,
        uint256 _validUntil,
        string memory _nationality,
        address[] memory _emergencyContacts
    ) public onlyAuthorized returns (bool) {
        require(tourists[_touristId].touristId == bytes32(0), "Tourist already registered");
        require(_validUntil > _validFrom, "Invalid validity period");
        require(_validFrom <= block.timestamp, "Invalid start date");
        
        Tourist storage newTourist = tourists[_touristId];
        newTourist.touristId = _touristId;
        newTourist.encryptedKYC = _encryptedKYC;
        newTourist.validFrom = _validFrom;
        newTourist.validUntil = _validUntil;
        newTourist.nationality = _nationality;
        newTourist.emergencyContacts = _emergencyContacts;
        newTourist.isActive = true;
        newTourist.createdAt = block.timestamp;
        newTourist.updatedAt = block.timestamp;
        
        emit TouristRegistered(_touristId, _nationality, _validFrom, _validUntil);
        return true;
    }
    
    /**
     * @dev Add itinerary for a tourist
     */
    function addItinerary(
        bytes32 _touristId,
        bytes32 _itineraryId,
        string memory _destination,
        uint256 _plannedDate,
        string memory _coordinates
    ) public onlyAuthorized touristExists(_touristId) touristActive(_touristId) returns (bool) {
        require(itineraries[_itineraryId].itineraryId == bytes32(0), "Itinerary already exists");
        
        Itinerary storage newItinerary = itineraries[_itineraryId];
        newItinerary.itineraryId = _itineraryId;
        newItinerary.touristId = _touristId;
        newItinerary.destination = _destination;
        newItinerary.plannedDate = _plannedDate;
        newItinerary.coordinates = _coordinates;
        newItinerary.completed = false;
        newItinerary.createdAt = block.timestamp;
        
        tourists[_touristId].itineraryHashes.push(_itineraryId);
        tourists[_touristId].updatedAt = block.timestamp;
        
        emit ItineraryAdded(_touristId, _itineraryId, _destination);
        return true;
    }
    
    /**
     * @dev Update itinerary completion status
     */
    function updateItinerary(
        bytes32 _itineraryId,
        bool _completed
    ) public onlyAuthorized returns (bool) {
        require(itineraries[_itineraryId].itineraryId != bytes32(0), "Itinerary does not exist");
        
        itineraries[_itineraryId].completed = _completed;
        
        emit ItineraryUpdated(_itineraryId, _completed);
        return true;
    }
    
    /**
     * @dev Deactivate tourist ID
     */
    function deactivateTourist(bytes32 _touristId) public onlyAuthorized touristExists(_touristId) returns (bool) {
        tourists[_touristId].isActive = false;
        tourists[_touristId].updatedAt = block.timestamp;
        
        emit TouristDeactivated(_touristId, block.timestamp);
        return true;
    }
    
    /**
     * @dev Grant consent for data usage
     */
    function grantConsent(
        bytes32 _touristId,
        string memory _purpose,
        uint256 _expiresAt
    ) public onlyAuthorized touristExists(_touristId) returns (bool) {
        require(_expiresAt > block.timestamp, "Expiry must be in future");
        
        Consent memory newConsent = Consent({
            touristId: _touristId,
            purpose: _purpose,
            grantedAt: block.timestamp,
            expiresAt: _expiresAt,
            isActive: true
        });
        
        consents[_touristId].push(newConsent);
        
        emit ConsentGranted(_touristId, _purpose, _expiresAt);
        return true;
    }
    
    /**
     * @dev Revoke consent
     */
    function revokeConsent(
        bytes32 _touristId,
        string memory _purpose
    ) public onlyAuthorized touristExists(_touristId) returns (bool) {
        Consent[] storage touristConsents = consents[_touristId];
        
        for (uint i = 0; i < touristConsents.length; i++) {
            if (keccak256(bytes(touristConsents[i].purpose)) == keccak256(bytes(_purpose))) {
                touristConsents[i].isActive = false;
                emit ConsentRevoked(_touristId, _purpose, block.timestamp);
                return true;
            }
        }
        
        return false;
    }

    /**
     * @dev Report a safety incident
     */
    function reportIncident(
        bytes32 _incidentId,
        bytes32 _touristId,
        string memory _incidentType,
        string memory _detailsHash
    ) public onlyAuthorized returns (bool) {
        require(incidents[_incidentId].incidentId == bytes32(0), "Incident already exists");
        
        Incident storage newIncident = incidents[_incidentId];
        newIncident.incidentId = _incidentId;
        newIncident.touristId = _touristId;
        newIncident.incidentType = _incidentType;
        newIncident.detailsHash = _detailsHash;
        newIncident.timestamp = block.timestamp;
        newIncident.status = "OPEN";
        
        emit IncidentReported(_incidentId, _touristId, _incidentType);
        return true;
    }
    
    /**
     * @dev Verify tourist ID validity
     */
    function verifyTourist(bytes32 _touristId) public view returns (
        bool isValid,
        bool isActive,
        string memory nationality,
        uint256 validUntil
    ) {
        Tourist storage tourist = tourists[_touristId];
        
        if (tourist.touristId == bytes32(0)) {
            return (false, false, "", 0);
        }
        
        bool valid = tourist.isActive && 
                    block.timestamp >= tourist.validFrom && 
                    block.timestamp <= tourist.validUntil;
        
        return (valid, tourist.isActive, tourist.nationality, tourist.validUntil);
    }
    
    /**
     * @dev Check if consent is valid
     */
    function checkConsent(
        bytes32 _touristId,
        string memory _purpose
    ) public view returns (bool) {
        Consent[] storage touristConsents = consents[_touristId];
        
        for (uint i = 0; i < touristConsents.length; i++) {
            if (keccak256(bytes(touristConsents[i].purpose)) == keccak256(bytes(_purpose)) &&
                touristConsents[i].isActive &&
                block.timestamp <= touristConsents[i].expiresAt) {
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * @dev Get tourist details
     */
    function getTourist(bytes32 _touristId) public view touristExists(_touristId) returns (
        string memory encryptedKYC,
        uint256 validFrom,
        uint256 validUntil,
        string memory nationality,
        bool isActive,
        uint256 itineraryCount
    ) {
        Tourist storage tourist = tourists[_touristId];
        
        return (
            tourist.encryptedKYC,
            tourist.validFrom,
            tourist.validUntil,
            tourist.nationality,
            tourist.isActive,
            tourist.itineraryHashes.length
        );
    }
    
    /**
     * @dev Get itinerary details
     */
    function getItinerary(bytes32 _itineraryId) public view returns (
        bytes32 touristId,
        string memory destination,
        uint256 plannedDate,
        string memory coordinates,
        bool completed
    ) {
        Itinerary storage itinerary = itineraries[_itineraryId];
        
        return (
            itinerary.touristId,
            itinerary.destination,
            itinerary.plannedDate,
            itinerary.coordinates,
            itinerary.completed
        );
    }
    
    /**
     * @dev Authorize a new verifier
     */
    function authorizeVerifier(address _verifier) public onlyAuthorized returns (bool) {
        require(!authorizedVerifiers[_verifier], "Already authorized");
        
        authorizedVerifiers[_verifier] = true;
        emit VerifierAuthorized(_verifier, block.timestamp);
        return true;
    }
    
    /**
     * @dev Revoke verifier authorization
     */
    function revokeVerifier(address _verifier) public onlyAuthorized returns (bool) {
        require(authorizedVerifiers[_verifier], "Not authorized");
        require(_verifier != msg.sender, "Cannot revoke self");
        
        authorizedVerifiers[_verifier] = false;
        emit VerifierRevoked(_verifier, block.timestamp);
        return true;
    }

    /**
     * @dev Register and verify a service provider (Task 7)
     */
    function registerServiceProvider(
        bytes32 _providerId,
        string memory _name,
        string memory _serviceType,
        string memory _verificationHash
    ) public onlyAuthorized returns (bool) {
        require(serviceProviders[_providerId].providerId == bytes32(0), "Provider already exists");

        ServiceProvider storage newProvider = serviceProviders[_providerId];
        newProvider.providerId = _providerId;
        newProvider.name = _name;
        newProvider.serviceType = _serviceType;
        newProvider.verificationHash = _verificationHash;
        newProvider.isVerified = true;
        newProvider.ratingCount = 0;
        newProvider.totalRatingScore = 0;

        emit ServiceProviderVerified(_providerId, _serviceType, _name);
        return true;
    }

    /**
     * @dev Verify service provider details
     */
    function verifyServiceProvider(bytes32 _providerId) public view returns (
        bool isVerified,
        string memory name,
        string memory serviceType,
        uint256 averageRating
    ) {
        ServiceProvider storage provider = serviceProviders[_providerId];
        
        if (provider.providerId == bytes32(0)) {
            return (false, "", "", 0);
        }

        uint256 avgRating = 0;
        if (provider.ratingCount > 0) {
            avgRating = provider.totalRatingScore / provider.ratingCount;
        }

        return (
            provider.isVerified,
            provider.name,
            provider.serviceType,
            avgRating
        );
    }
}
