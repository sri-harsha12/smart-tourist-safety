from typing import Dict, List
from datetime import datetime

class InternationalAlertRelay:
    """
    International Alert Relay System (Task 25).
    Automatically notifies relevant Embassies/Consulates when a foreign national 
    is involved in a CRITICAL incident.
    """
    
    def __init__(self):
        # Mock Embassy Database
        self.embassy_contacts = {
            "Australia": {"email": "consular.newdelhi@dfat.gov.au", "phone": "+91-11-4139-9900"},
            "USA": {"email": "acs.delhi@state.gov", "phone": "+91-11-2419-8000"},
            "UK": {"email": "assistance@fco.gov.uk", "phone": "+91-11-2419-2100"},
            "France": {"email": "admin-francais.new-delhi-amba@diplomatie.gouv.fr", "phone": "+91-11-4319-6100"},
            "Japan": {"email": "jpembjic@nd.mofa.go.jp", "phone": "+91-11-2693-8800"}
        }
        
    def relay_alert(self, tourist_profile: Dict, incident_details: Dict) -> Dict:
        """
        Check if embassy notification is needed and simulate sending it.
        """
        nationality = tourist_profile.get("nationality", "Unknown")
        
        if nationality not in self.embassy_contacts:
            return {
                "status": "SKIPPED",
                "reason": f"No embassy contact found for {nationality} or domestic tourist."
            }
            
        contact = self.embassy_contacts[nationality]
        
        # Construct Official Report (Mock)
        report_id = f"INT-RELAY-{datetime.now().strftime('%Y%m%d')}-{tourist_profile.get('id', 'XXX')}"
        
        email_body = f"""
        URGENT: CRITICAL INCIDENT REPORT involving {nationality} National.
        
        To: {contact['email']}
        Subject: Emergency Alert - Tourist Safety System
        
        Details:
        Name: {tourist_profile.get('name', 'Unknown')}
        Passport: {tourist_profile.get('passport', 'Encrypted')}
        Last Known Location: {incident_details.get('location', 'Unknown')}
        Incident Type: {incident_details.get('type', 'Critical Safety Incident')}
        
        Local Authorities have been notified. Please initiate consular assistance protocols.
        """
        
        return {
            "status": "SENT",
            "report_id": report_id,
            "target_embassy": nationality,
            "contact_used": contact,
            "timestamp": datetime.now().isoformat(),
            "message_preview": email_body.strip()[:100] + "..."
        }
